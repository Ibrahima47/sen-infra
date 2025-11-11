import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-slate-800 text-white mt-12">
      <div className="container mx-auto px-6 py-6">
        <div className="flex justify-between items-center">
          <div className="text-sm text-slate-400">
            © {currentYear} SENInfra - Ministère des Infrastructures du Sénégal
          </div>
          <div className="text-sm text-slate-400">
            POC - Version 1.0 | Données simulées
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;