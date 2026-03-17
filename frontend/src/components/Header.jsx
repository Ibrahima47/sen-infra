import React from "react";
import { Bell, Settings, User, Zap } from "lucide-react";

const Header = () => {
  return (
    <header className="relative bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl overflow-hidden">
      
      {/* Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "2s" }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "4s" }}></div>
      </div>

      {/* Mesh */}
      <div className="absolute inset-0 opacity-40 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCI+PC9zdmc+')]"></div>

      <div className="relative w-full px-3 sm:px-6 py-2">
        <div className="flex items-center justify-between">
          
          {/* LEFT */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            
            <img
              src="/assets/image.png"
              alt="Logo"
              className="w-10 sm:w-12 h-auto"
            />

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 sm:gap-3">
                
                <h1 className="text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-100 to-teal-100 truncate">
                  SENInfra
                </h1>

                <span className="hidden sm:inline px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-xs font-bold text-emerald-300">
                  v2.0
                </span>
              </div>

              <p className="hidden sm:flex text-sm font-semibold text-slate-300 items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                Plateforme Intelligente de Gestion des Infrastructures
              </p>
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Actions */}
            <div className="flex items-center gap-2">
              
              {/* Notifications */}
              <button className="relative p-2 sm:p-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition group">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 rounded-full text-[10px] flex items-center justify-center">
                  3
                </span>
              </button>

              {/* Settings */}
              <button className="p-2 sm:p-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition">
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* User */}
              <button className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-white/10 border border-white/20">
                <div className="w-7 h-7 sm:w-9 sm:h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>

                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold text-white">Admin</div>
                  <div className="text-xs text-slate-300">Connecté</div>
                </div>
              </button>
            </div>

            {/* Badge */}
            <div className="hidden xl:flex items-center gap-4 pl-4 border-l border-white/20">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center font-black text-slate-800">
                MI
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom line */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
    </header>
  );
};

export default Header;