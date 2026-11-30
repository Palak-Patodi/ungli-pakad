from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=("../../.env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    node_env: str = "development"
    port: int = 3000
    database_url: str = "postgres://ungli:ungli@localhost:5433/ungli_pakad"

    livekit_url: str = ""
    livekit_api_key: str = ""
    livekit_api_secret: str = ""
    sarvam_api_key: str = ""

    # Must match agent.agent AGENT_NAME
    livekit_agent_name: str = "ungli-stt-agent"


@lru_cache
def get_settings() -> Settings:
    return Settings()