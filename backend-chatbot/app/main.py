"""Entrée FastAPI du service chatbot."""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from app.config import get_settings
from app.core.logging import configure_logging
from app.routers import chat_router
from app.services.orchestrator import get_orchestrator, init_orchestrator

settings = get_settings()
logger = configure_logging()

app = FastAPI(
    title="SENInfra Chatbot API",
    description="Service dédié aux agents IA locaux.",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)


@app.middleware("http")
async def set_security_headers(request: Request, call_next):
    response = await call_next(request)
    # Autorise l'embarquement dans l'iframe depuis le frontend local
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data:; "
        "connect-src 'self' ws: wss:; "
        "frame-ancestors 'self' http://localhost:5173 http://127.0.0.1:5173"
    )
    # Ne pas forcer X-Frame-Options (évite le blocage iframe)
    if "X-Frame-Options" in response.headers:
        del response.headers["X-Frame-Options"]
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router)


@app.on_event("startup")
async def startup_event():
    """Initialisation du service."""
    logger.info("Démarrage du service chatbot...")
    await init_orchestrator()
    app.state.orchestrator = get_orchestrator()


@app.on_event("shutdown")
async def shutdown_event():
    """Nettoyage au shutdown."""
    from app.services.db import close_pool

    # Fermer le client HTTP du LLM
    if hasattr(app.state, "orchestrator"):
        await app.state.orchestrator.llm.close()
    await close_pool()
    logger.info("Service chatbot arrêté proprement.")


@app.get("/health")
async def health() -> dict:
    """Health check du service chatbot."""
    llm_status = None
    if hasattr(app.state, "orchestrator"):
        try:
            llm_status = await app.state.orchestrator.llm.health()  # type: ignore[union-attr]
        except Exception:
            llm_status = {"ok": False}
    return {
        "status": "healthy",
        "service": "chatbot",
        "version": app.version,
        "llm": llm_status,
    }


@app.get("/ui", response_class=HTMLResponse)
async def chatbot_ui() -> str:
    """UI minimaliste pour l'iframe du chatbot."""
    return """
    <!doctype html>
    <html lang="fr">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>SENInfra Chatbot</title>
        <style>
          * { box-sizing: border-box; }
          body { font-family: Arial, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
          .wrap { height: 100vh; display: flex; flex-direction: column; }
          .header { padding: 16px; border-bottom: 1px solid #e2e8f0; background: #fff; }
          .title { font-weight: 700; }
          .muted { color: #64748b; font-size: 14px; margin-top: 4px; }
          .messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
          .msg { padding: 12px 14px; border-radius: 14px; max-width: 85%; line-height: 1.4; }
          .msg.user { align-self: flex-end; background: #14b8a6; color: #fff; }
          .msg.bot { align-self: flex-start; background: #fff; border: 1px solid #e2e8f0; }
          .footer { padding: 12px; border-top: 1px solid #e2e8f0; background: #fff; }
          .row { display: flex; gap: 8px; }
          textarea { flex: 1; resize: none; height: 44px; border-radius: 12px; border: 1px solid #cbd5f5; padding: 10px 12px; font-family: inherit; }
          button { background: linear-gradient(90deg, #10b981, #14b8a6); color: #fff; border: 0; border-radius: 12px; padding: 0 16px; font-weight: 600; cursor: pointer; }
          button:disabled { opacity: .6; cursor: not-allowed; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="header">
            <div class="title">Assistant SENInfra</div>
            <div class="muted">Chatbot local (Ollama)</div>
          </div>
          <div id="messages" class="messages"></div>
          <div class="footer">
            <form id="chat-form" class="row">
              <textarea id="message" placeholder="Écris ta question..."></textarea>
              <button id="send" type="submit">Envoyer</button>
            </form>
          </div>
        </div>
        <script>
          const form = document.getElementById('chat-form');
          const input = document.getElementById('message');
          const messages = document.getElementById('messages');
          const sendBtn = document.getElementById('send');

          const addMsg = (text, role) => {
            const div = document.createElement('div');
            div.className = `msg ${role}`;
            div.textContent = text;
            messages.appendChild(div);
            messages.scrollTop = messages.scrollHeight;
          };

          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;
            addMsg(text, 'user');
            input.value = '';
            sendBtn.disabled = true;
            try {
              const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
              });
              if (!res.ok) throw new Error('Erreur chatbot');
              const data = await res.json();
              addMsg(data.answer || 'Réponse vide.', 'bot');
            } catch (err) {
              addMsg(\"Erreur: impossible de contacter le chatbot.\", 'bot');
            } finally {
              sendBtn.disabled = false;
            }
          });
        </script>
      </body>
    </html>
    """


if __name__ == "__main__":  # pragma: no cover - lancement manuel
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG,
    )
