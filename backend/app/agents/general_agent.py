from app.agents.base_agent import BaseAgent


class GeneralAgent(BaseAgent):
    """General-purpose agent — extend with LLM integration as needed."""

    async def run(self, task_description: str) -> str:
        # Plug in your LLM / tool-calling logic here
        return f"[GeneralAgent:{self.name}] Processed: {task_description}"
