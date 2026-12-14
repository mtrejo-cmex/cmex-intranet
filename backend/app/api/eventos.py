from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import obtener_usuario_actual
from app.models.portal import EventoDB
from app.schemas.portal import EventoSchema, UsuarioSesionSchema

router = APIRouter(tags=["Carrusel y Archivos"])
settings = get_settings()

MIME_PERMITIDOS = {"image/jpeg", "image/png", "image/webp", "image/gif"}
EXT_PERMITIDAS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def _mapear_evento_schema(r: EventoDB) -> EventoSchema:
    return EventoSchema(
        id=r.id,
        activo=r.activo,
        fechaInicio=r.fecha_inicio or "",
        fechaFin=r.fecha_fin or "",
        categoria=r.categoria,
        titulo=r.titulo,
        descripcion=r.descripcion,
        textoBoton=r.texto_boton or "",
        url=r.url or "",
        imagen=r.imagen or "",
    )


def _eliminar_archivo_imagen(ruta_relativa: str) -> None:
    if not ruta_relativa or not ruta_relativa.startswith("img/"):
        return
    nombre_archivo = Path(ruta_relativa).name
    archivo_fisico = settings.UPLOAD_DIR / nombre_archivo
    if archivo_fisico.exists() and archivo_fisico.is_file():
        archivo_fisico.unlink()


@router.get("/eventos.json", response_model=List[EventoSchema])
def listar_eventos(db: Session = Depends(get_db)):
    registros = db.query(EventoDB).order_by(EventoDB.orden.asc(), EventoDB.id.desc()).all()
    return [_mapear_evento_schema(r) for r in registros]


@router.post("/api/eventos", status_code=status.HTTP_201_CREATED, response_model=EventoSchema)
def crear_evento(
    evento: EventoSchema,
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(obtener_usuario_actual),
):
    nuevo = EventoDB(
        orden=0,
        activo=evento.activo,
        fecha_inicio=evento.fechaInicio or "",
        fecha_fin=evento.fechaFin or "",
        categoria=evento.categoria,
        titulo=evento.titulo,
        descripcion=evento.descripcion,
        texto_boton=evento.textoBoton or "",
        url=evento.url or "",
        imagen=evento.imagen or "",
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return _mapear_evento_schema(nuevo)


@router.put("/api/eventos/{evento_id}", response_model=EventoSchema)
def editar_evento(
    evento_id: int,
    datos: EventoSchema,
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(obtener_usuario_actual),
):
    registro = db.query(EventoDB).filter(EventoDB.id == evento_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Comunicado no encontrado")

    # Si se reemplazó la imagen, limpiar la anterior del disco
    if registro.imagen and datos.imagen != registro.imagen:
        _eliminar_archivo_imagen(registro.imagen)

    registro.activo = datos.activo
    registro.fecha_inicio = datos.fechaInicio or ""
    registro.fecha_fin = datos.fechaFin or ""
    registro.categoria = datos.categoria
    registro.titulo = datos.titulo
    registro.descripcion = datos.descripcion
    registro.texto_boton = datos.textoBoton or ""
    registro.url = datos.url or ""
    registro.imagen = datos.imagen or ""

    db.commit()
    db.refresh(registro)
    return _mapear_evento_schema(registro)


@router.delete("/api/eventos/{evento_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_evento(
    evento_id: int,
    db: Session = Depends(get_db),
    _: UsuarioSesionSchema = Depends(obtener_usuario_actual),
):
    registro = db.query(EventoDB).filter(EventoDB.id == evento_id).first()
    if not registro:
        raise HTTPException(status_code=404, detail="Comunicado no encontrado")

    _eliminar_archivo_imagen(registro.imagen)
    db.delete(registro)
    db.commit()


@router.post("/api/upload-imagen")
async def subir_imagen(
    file: UploadFile = File(...),
    _: UsuarioSesionSchema = Depends(obtener_usuario_actual),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Nombre de archivo inválido")

    ext = Path(file.filename).suffix.lower()
    if ext not in EXT_PERMITIDAS or file.content_type not in MIME_PERMITIDOS:
        raise HTTPException(status_code=400, detail="Solo se permiten imágenes JPG, PNG, WEBP o GIF")

    contenido = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contenido) > max_bytes:
        raise HTTPException(
            status_code=413, detail=f"La imagen supera el límite de {settings.MAX_UPLOAD_SIZE_MB} MB"
        )

    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    nombre_limpio = "".join(c if c.isalnum() or c in "-_" else "_" for c in Path(file.filename).stem)
    nombre_final = f"{nombre_limpio}_{uuid4().hex[:6]}{ext}"
    destino = settings.UPLOAD_DIR / nombre_final

    destino.write_bytes(contenido)
    return {"ok": True, "ruta": f"img/{nombre_final}"}