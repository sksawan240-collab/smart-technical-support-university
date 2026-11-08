import os
from pydantic_settings import BaseSettings

# Resolve paths dynamically
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__)) # backend/app
BACKEND_DIR = os.path.dirname(CURRENT_DIR)              # backend
ROOT_DIR = os.path.dirname(BACKEND_DIR)                 # smart-technical-support-university

env_paths = [
    os.path.join(BACKEND_DIR, ".env"),
    os.path.join(ROOT_DIR, ".env"),
    ".env",
]
chosen_env = next((p for p in env_paths if os.path.isfile(p)), ".env")

class Settings(BaseSettings):
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "stsu_db"
    JWT_SECRET_KEY: str = "stsu_super_secret_jwt_key_2026_secure_hash"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440 # 24 hours
    
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "support@stsu.edu"
    SMTP_PASSWORD: str = ""
    
    OPENAI_API_KEY: str = ""

    class Config:
        env_file = chosen_env
        extra = "ignore"

settings = Settings()
