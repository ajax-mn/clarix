from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import asyncio
from agent.graph import run_agent_with_trace

router = APIRouter(tags=["chat"])

class ChatRequest(BaseModel):
    message: str
    history: list = []

class ChatResponse(BaseModel):
    reply: str
    tools_used: List[str] = []
    flow_steps: List[Dict[str, Any]] = []
    is_from_notes: bool = False
    rag_status: str = "NO"
    rag_message: str = "NO — The answer was not taken from your uploaded notes."
    source_files: List[str] = []
    used_rag: bool = False
    used_api: bool = False
    used_local_db: bool = False

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        res = await asyncio.to_thread(
            run_agent_with_trace,
            question=request.message,
            history=request.history
        )
        return ChatResponse(
            reply=res.get("reply", ""),
            tools_used=res.get("tools_used", []),
            flow_steps=res.get("flow_steps", []),
            is_from_notes=res.get("is_from_notes", False),
            rag_status=res.get("rag_status", "NO"),
            rag_message=res.get("rag_message", "NO — The answer was not taken from your uploaded notes."),
            source_files=res.get("source_files", []),
            used_rag=res.get("used_rag", False),
            used_api=res.get("used_api", False),
            used_local_db=res.get("used_local_db", False)
        )
    except Exception as e:
        return ChatResponse(
            reply=f"Error processing request: {str(e)}",
            tools_used=[],
            flow_steps=[],
            is_from_notes=False,
            rag_status="NO",
            rag_message="NO — Error processing query.",
            source_files=[],
            used_rag=False,
            used_api=False,
            used_local_db=False
        )
