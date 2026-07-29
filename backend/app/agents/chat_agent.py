from __future__ import annotations

from groq import Groq

from app.agents.base_agent import BaseAgent
from app.config.settings import settings


def _get_client() -> Groq:
    if not settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not set. Add it to your .env file.")
    return Groq(api_key=settings.GROQ_API_KEY)


class ChatAgent(BaseAgent):
    def __init__(self):
        super().__init__(name="ChatAgent", config={})

    async def run(self, message: str) -> str:
        client = _get_client()
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": message}],
        )
        text = response.choices[0].message.content
        if not text:
            raise ValueError("Groq returned an empty response.")
        return text


async def chat(message: str) -> str:
    agent = ChatAgent()
    return await agent.execute(message)
