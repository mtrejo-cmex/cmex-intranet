from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import obtener_usuario_actual, requerir_super_admin
from app.models.portal import UsuarioDB
from app.schemas.portal import UsuarioCrearSchema, UsuarioResponseSchema, UsuarioSesionSchema

router = APIRouter(prefix="/api", tags=["Usuarios y Autenticación"])
settings = get_settings()


@router.get("/verify-auth", response_model=UsuarioSesionSchema)
def verificar_sesion(usuario: UsuarioSesionSchema = Depends(obtener_usuario_actual)):
    return usuario


@router.get("/usuarios", response_model=List[UsuarioResponseSchema])
def listar_usuarios(
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(requerir_super_admin),
):
    return db.query(UsuarioDB).order_by(UsuarioDB.id.asc()).all()


@router.post("/usuarios", status_code=status.HTTP_201_CREATED, response_model=UsuarioResponseSchema)
def crear_usuario(
    datos: UsuarioCrearSchema,
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(requerir_super_admin),
):
    username_clean = datos.username.strip().split("@")[0].split("\\")[-1].lower()
    if username_clean == settings.ADMIN_USER.lower():
        raise HTTPException(status_code=400, detail="Nombre reservado para cuenta de respaldo.")

    if db.query(UsuarioDB).filter(UsuarioDB.username == username_clean).first():
        raise HTTPException(status_code=400, detail="El usuario ya está registrado.")

    nuevo = UsuarioDB(
        username=username_clean,
        nombre_completo=datos.nombre_completo.strip(),
        rol=datos.rol,
        activo=True,
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


@router.patch("/usuarios/{user_id}/toggle", response_model=UsuarioResponseSchema)
def alternar_estado_usuario(
    user_id: int,
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(requerir_super_admin),
):
    usuario = db.query(UsuarioDB).filter(UsuarioDB.id == user_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    usuario.activo = not usuario.activo
    db.commit()
    db.refresh(usuario)
    return usuario


@router.delete("/usuarios/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_usuario(
    user_id: int,
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(requerir_super_admin),
):
    usuario = db.query(UsuarioDB).filter(UsuarioDB.id == user_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    db.delete(usuario)
    db.commit()