from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.agents.chat_agent import chat

router = APIRouter(prefix="/chat", tags=["Chat"])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=8000)


class ChatResponse(BaseModel):
    reply: str


@router.post("", response_model=ChatResponse)
async def post_chat(body: ChatRequest):
    try:
        reply = await chat(body.message.strip())
        return ChatResponse(reply=reply)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
