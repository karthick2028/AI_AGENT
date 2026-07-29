from abc import ABC, abstractmethod
from app.core.logging import logger


class BaseAgent(ABC):
    def __init__(self, name: str, config: dict):
        self.name = name
        self.config = config
        self.logger = logger

    @abstractmethod
    async def run(self, task_description: str) -> str:
        """Execute the agent task and return result."""

    async def execute(self, task_description: str) -> str:
        self.logger.info("Agent '%s' starting task: %s", self.name, task_description[:80])
        try:
            result = await self.run(task_description)
            self.logger.info("Agent '%s' completed task", self.name)
            return result
        except Exception as exc:
            self.logger.error("Agent '%s' failed: %s", self.name, exc)
            raise
