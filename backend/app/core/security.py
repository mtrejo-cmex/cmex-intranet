import secrets
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models.portal import UsuarioDB
from app.schemas.portal import UsuarioSesionSchema
from app.services.ldap_service import autenticar_active_directory

security = HTTPBasic()
settings = get_settings()


def obtener_usuario_actual(
    credentials: HTTPBasicCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> UsuarioSesionSchema:
    raw_user = credentials.username.strip()
    raw_pass = credentials.password

    # 1. Respaldo local (.env)
    user_ok = secrets.compare_digest(raw_user.encode("utf8"), settings.ADMIN_USER.encode("utf8"))
    pass_ok = secrets.compare_digest(raw_pass.encode("utf8"), settings.ADMIN_PASS.encode("utf8"))
    if user_ok and pass_ok:
        return UsuarioSesionSchema(
            username=settings.ADMIN_USER,
            nombre="Administrador de Respaldo (TI)",
            rol="admin",
            metodo="Local (.env)",
        )

    # 2. Lista blanca de permisos en PostgreSQL
    username_corto = raw_user.split("@")[0].split("\\")[-1].lower()
    usuario_db = (
        db.query(UsuarioDB)
        .filter(UsuarioDB.username == username_corto, UsuarioDB.activo.is_(True))
        .first()
    )

    if not usuario_db:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no autorizado para publicar en el portal.",
            headers={"WWW-Authenticate": "Basic"},
        )

    # 3. Validación contra Active Directory
    if not autenticar_active_directory(raw_user, raw_pass):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales de Active Directory incorrectas.",
            headers={"WWW-Authenticate": "Basic"},
        )

    return UsuarioSesionSchema(
        username=usuario_db.username,
        nombre=usuario_db.nombre_completo,
        rol=usuario_db.rol,
        metodo="Active Directory",
    )


def requerir_super_admin(
    usuario: UsuarioSesionSchema = Depends(obtener_usuario_actual),
) -> UsuarioSesionSchema:
    if usuario.rol != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requieren privilegios de administrador.",
        )
    return usuario