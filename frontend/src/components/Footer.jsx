import React from "react";
import { Heart } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white mt-20 overflow-hidden">
      {/* Effet de fond */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4SDB2MzZoMzZWMTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"></div>

      <div className="relative container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8"></div>

        {/* Ligne de séparation */}
        <div className="border-t border-slate-700/50 mb-6"></div>

        {/* Copyright et crédits */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <div className="text-slate-400 text-center md:text-left">
            © {currentYear}{" "}
            <span className="font-semibold text-white">SENInfra</span> -
            Ministère des Infrastructures du Sénégal
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <span>Développé avec</span>
            <Heart
              className="w-4 h-4 text-red-500 animate-pulse"
              fill="currentColor"
            />
            <span>pour le Sénégal</span>
          </div>
        </div>
      </div>

      {/* Barre lumineuse en haut */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500"></div>
    </footer>
  );
};

export default Footer;
