import React from "react";

const Chatbot = () => {
  const handleOpenDocs = () => {
    window.open("http://localhost:8002/docs", "_blank", "noopener,noreferrer");
  };

  const handleOpenChat = () => {
    window.open("http://localhost:8002", "_blank", "noopener,noreferrer");
  };

  return (
    <section className="space-y-8">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-8">
        <div className="space-y-4">
          <h2 className="text-3xl font-black text-slate-900">
            Assistant SENInfra
          </h2>
          <p className="text-slate-600 text-lg">
            Le chatbot local est branche sur le service FastAPI (port 8002). Tu
            peux ouvrir la documentation interactive ou acceder au service pour
            verifier qu'il repond.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-4">
          <button
            onClick={handleOpenDocs}
            className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:from-emerald-600 hover:to-teal-700 transition-all"
          >
            Ouvrir la doc API
          </button>
          <button
            onClick={handleOpenChat}
            className="px-6 py-3 bg-slate-900 text-white font-semibold rounded-xl shadow-lg hover:bg-slate-800 transition-all"
          >
            Ouvrir le service
          </button>
        </div>
      </div>

      <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6">
        <h3 className="text-xl font-bold text-slate-900">Connexion rapide</h3>
        <div className="mt-4 space-y-2 text-slate-700">
          <p>
            REST: <span className="font-mono">POST /api/chat</span>
          </p>
          <p>
            WS: <span className="font-mono">ws://localhost:8002/ws/chat</span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Chatbot;
