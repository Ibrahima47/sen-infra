import React from "react";
import { Github, Mail, Phone, MapPin, Heart } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white mt-20 overflow-hidden">
      {/* Effet de fond */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4SDB2MzZoMzZWMTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"></div>

      <div className="relative container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Section À propos */}
          <div>
            <h3 className="text-lg font-bold mb-4 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              SENInfra Platform
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Solution innovante pour la gestion intelligente et l'optimisation
              des infrastructures nationales du Sénégal.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-emerald-600 hover:border-emerald-500 transition-all duration-300 group"
              >
                <Github className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-emerald-600 hover:border-emerald-500 transition-all duration-300 group"
              >
                <Mail className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-emerald-600 hover:border-emerald-500 transition-all duration-300 group"
              >
                <Phone className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
            </div>
          </div>

          {/* Section Contact */}
          <div>
            <h3 className="text-lg font-bold mb-4 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Contact
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span className="text-slate-400">
                  Ministère des Infrastructures
                  <br />
                  Dakar, Sénégal
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-slate-400">+221 33 XXX XX XX</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-slate-400">contact@seninfra.sn</span>
              </div>
            </div>
          </div>

          {/* Section Info */}
          <div>
            <h3 className="text-lg font-bold mb-4 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Informations
            </h3>
            <div className="space-y-2 text-sm text-slate-400">
              <div className="bg-slate-800/50 rounded-lg px-4 py-2 border border-slate-700">
                <span className="text-emerald-400 font-semibold">Version:</span>{" "}
                1.0.0
              </div>
              <div className="bg-slate-800/50 rounded-lg px-4 py-2 border border-slate-700">
                <span className="text-emerald-400 font-semibold">Statut:</span>{" "}
                Opérationnel
              </div>
              <div className="bg-slate-800/50 rounded-lg px-4 py-2 border border-slate-700">
                <span className="text-emerald-400 font-semibold">Mode:</span>{" "}
                Production
              </div>
            </div>
          </div>
        </div>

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

        {/* Badge de sécurité */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex items-center gap-2 bg-emerald-600/10 border border-emerald-600/30 rounded-full px-4 py-1.5 text-xs">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
            <span className="text-emerald-400 font-semibold">
              Connexion sécurisée SSL
            </span>
          </div>
        </div>
      </div>

      {/* Barre lumineuse en haut */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500"></div>
    </footer>
  );
};

export default Footer;
