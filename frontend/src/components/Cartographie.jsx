import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  Search,
  Filter,
  MapPin,
  AlertTriangle,
  TrendingUp,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import pontsData from "../data/pontsSenegal.json";
import { fetchInfrastructures } from "../services/api";

const highwayToType = (highway = "") => {
  const map = {
    autoroute: "Autoroute",
    "route principale": "Route principale",
    "route nationale": "Route nationale",
    "route regionale": "Route régionale",
    "bretelle d'autoroute": "Bretelle",
  };
  return map[highway.toLowerCase?.() || highway] || "Infrastructure";
};

const regionBounds = [
  { name: "Dakar", lat: [14.5, 14.95], lon: [-17.6, -17.0] },
  { name: "Thiès", lat: [14.3, 15.3], lon: [-17.3, -16.0] },
  { name: "Saint-Louis", lat: [15.8, 16.6], lon: [-16.8, -15.4] },
  { name: "Ziguinchor", lat: [12.4, 13.4], lon: [-16.5, -15.2] },
  { name: "Kaolack", lat: [13.5, 14.3], lon: [-16.4, -15.3] },
  { name: "Tambacounda", lat: [12.3, 14.0], lon: [-14.5, -12.0] },
];

const inferRegion = (lat, lon) => {
  const match = regionBounds.find(
    (r) =>
      lat >= r.lat[0] && lat <= r.lat[1] && lon >= r.lon[0] && lon <= r.lon[1]
  );
  return match ? match.name : "Non renseignée";
};

const normalizeFallback = (data) =>
  data.map((point, idx) => {
    const risk = point.risk ?? Math.min(95, 20 + ((idx * 7) % 80));
    let etat = "Bon";
    let priorite = "Basse";
    if (risk >= 70) {
      etat = "Critique";
      priorite = "Haute";
    } else if (risk >= 40) {
      etat = "Moyen";
      priorite = "Moyenne";
    }

    return {
      id: point.id || `fallback-${idx}`,
      name: point.name || `Infrastructure ${idx + 1}`,
      type: highwayToType(point.highway || ""),
      region: inferRegion(point.lat, point.lon),
      latitude: point.lat,
      longitude: point.lon,
      risque: risk,
      etat,
      priorite,
      coutMaintenance: null,
      lastInspection: null,
      images: [],
    };
  });

const formatDate = (value) => {
  if (!value) return "Non renseignée";
  try {
    return new Intl.DateTimeFormat("fr-FR").format(new Date(value));
  } catch {
    return value;
  }
};

const Cartographie = () => {
  const fallbackData = useMemo(() => normalizeFallback(pontsData), []);
  const [markers, setMarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [regionFilter, setRegionFilter] = useState("Toutes");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [isGalleryModalOpen, setGalleryModalOpen] = useState(false);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const loadMarkers = async () => {
      try {
        setLoading(true);
        const infrastructures = await fetchInfrastructures({ limit: 1000 });
        if (!isMounted) return;

        const normalized = infrastructures
          .filter(
            (infra) =>
              typeof infra.latitude === "number" &&
              typeof infra.longitude === "number"
          )
          .map((infra) => ({
            id: infra.id,
            name: infra.name,
            type: infra.type,
            region: infra.region || "Non renseignée",
            latitude: infra.latitude,
            longitude: infra.longitude,
            risque: infra.risque ?? 0,
            etat: infra.etat,
            priorite: infra.priorite,
            coutMaintenance: infra.cout_maintenance ?? null,
            lastInspection: infra.last_inspection,
            images: infra.images || [],
          }));

        if (normalized.length === 0) {
          setMarkers(fallbackData);
          setUsingFallback(true);
          setError(
            "Aucune donnée géolocalisée côté API, utilisation du jeu de démonstration."
          );
        } else {
          setMarkers(normalized);
          setUsingFallback(false);
          setError(null);
        }
      } catch (err) {
        if (!isMounted) return;
        setMarkers(fallbackData);
        setUsingFallback(true);
        setError(err.message || "Impossible de récupérer les infrastructures.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadMarkers();
    return () => {
      isMounted = false;
    };
  }, [fallbackData]);

  const filteredMarkers = useMemo(() => {
    return markers.filter((marker) => {
      const matchesSearch = marker.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === "Tous" || marker.type === typeFilter;
      const matchesRegion =
        regionFilter === "Toutes" || marker.region === regionFilter;
      return matchesSearch && matchesType && matchesRegion;
    });
  }, [markers, searchTerm, typeFilter, regionFilter]);

  useEffect(() => {
    if (
      selectedMarker &&
      !filteredMarkers.some((m) => m.id === selectedMarker.id)
    ) {
      setSelectedMarker(null);
    }
  }, [filteredMarkers, selectedMarker]);

  useEffect(() => {
    setImageIndex(0);
    setGalleryModalOpen(false);
  }, [selectedMarker?.id]);

  const computeStats = (list) => {
    const types = list.reduce((acc, marker) => {
      acc[marker.type] = (acc[marker.type] || 0) + 1;
      return acc;
    }, {});

    const risqueTotal = list.reduce(
      (sum, marker) => sum + (marker.risque || 0),
      0
    );

    return {
      total: list.length,
      types,
      critiques: list.filter((marker) => (marker.risque || 0) >= 70).length,
      risqueMoyen: list.length
        ? Math.round((risqueTotal / list.length) * 10) / 10
        : 0,
    };
  };

  const stats = useMemo(() => computeStats(markers), [markers]);
  const filteredStats = useMemo(
    () => computeStats(filteredMarkers),
    [filteredMarkers]
  );

  const regionsOptions = [
    "Toutes",
    ...new Set(markers.map((marker) => marker.region)),
  ];
  const typeOptions = [
    "Tous",
    ...new Set(markers.map((marker) => marker.type)),
  ];

  const handleMarkerSelect = (marker) => {
    setSelectedMarker(marker);
  };

  const handleImageNav = (direction) => {
    if (!selectedMarker?.images || selectedMarker.images.length <= 1) return;
    setImageIndex((prev) => {
      const total = selectedMarker.images.length;
      if (direction === "prev") {
        return prev === 0 ? total - 1 : prev - 1;
      }
      return prev === total - 1 ? 0 : prev + 1;
    });
  };

  const openGalleryModal = () => {
    if (!selectedMarker?.images || selectedMarker.images.length === 0) return;
    setGalleryModalOpen(true);
  };

  const closeGalleryModal = () => setGalleryModalOpen(false);

  // Initialize amCharts 5
  useEffect(() => {
    if (loading || !chartRef.current || filteredMarkers.length === 0) return;

    const loadAmCharts = async () => {
      if (!window.am5) {
        const script = document.createElement("script");
        script.src = "https://cdn.amcharts.com/lib/5/index.js";
        script.async = true;
        document.head.appendChild(script);
        await new Promise((resolve) => (script.onload = resolve));
      }

      if (!window.am5map) {
        const mapScript = document.createElement("script");
        mapScript.src = "https://cdn.amcharts.com/lib/5/map.js";
        mapScript.async = true;
        document.head.appendChild(mapScript);
        await new Promise((resolve) => (mapScript.onload = resolve));
      }

      if (!window.am5geodata_senegalLow) {
        const geoScript = document.createElement("script");
        geoScript.src = "https://cdn.amcharts.com/lib/5/geodata/senegalLow.js";
        geoScript.async = true;
        document.head.appendChild(geoScript);
        await new Promise((resolve) => (geoScript.onload = resolve));
      }

      if (!window.am5themes_Animated) {
        const themeScript = document.createElement("script");
        themeScript.src = "https://cdn.amcharts.com/lib/5/themes/Animated.js";
        themeScript.async = true;
        document.head.appendChild(themeScript);
        await new Promise((resolve) => (themeScript.onload = resolve));
      }

      initChart();
    };

    const initChart = () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }

      const am5 = window.am5;
      const root = am5.Root.new(chartRef.current);
      root.setThemes([window.am5themes_Animated.new(root)]);

      const chart = root.container.children.push(
        window.am5map.MapChart.new(root, {
          panX: "translateX",
          panY: "translateY",
          projection: window.am5map.geoMercator(),
          homeZoomLevel: 2.5,
          homeGeoPoint: { longitude: -14.5, latitude: 14.5 },
        })
      );

      const polygonSeries = chart.series.push(
        window.am5map.MapPolygonSeries.new(root, {
          geoJSON: window.am5geodata_senegalLow,
        })
      );

      polygonSeries.mapPolygons.template.setAll({
        tooltipText: "{name}",
        interactive: true,
        fill: am5.color(0xe0f2fe),
        stroke: am5.color(0x0ea5e9),
        strokeWidth: 2,
      });

      polygonSeries.mapPolygons.template.states.create("hover", {
        fill: am5.color(0xbae6fd),
        strokeWidth: 3,
      });

      const pointSeries = chart.series.push(
        window.am5map.MapPointSeries.new(root, {})
      );

      pointSeries.bullets.push((root, series, dataItem) => {
        const marker = dataItem.dataContext;
        const risk = marker.value || 0;
        let color = 0x10b981; // vert
        if (risk >= 70)
          color = 0xef4444; // rouge
        else if (risk >= 40) color = 0xf59e0b; // orange

        const container = am5.Container.new(root, {});

        const circle = container.children.push(
          am5.Circle.new(root, {
            radius: 8,
            fill: am5.color(color),
            stroke: am5.color(0xffffff),
            strokeWidth: 3,
            cursorOverStyle: "pointer",
            tooltipText: "{name}\nRisque: {value}%\nRégion: {region}",
            shadowColor: am5.color(0x000000),
            shadowBlur: 6,
            shadowOffsetY: 2,
            shadowOpacity: 0.3,
          })
        );

        circle.events.on("click", () => {
          const clickedMarker = filteredMarkers.find((m) => m.id === marker.id);
          if (clickedMarker) {
            handleMarkerSelect(clickedMarker);
          }
        });

        circle.states.create("hover", {
          radius: 12,
          strokeWidth: 4,
        });

        return am5.Bullet.new(root, {
          sprite: container,
        });
      });

      const markerData = filteredMarkers.map((m) => ({
        id: m.id,
        name: m.name,
        value: m.risque,
        region: m.region,
        geometry: {
          type: "Point",
          coordinates: [m.longitude, m.latitude],
        },
      }));

      pointSeries.data.setAll(markerData);
      chart.appear(1000, 100);

      chartInstance.current = root;
    };

    loadAmCharts();

    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
    };
  }, [loading, filteredMarkers]);

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg">
                <MapPin className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <div className="text-4xl font-black text-slate-800 mb-2">
              {stats.total}
            </div>
            <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">
              Total Infrastructures
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                <AlertTriangle
                  className="w-7 h-7 text-white"
                  strokeWidth={2.5}
                />
              </div>
            </div>
            <div className="text-4xl font-black text-slate-800 mb-2">
              {stats.critiques}
            </div>
            <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">
              Critiques
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                <TrendingUp className="w-7 h-7 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <div className="text-4xl font-black text-slate-800 mb-2">
              {stats.risqueMoyen}%
            </div>
            <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">
              Risque Moyen
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-black text-sm tracking-wide">
                  FCFA
                </span>
              </div>
            </div>
            <div className="text-4xl font-black text-slate-800 mb-2">12.3</div>
            <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">
              Budget (Mds FCFA)
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-xl border border-slate-200 mb-8">
        {error && (
          <div
            className={`mb-4 p-4 rounded-xl border-2 ${usingFallback ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-red-50 border-red-200 text-red-800"}`}
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-semibold">{error}</span>
            </div>
          </div>
        )}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par nom..."
              className="w-full pl-12 pr-4 py-3.5 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-semibold text-slate-700 white-colored-text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              className="pl-12 pr-8 py-3.5 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-slate-700 appearance-none bg-white cursor-pointer min-w-[200px]"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              {typeOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <select
              className="pl-12 pr-8 py-3.5 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-slate-700 appearance-none bg-white cursor-pointer min-w-[200px]"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              {regionsOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Map and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex items-center justify-center h-[600px] bg-white rounded-2xl shadow-xl border border-slate-200">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-lg font-bold text-slate-600">
                  Chargement de la carte...
                </p>
              </div>
            </div>
          ) : (
            <div className="relative bg-white rounded-2xl shadow-2xl border-2 border-slate-200 overflow-hidden">
              <div
                ref={chartRef}
                style={{ width: "100%", height: "600px" }}
              ></div>

              {/* Légende criticité */}
              <div className="absolute top-0 right-0 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-bl-xl shadow-lg px-4 py-3 w-72">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                  <span>Niveau de criticité</span>
                  <span className="text-slate-500 font-semibold">Risque (%)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 shadow-inner"></div>
                  <div className="text-[11px] font-black text-slate-600">0-100</div>
                </div>
                <div className="mt-2 flex justify-between text-[11px] font-semibold text-slate-600">
                  <span className="text-emerald-700">0%</span>
                  <span className="text-amber-700">40%</span>
                  <span className="text-red-700">70%</span>
                  <span className="text-slate-700">100%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border-2 border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 border-b-2 border-slate-200">
            <h3 className="text-2xl font-black text-slate-800 flex items-center justify-between">
              {selectedMarker ? selectedMarker.name : "Statistiques globales"}
              {selectedMarker && (
                <span
                  className={`px-4 py-2 rounded-xl text-sm font-black ${
                    selectedMarker.risque >= 70
                      ? "bg-red-100 text-red-700"
                      : selectedMarker.risque >= 40
                        ? "bg-amber-100 text-amber-700"
                        : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  Risque {selectedMarker.risque ?? "N/A"}%
                </span>
              )}
            </h3>
          </div>

          <div className="p-6">
            {selectedMarker ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border-2 border-blue-200">
                    <div className="text-xs font-black text-blue-600 mb-2 uppercase tracking-wider">
                      Type
                    </div>
                    <p className="font-black text-slate-800 text-sm">
                      {selectedMarker.type}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border-2 border-purple-200">
                    <div className="text-xs font-black text-purple-600 mb-2 uppercase tracking-wider">
                      Région
                    </div>
                    <p className="font-black text-slate-800 text-sm">
                      {selectedMarker.region}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-xl border-2 border-emerald-200">
                    <div className="text-xs font-black text-emerald-600 mb-2 uppercase tracking-wider">
                      État
                    </div>
                    <p className="font-black text-slate-800 text-sm">
                      {selectedMarker.etat || "N/A"}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl border-2 border-amber-200">
                    <div className="text-xs font-black text-amber-600 mb-2 uppercase tracking-wider">
                      Priorité
                    </div>
                    <p className="font-black text-slate-800 text-sm">
                      {selectedMarker.priorite || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-xl border-2 border-slate-200">
                    <div className="text-xs font-black text-slate-600 mb-2 uppercase tracking-wider">
                      Inspection
                    </div>
                    <p className="font-black text-slate-800 text-sm">
                      {formatDate(selectedMarker.lastInspection)}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-xl border-2 border-slate-200">
                    <div className="text-xs font-black text-slate-600 mb-2 uppercase tracking-wider">
                      Coût maintenance
                    </div>
                    <p className="font-black text-slate-800 text-sm">
                      {selectedMarker.coutMaintenance
                        ? `${selectedMarker.coutMaintenance} Mds`
                        : "N/A"}
                    </p>
                  </div>
                </div>

                {selectedMarker.images && selectedMarker.images.length > 0 && (
                  <div>
                    <h4 className="font-black text-slate-800 mb-3 text-lg">
                      Galerie
                    </h4>
                    <div className="relative rounded-xl overflow-hidden border-2 border-slate-200">
                      <button
                        type="button"
                        onClick={openGalleryModal}
                        className="block w-full h-48 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                      >
                        <img
                          src={selectedMarker.images[imageIndex]}
                          alt={`Infrastructure ${selectedMarker.name}`}
                          className="w-full h-48 object-cover transition-transform hover:scale-105"
                        />
                      </button>
                      {selectedMarker.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all"
                            onClick={() => handleImageNav("prev")}
                          >
                            <ChevronLeft
                              className="w-6 h-6 text-slate-800"
                              strokeWidth={3}
                            />
                          </button>
                          <button
                            type="button"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all"
                            onClick={() => handleImageNav("next")}
                          >
                            <ChevronRight
                              className="w-6 h-6 text-slate-800"
                              strokeWidth={3}
                            />
                          </button>
                        </>
                      )}
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                        {selectedMarker.images.map((_, idx) => (
                          <span
                            key={idx}
                            className={`w-2.5 h-2.5 rounded-full transition-all ${
                              idx === imageIndex
                                ? "bg-white w-8"
                                : "bg-white/60"
                            }`}
                          ></span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200">
                    <div className="text-sm font-black text-blue-600 mb-2 uppercase">
                      Total infrastructures
                    </div>
                    <div className="text-4xl font-black text-blue-700">
                      {filteredStats.total}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-pink-50 p-5 rounded-xl border-2 border-red-200">
                    <div className="text-sm font-black text-red-600 mb-2 uppercase">
                      Infrastructures critiques
                    </div>
                    <div className="text-4xl font-black text-red-700">
                      {filteredStats.critiques}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-5 rounded-xl border-2 border-amber-200">
                    <div className="text-sm font-black text-amber-600 mb-2 uppercase">
                      Risque moyen
                    </div>
                    <div className="text-4xl font-black text-amber-700">
                      {filteredStats.risqueMoyen}%
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-black text-slate-800 mb-4 text-lg">
                    Répartition par type
                  </h4>
                  <div className="space-y-3 max-h-64 overflow-auto pr-2">
                    {Object.entries(filteredStats.types).map(([type, count]) => (
                      <div
                        key={type}
                        className="flex items-center justify-between"
                      >
                        <div className="text-sm font-black text-slate-800">
                          {type}
                        </div>
                        <div className="text-sm font-black text-slate-800">
                          {count}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    {isGalleryModalOpen &&
      selectedMarker &&
      selectedMarker.images &&
      selectedMarker.images.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-slate-900/80"
            onClick={closeGalleryModal}
          ></div>
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full mx-4 p-4 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-lg font-black text-slate-800">
                  {selectedMarker.name}
                </h4>
                <p className="text-sm text-slate-500">
                  {selectedMarker.region} ·{" "}
                  {formatDate(selectedMarker.lastInspection)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeGalleryModal}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
              >
                <X className="w-5 h-5 text-slate-700" strokeWidth={3} />
              </button>
            </div>
            <div className="relative">
              <img
                src={selectedMarker.images[imageIndex]}
                alt={`Galerie ${selectedMarker.name}`}
                className="w-full max-h-[70vh] object-contain rounded-2xl bg-slate-100"
              />
              {selectedMarker.images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg"
                    onClick={() => handleImageNav("prev")}
                  >
                    <ChevronLeft className="w-6 h-6 text-slate-800" />
                  </button>
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-lg"
                    onClick={() => handleImageNav("next")}
                  >
                    <ChevronRight className="w-6 h-6 text-slate-800" />
                  </button>
                </>
              )}
            </div>
            <div className="flex justify-center gap-2">
              {selectedMarker.images.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === imageIndex
                      ? "bg-slate-900 w-10"
                      : "bg-slate-300 w-4"
                  }`}
                ></span>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Cartographie;
