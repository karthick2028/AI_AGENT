import asyncio
from app.database.database import startup_db
from app.models.user import User

async def main():
    await startup_db()
    users = await User.find_all().to_list()
    for u in users:
        print(u.email)

asyncio.run(main())
