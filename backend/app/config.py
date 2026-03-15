from pydantic_settings import BaseSettings
from cryptography.fernet import Fernet
import secrets


class Settings(BaseSettings):
    secret_key: str = secrets.token_hex(32)
    fernet_key: str = Fernet.generate_key().decode()
    admin_password: str = "admin123"
    access_token_expire_hours: int = 24
    database_url: str = "sqlite+aiosqlite:///./serverhub.db"

    class Config:
        env_file = ".env"


settings = Settings()
