"""Routes REST et WebSocket pour le chatbot."""

from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect

from app.models import ChatMessage, ChatResponse
from app.services.orchestrator import ChatOrchestrator, get_orchestrator

router = APIRouter(prefix="/api/chat", tags=["Chatbot"])


@router.post("", response_model=ChatResponse)
@router.post("/", response_model=ChatResponse)
async def chat_endpoint(
    payload: ChatMessage,
    orchestrator: ChatOrchestrator = Depends(get_orchestrator),
) -> ChatResponse:
    """Point d'entrée HTTP basique."""
    try:
        return await orchestrator.handle_message(payload.message)
    except Exception as exc:  # pragma: no cover - géré par FastAPI
        raise HTTPException(status_code=500, detail=f"Erreur chatbot: {exc}") from exc


@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    """Canal WebSocket pour une conversation interactive."""
    await websocket.accept()
    orchestrator = get_orchestrator()
    try:
        while True:
            data = await websocket.receive_json()
            message = (data.get("message") or "").strip()
            if not message:
                await websocket.send_json(
                    {"error": "Message vide", "metadata": {}, "sources": []}
                )
                continue
            if orchestrator.llm is None:
                response = await orchestrator.handle_message(message)
                await websocket.send_json(response.model_dump())
                continue

            prompt = (
                "Tu es SENInfra Assistant, un chatbot spécialisé dans les infrastructures "
                "et projets sénégalais. Réponds en français de manière concise.\n"
                f"Question: {message}\n"
                "Si des données chiffrées précises manquent, explique comment les obtenir."
            )

            try:
                async for chunk in orchestrator.llm.stream_generate(prompt):
                    token = chunk.get("response") or ""
                    done = chunk.get("done", False)
                    if token:
                        await websocket.send_json(
                            {"type": "token", "content": token}
                        )
                    if done:
                        await websocket.send_json({"type": "done"})
                        break
            except Exception as exc:
                await websocket.send_json(
                    {"type": "error", "message": str(exc)}
                )
    except WebSocketDisconnect:
        return


@router.get("/ws/chat")
async def websocket_help():
    """Aide pour l'endpoint WebSocket (accès HTTP)."""
    return {
        "detail": "WebSocket endpoint. Utilisez ws://localhost:8002/ws/chat",
    }
