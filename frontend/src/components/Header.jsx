import React from 'react';
import { Activity } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-xl">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 backdrop-blur-sm p-2 rounded-lg">
              <Activity className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">SENInfra</h1>
              <p className="text-sm text-blue-100">Optimisation intelligente des infrastructures</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-blue-100"><img className="h-14" src="../../assets/mitt.png" alt="" />Ministère des Infrastructures</div>
              <div className="text-sm font-semibold">République du Sénégal</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;