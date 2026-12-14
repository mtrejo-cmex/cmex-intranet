from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


class EventoSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: Optional[int] = None
    activo: bool = True
    fechaInicio: Optional[str] = ""
    fechaFin: Optional[str] = ""
    categoria: str = Field(..., min_length=2, max_length=100)
    titulo: str = Field(..., min_length=2, max_length=255)
    descripcion: str = Field(..., min_length=2)
    textoBoton: Optional[str] = ""
    url: Optional[str] = ""
    imagen: Optional[str] = ""


class UsuarioCrearSchema(BaseModel):
    username: str = Field(..., min_length=2, max_length=100)
    nombre_completo: str = Field(..., min_length=2, max_length=150)
    rol: Literal["admin", "editor"] = "editor"


class UsuarioResponseSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    nombre_completo: str
    rol: str
    activo: bool


class UsuarioSesionSchema(BaseModel):
    ok: bool = True
    username: str
    nombre: str
    rol: str
    metodo: str