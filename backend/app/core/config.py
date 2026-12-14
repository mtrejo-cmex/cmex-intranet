from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_TITLE: str = "API Portal Corporativo Canon Mexicana"
    APP_VERSION: str = "2.0.0"

    # Base de datos
    DATABASE_URL: str = "postgresql://canon_admin:CanonDBPassword2026!@db:5432/canon_portal"

    # Cuenta de respaldo TI
    ADMIN_USER: str = "admin_respaldo"
    ADMIN_PASS: str = "CanonCMEX2026!"

    # Active Directory / LDAP
    LDAP_ENABLED: bool = True
    LDAP_SERVER: str = "ldap://corp.cmex.canon.com"
    LDAP_PORT: int = 389
    LDAP_DOMAIN: str = "corp.cmex.canon.com"
    LDAP_BASE_DN: str = "ou=Users Mexico,dc=corp,dc=cmex,dc=canon,dc=com"
    LDAP_USE_SSL: bool = False

    # Almacenamiento de archivos
    UPLOAD_DIR: Path = Path("/app/uploads/img")
    MAX_UPLOAD_SIZE_MB: int = 10

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()