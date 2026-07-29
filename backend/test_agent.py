import asyncio, json
from app.agents.task_agent import analyze_task

cases = [
    ("Urgent client report deadline",    "Must submit the quarterly report to the client asap"),
    ("Team standup meeting",             "Daily sync with the dev team on zoom"),
    ("Study Python async programming",   "Learn asyncio and coroutines for the exam"),
    ("Build project MVP",                "Design and implement core features for launch milestone"),
    ("Go grocery shopping",              "Buy vegetables and cook dinner for family"),
    ("Fix minor typo in docs",           "Optional cleanup whenever free"),
]

async def main():
    for title, desc in cases:
        r = await analyze_task(title, desc)
        print(json.dumps(r, indent=2))

asyncio.run(main())
