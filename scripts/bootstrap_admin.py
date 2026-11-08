import asyncio, argparse
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_super_admin(email, password, name, uri):
    client = AsyncIOMotorClient(uri)
    db = client.stsu_db
    if await db.users.find_one({"email": email}):
        print("Admin already exists.")
        return
    await db.users.insert_one({
        "email": email, "full_name": name, "password": pwd_context.hash(password),
        "role": "ADMIN", "is_active": True, "is_verified": True, "created_at": datetime.utcnow(), "department": "IT"
    })
    print(f"Super Admin {name} created successfully.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--email", required=True)
    parser.add_argument("--password", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--mongo-uri", required=True)
    args = parser.parse_args()
    asyncio.run(create_super_admin(args.email, args.password, args.name, args.mongo_uri))