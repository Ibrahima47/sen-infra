import React from "react";
import { Activity, Bell, Settings, User, Zap } from "lucide-react";

const Header = () => {
  return (
    <header className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl overflow-hidden">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-overlay filter blur-3xl animate-pulse"
          style={{ animationDelay: "4s" }}
        ></div>
      </div>

      {/* Gradient mesh overlay */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4SDB2MzZoMzZWMTh6bS0yNS40Ni0xLjI4N2MzLjEwMS0zLjEgOC4xMjItMy4xIDExLjIyMyAwIDMuMTAxIDMuMTAxIDMuMTAxIDguMTIyIDAgMTEuMjIzLTMuMSAzLjEwMS04LjEyMiAzLjEwMS0xMS4yMjMgMHMtMy4xMDEtOC4xMjIgMC0xMS4yMjN6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40"></div>

      <div className="relative container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          {/* Logo et titre avec animation */}
          <div className="flex items-center gap-5">
            {/* logo image */}
            <img
              src="/assets/image.png"
              alt="Logo"
              className="w-12 h-15 animate-pulse"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-100 to-teal-100 drop-shadow-lg">
                  SENInfra
                </h1>
                <span className="px-3 py-1 bg-emerald-500/20 backdrop-blur-sm border border-emerald-500/30 rounded-full text-xs font-bold text-emerald-300 animate-pulse">
                  v2.0
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-300 drop-shadow flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                Plateforme Intelligente de Gestion des Infrastructures
              </p>
            </div>
          </div>

          {/* Section droite avec actions */}
          <div className="flex items-center gap-4">
            {/* Quick stats */}
            {/* <div className="hidden xl:flex items-center gap-3 mr-4">
              <div className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-lg shadow-emerald-400/50"></div>
                <span className="text-xs font-bold text-white">
                  Système opérationnel
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl">
                <span className="text-xs font-semibold text-slate-300">
                  Synchro:
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  2 min
                </span>
              </div>
            </div> */}

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <button className="relative p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300 group hover:scale-110">
                <Bell
                  className="w-5 h-5 text-white group-hover:rotate-12 transition-transform"
                  strokeWidth={2.5}
                />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-600 rounded-full text-xs font-black flex items-center justify-center animate-bounce shadow-lg">
                  3
                </span>
                <div className="absolute inset-0 rounded-xl bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
              </button>

              {/* Settings */}
              <button className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300 group hover:scale-110">
                <Settings
                  className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-500"
                  strokeWidth={2.5}
                />
              </button>

              {/* User profile */}
              <button className="flex items-center gap-3 pl-3 pr-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300 group hover:scale-105">
                <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-emerald-500/50 transition-shadow">
                  <User className="w-5 h-5 text-white" strokeWidth={2.5} />
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-bold text-white">Admin</div>
                  <div className="text-xs text-slate-300">Connecté</div>
                </div>
              </button>
            </div>

            {/* Ministère badge */}
            <div className="hidden 2xl:flex items-center gap-4 pl-6 ml-4 border-l-2 border-white/20">
              <div className="relative group">
                <div className="absolute inset-0 bg-white rounded-xl blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
                <div className="relative w-16 h-16 bg-white rounded-xl p-2.5 shadow-2xl group-hover:scale-110 transition-transform">
                  <div className="w-full h-full bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 rounded-lg flex items-center justify-center text-white font-black text-xl shadow-inner">
                    MI
                  </div>
                </div>
              </div>
              <div className="text-right space-y-0.5">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Ministère des Infrastructures
                </div>
                <div className="text-sm font-black text-white drop-shadow-lg">
                  République du Sénégal
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Division Numérique
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient border with animation */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-pulse"></div>

      {/* Additional shine effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 translate-x-full animate-shine"></div>
    </header>
  );
};

export default Header;
