"""Regroupe les routers FastAPI."""

from .chat import router as chat_router

__all__ = ["chat_router"]
