import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
import logging

# Ensure environment variables are loaded or hardcode for the script run
MONGO_URI = os.getenv("MONGODB_URL", "mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority")
DB_NAME = os.getenv("DATABASE_NAME", "stsu_db")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("db_indexer")

async def create_indexes():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    
    logger.info("Creating indexes for 'users' collection...")
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")
    
    logger.info("Creating indexes for 'tickets' collection...")
    await db.tickets.create_index("ticket_id", unique=True)
    await db.tickets.create_index("created_by")
    await db.tickets.create_index("assigned_to")
    await db.tickets.create_index("status")
    
    logger.info("Creating indexes for 'otp_verifications' collection...")
    # TTL Index: Automatically deletes OTP records after 10 minutes
    await db.otp_verifications.create_index("expires_at", expireAfterSeconds=600)
    await db.otp_verifications.create_index("email")

    logger.info("✅ Database indexes created successfully.")
    client.close()

if __name__ == "__main__":
    asyncio.run(create_indexes())