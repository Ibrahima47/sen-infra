import React, { useEffect, useRef, useState, useMemo } from "react";
import { MessageCircle, PauseCircle, Send, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const CHATBOT_API = "http://localhost:8002/api/chat";
const CHATBOT_WS = "ws://localhost:8002/api/chat/ws/chat";

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const handleChange = () => setIsMobile(media.matches);

    handleChange();
    if (media.addEventListener) {
      media.addEventListener("change", handleChange);
    } else {
      media.addListener(handleChange);
    }

    return () => {
      if (media.removeEventListener) {
        media.removeEventListener("change", handleChange);
      } else {
        media.removeListener(handleChange);
      }
    };
  }, []);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState("checking");
  const [transport, setTransport] = useState("ws");
  const [lastError, setLastError] = useState(null);
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    let intervalId;

    const checkHealth = async () => {
      try {
        const res = await fetch("http://localhost:8002/health");
        const data = await res.json();
        if (!ignore) {
          if (data?.llm?.ok && data?.llm?.model_loaded) {
            setStatus("ok");
          } else if (data?.llm?.ok === false) {
            setStatus("model_missing");
          } else {
            setStatus("down");
          }
        }
      } catch (err) {
        if (!ignore) setStatus("down");
      }
    };

    checkHealth();
    intervalId = setInterval(checkHealth, 8000);

    return () => {
      ignore = true;
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isSending]);

  const stopGeneration = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsSending(false);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending) return;

    const userMessage = { role: "user", text };

    // Construire l'historique pour le fallback HTTP (5 derniers échanges max)
    const MAX_HISTORY = 10; // 5 échanges × 2 messages (user+assistant)
    const historyForHttp = messages
      .filter((m) => m.text) // exclure les messages vides
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role, content: m.text }));

    setMessages((prev) => [...prev, userMessage, { role: "assistant", text: "" }]);
    setInput("");
    setIsSending(true);

    const sendViaHttp = async () => {
      const res = await fetch(CHATBOT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: historyForHttp }),
      });
      if (!res.ok) {
        throw new Error("Chatbot indisponible");
      }
      return res.json();
    };

    setLastError(null);
    try {
      // Tentative WebSocket (streaming)
      setTransport("ws");
      await new Promise((resolve, reject) => {
        const socket = new WebSocket(CHATBOT_WS);
        wsRef.current = socket;

        const timeout = setTimeout(() => {
          socket.close();
          reject(new Error("Timeout WS"));
        }, 120000);

        socket.onopen = () => {
          socket.send(JSON.stringify({ message: text }));
        };

        socket.onerror = () => {
          clearTimeout(timeout);
          socket.close();
          reject(new Error("WS error"));
        };

        socket.onmessage = (event) => {
          clearTimeout(timeout);
          try {
            const data = JSON.parse(event.data);
            if (data.type === "token") {
              setMessages((prev) => {
                const updated = [...prev];
                const lastIndex = updated.length - 1;
                if (updated[lastIndex]?.role === "assistant") {
                  updated[lastIndex] = {
                    ...updated[lastIndex],
                    text: (updated[lastIndex].text || "") + data.content,
                  };
                }
                return updated;
              });
              return;
            }
            if (data.type === "done") {
              wsRef.current = null;
              socket.close();
              resolve();
              return;
            }
            if (data.type === "error") {
              wsRef.current = null;
              reject(new Error(data.message || "WS error"));
              return;
            }
            if (data.answer) {
              setMessages((prev) => {
                const updated = [...prev];
                const lastIndex = updated.length - 1;
                if (updated[lastIndex]?.role === "assistant") {
                  updated[lastIndex] = {
                    ...updated[lastIndex],
                    text: data.answer || "Réponse vide.",
                  };
                }
                return updated;
              });
              wsRef.current = null;
              socket.close();
              resolve();
            }
          } catch (e) {
            wsRef.current = null;
            reject(e);
            return;
          }
        };
      });
    } catch (err) {
      // Fallback HTTP
      setTransport("http");
      setLastError(err?.message || "WS error");
      try {
        const data = await sendViaHttp();
        setMessages((prev) => {
          const updated = [...prev];
          const lastIndex = updated.length - 1;
          if (updated[lastIndex]?.role === "assistant") {
            updated[lastIndex] = {
              ...updated[lastIndex],
              text: data.answer || "Réponse vide.",
            };
          }
          return updated;
        });
      } catch (httpErr) {
        setLastError(httpErr?.message || "HTTP error");
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: `Erreur: impossible de contacter le chatbot. (${httpErr?.message || "inconnu"})`,
          },
        ]);
      }
    } finally {
      wsRef.current = null;
      setIsSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-4 text-white shadow-2xl shadow-emerald-500/30 transition-all duration-300 hover:scale-105 hover:from-emerald-600 hover:to-teal-700"
        aria-label="Ouvrir le chatbot SENInfra"
      >
        <MessageCircle className="h-5 w-5" strokeWidth={2.5} />
        <span className="text-sm font-bold">Chatbot</span>
      </button>

      {isOpen && (
        <div
          className={`fixed inset-0 z-50 ${
            isMobile ? "bg-white" : "bg-black/20 backdrop-blur-sm"
          }`}
        >
          <div
            className={
              isMobile
                ? "absolute inset-0 bg-white"
                : "absolute bottom-24 right-6 h-[600px] w-[420px] rounded-3xl bg-white shadow-2xl border border-slate-200/80 overflow-hidden"
            }
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Assistant SENInfra
                  </p>
                  <p className="text-xs text-slate-500">
                    Chatbot local (Ollama)
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Mode: <span className="font-semibold">{transport.toUpperCase()}</span>
                  </p>
                  {lastError && (
                    <p className="mt-1 text-xs text-rose-600">
                      WS fallback: {lastError}
                    </p>
                  )}
                  {status === "model_missing" && (
                    <p className="mt-1 text-xs text-amber-600">
                      Modèle Ollama non chargé. Exécute:{" "}
                      <span className="font-mono">ollama pull llama3.2</span>
                    </p>
                  )}
                  {status === "down" && (
                    <p className="mt-1 text-xs text-red-600">
                      Service chatbot indisponible.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
                  aria-label="Fermer le chatbot"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-4 bg-slate-50">
                {messages.length === 0 && (
                  <div className="text-sm text-slate-500">
                    Pose une question sur les infrastructures ou projets.
                  </div>
                )}
                {isSending && messages.length > 0 && (
                  <div className="max-w-[85%] rounded-2xl px-4 py-2 text-sm text-slate-600 bg-white border border-slate-200 flex items-center gap-2">
                    <span>Génération</span>
                    <span className="flex gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.2s]"></span>
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.1s]"></span>
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce"></span>
                    </span>
                  </div>
                )}
                {messages.map((msg, idx) => (
                  <div
                    key={`${msg.role}-${idx}`}
                    className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                      msg.role === "user"
                        ? "ml-auto bg-emerald-600 text-white"
                        : "bg-white text-slate-800 border border-slate-200"
                    }`}
                  >
                    {msg.role === "assistant" && msg.text ? (
                      <div className="prose prose-sm prose-slate max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-headings:my-2 prose-pre:bg-slate-100 prose-pre:text-slate-800 prose-code:text-emerald-700 prose-code:bg-slate-100 prose-code:px-1 prose-code:rounded">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      msg.text || (msg.role === "assistant" && isSending ? "..." : "")
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="border-t border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2">
                  <textarea
                    rows={1}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Écris ta question..."
                    className="flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={isSending}
                    className="flex items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-white shadow-lg hover:bg-emerald-700 disabled:opacity-60"
                    aria-label="Envoyer"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={stopGeneration}
                    disabled={!isSending}
                    className="flex items-center justify-center rounded-xl bg-slate-200 px-3 py-2 text-slate-700 shadow-lg hover:bg-slate-300 disabled:opacity-50"
                    aria-label="Arrêter la génération"
                  >
                    <PauseCircle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
