import { useState } from 'react';

const ESTADO_INICIAL_FORM = {
  activo: true,
  fechaInicio: '',
  fechaFin: '',
  categoria: 'Comunicado RH',
  titulo: '',
  descripcion: '',
  textoBoton: '',
  url: '',
  imagen: '',
};

const resolverImagen = (ruta) => {
  if (!ruta) return '';
  if (ruta.startsWith('http://') || ruta.startsWith('https://')) return ruta;
  return `${import.meta.env.BASE_URL}${ruta.replace(/^\//, '')}`;
};

export default function ComunicadosManager({
  api,
  eventos,
  onRecargar,
  onNotificar,
}) {
  const [form, setForm] = useState(ESTADO_INICIAL_FORM);
  const [editId, setEditId] = useState(null);
  const [subiendoImg, setSubiendoImg] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const hoy = new Date().toISOString().split('T')[0];

  const handleUploadImagen = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoImg(true);
    onNotificar(null);
    try {
      const data = await api.uploadImagen(file);
      if (data?.ruta) {
        setForm((prev) => ({ ...prev, imagen: data.ruta }));
      }
    } catch (err) {
      onNotificar({ tipo: 'danger', texto: err.message });
    } finally {
      setSubiendoImg(false);
      e.target.value = '';
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (subiendoImg) return;
    setGuardando(true);
    onNotificar(null);

    const esEdicion = editId !== null;
    try {
      if (esEdicion) {
        await api.updateEvento(editId, form);
      } else {
        await api.createEvento(form);
      }

      await onRecargar();
      setForm(ESTADO_INICIAL_FORM);
      setEditId(null);
      onNotificar({
        tipo: 'success',
        texto: esEdicion
          ? 'Comunicado actualizado correctamente.'
          : 'Comunicado publicado correctamente.',
      });
    } catch (err) {
      onNotificar({ tipo: 'danger', texto: err.message });
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (evento) => {
    if (
      !window.confirm(
        `¿Eliminar permanentemente el comunicado "${evento.titulo}"?`
      )
    ) {
      return;
    }

    onNotificar(null);
    try {
      await api.deleteEvento(evento.id);
      if (editId === evento.id) {
        setForm(ESTADO_INICIAL_FORM);
        setEditId(null);
      }
      await onRecargar();
      onNotificar({
        tipo: 'success',
        texto: 'Comunicado eliminado del portal.',
      });
    } catch (err) {
      onNotificar({ tipo: 'danger', texto: err.message });
    }
  };

  return (
    <div className="row g-4">
      {/* FORMULARIO */}
      <div className="col-lg-5">
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <h2 className="h6 fw-bold text-uppercase text-muted mb-3">
            {editId !== null ? 'Editando Comunicado' : 'Nuevo Comunicado'}
          </h2>
          <form onSubmit={handleGuardar}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Categoría</label>
              <select
                className="form-select form-select-sm"
                value={form.categoria}
                onChange={(e) =>
                  setForm({ ...form, categoria: e.target.value })
                }
              >
                <option value="Comunicado RH">Comunicado RH</option>
                <option value="Evento Corporativo">Evento Corporativo</option>
                <option value="Seguridad TI">Seguridad TI</option>
                <option value="Aviso General">Aviso General</option>
                <option value="Nuevo Sistema">Nuevo Sistema</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Título *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Descripción *
              </label>
              <textarea
                className="form-control form-control-sm"
                rows="2"
                value={form.descripcion}
                onChange={(e) =>
                  setForm({ ...form, descripcion: e.target.value })
                }
                required
              />
            </div>

            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label small fw-semibold">
                  Visible desde
                </label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={form.fechaInicio}
                  onChange={(e) =>
                    setForm({ ...form, fechaInicio: e.target.value })
                  }
                />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">
                  Ocultar después de
                </label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={form.fechaFin}
                  onChange={(e) =>
                    setForm({ ...form, fechaFin: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Imagen del Banner
              </label>
              <div className="input-group input-group-sm">
                <input
                  type="text"
                  className="form-control"
                  placeholder="img/banner.jpg"
                  value={form.imagen}
                  onChange={(e) => setForm({ ...form, imagen: e.target.value })}
                />
                <label className="btn btn-outline-secondary mb-0">
                  {subiendoImg ? 'Subiendo...' : 'Subir archivo'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={subiendoImg}
                    onChange={handleUploadImagen}
                  />
                </label>
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-5">
                <label className="form-label small fw-semibold">
                  Texto botón
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Ej. Ver más"
                  value={form.textoBoton}
                  onChange={(e) =>
                    setForm({ ...form, textoBoton: e.target.value })
                  }
                />
              </div>
              <div className="col-7">
                <label className="form-label small fw-semibold">
                  Enlace (Opcional)
                </label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="https://..."
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                />
              </div>
            </div>

            <div className="form-check form-switch mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="chkActivo"
                checked={form.activo}
                onChange={(e) => setForm({ ...form, activo: e.target.checked })}
              />
              <label
                className="form-check-label small fw-semibold"
                htmlFor="chkActivo"
              >
                Comunicado activo
              </label>
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-danger btn-sm rounded-pill px-4 fw-semibold"
                disabled={guardando || subiendoImg}
              >
                {subiendoImg
                  ? 'Subiendo imagen...'
                  : guardando
                    ? 'Guardando...'
                    : editId !== null
                      ? 'Guardar Cambios'
                      : 'Publicar Comunicado'}
              </button>
              {editId !== null && (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm rounded-pill"
                  onClick={() => {
                    setForm(ESTADO_INICIAL_FORM);
                    setEditId(null);
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* VISTA PREVIA Y LISTA */}
      <div className="col-lg-7">
        <div className="mb-4">
          <span className="badge bg-dark mb-2">
            Vista previa en tiempo real
          </span>
          <div className="news-carousel position-relative rounded-4 overflow-hidden shadow-sm">
            <div className="news-slide">
              {form.imagen && (
                <img
                  src={resolverImagen(form.imagen)}
                  alt="Preview"
                  className="news-bg-img"
                />
              )}
              <div className="news-content">
                <span className="news-badge">{form.categoria}</span>
                <h3 className="news-title">
                  {form.titulo || 'Título del comunicado'}
                </h3>
                <p className="news-description">
                  {form.descripcion ||
                    'Aquí se mostrará la descripción del evento o aviso.'}
                </p>
                {form.url && (
                  <span className="btn btn-light btn-sm fw-semibold px-3 py-2 rounded-pill">
                    {form.textoBoton || 'Ver detalles'}{' '}
                    <i className="bi bi-arrow-right ms-1" />
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-4 p-4">
          <h2 className="h6 fw-bold text-uppercase text-muted mb-3">
            Comunicados registrados ({eventos.length})
          </h2>
          {eventos.length === 0 ? (
            <p className="text-muted small mb-0">
              No hay comunicados registrados aún.
            </p>
          ) : (
            <div className="list-group list-group-flush">
              {eventos.map((ev) => {
                const vencido = ev.fechaFin && hoy > ev.fechaFin;
                return (
                  <div
                    key={ev.id}
                    className={`list-group-item px-0 py-3 d-flex justify-content-between align-items-start gap-3 ${
                      editId === ev.id
                        ? 'bg-danger-subtle bg-opacity-25 rounded-3 px-2'
                        : ''
                    }`}
                  >
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span
                          className={`badge ${
                            !ev.activo
                              ? 'bg-secondary'
                              : vencido
                                ? 'bg-warning text-dark'
                                : 'bg-success'
                          }`}
                        >
                          {!ev.activo
                            ? 'Pausado'
                            : vencido
                              ? 'Vencido'
                              : 'Vigente'}
                        </span>
                        <span className="badge bg-danger-subtle text-danger">
                          {ev.categoria}
                        </span>
                        <small className="text-muted">
                          {ev.fechaInicio || 'Hoy'} →{' '}
                          {ev.fechaFin || 'Sin límite'}
                        </small>
                      </div>
                      <div className="fw-bold small">{ev.titulo}</div>
                      <div
                        className="text-muted"
                        style={{ fontSize: '0.78rem' }}
                      >
                        {ev.descripcion}
                      </div>
                    </div>
                    <div className="btn-group btn-group-sm">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        title="Editar comunicado"
                        onClick={() => {
                          setForm(ev);
                          setEditId(ev.id);
                        }}
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        title="Eliminar comunicado"
                        onClick={() => handleEliminar(ev)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
