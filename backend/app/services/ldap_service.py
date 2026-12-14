import logging
import ssl
from ldap3 import ALL, Connection, Server, Tls
from ldap3.core.exceptions import LDAPException
from ldap3.utils.conv import escape_filter_chars
from app.core.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


def autenticar_active_directory(username: str, password: str) -> bool:
    if not settings.LDAP_ENABLED or not password:
        return False

    username_corto = username.split("@")[0].split("\\")[-1].strip()
    user_principal = (
        username if "@" in username or "\\" in username else f"{username_corto}@{settings.LDAP_DOMAIN}"
    )

    try:
        tls_config = Tls(validate=ssl.CERT_NONE) if settings.LDAP_USE_SSL else None
        server = Server(
            settings.LDAP_SERVER,
            port=settings.LDAP_PORT,
            use_ssl=settings.LDAP_USE_SSL,
            tls=tls_config,
            get_info=ALL,
            connect_timeout=5,
        )

        with Connection(
            server,
            user=user_principal,
            password=password,
            auto_bind=True,
            raise_exceptions=True,
        ) as conn:
            safe_user = escape_filter_chars(username_corto)
            conn.search(
                search_base=settings.LDAP_BASE_DN,
                search_filter=f"(sAMAccountName={safe_user})",
                attributes=["sAMAccountName", "displayName"],
            )
            return len(conn.entries) > 0

    except LDAPException as exc:
        logger.warning("Fallo de autenticación LDAP para usuario '%s': %s", username_corto, exc)
        return False