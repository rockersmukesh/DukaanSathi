from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str = "sqlite:///./dukaansathi.db"
    jwt_secret: str = "change-this-before-production"
    openai_api_key: str | None = None
    gemini_api_key: str | None = None
    cors_origins: str = "http://localhost:3000,http://localhost:3001,http://localhost:3002"


settings = Settings()
