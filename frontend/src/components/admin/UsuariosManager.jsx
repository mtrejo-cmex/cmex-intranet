import { useState } from 'react';

const ESTADO_INICIAL_USUARIO = {
  username: '',
  nombre_completo: '',
  rol: 'editor',
};

export default function UsuariosManager({
  api,
  usuarios,
  onRecargar,
  onNotificar,
}) {
  const [nuevoUsuario, setNuevoUsuario] = useState(ESTADO_INICIAL_USUARIO);

  const handleCrear = async (e) => {
    e.preventDefault();
    onNotificar(null);
    try {
      await api.createUsuario(nuevoUsuario);
      setNuevoUsuario(ESTADO_INICIAL_USUARIO);
      await onRecargar();
      onNotificar({
        tipo: 'success',
        texto: 'Usuario de Active Directory autorizado correctamente.',
      });
    } catch (err) {
      onNotificar({ tipo: 'danger', texto: err.message });
    }
  };

  const handleToggle = async (userId) => {
    try {
      await api.toggleUsuario(userId);
      await onRecargar();
    } catch (err) {
      onNotificar({ tipo: 'danger', texto: err.message });
    }
  };

  const handleEliminar = async (userId) => {
    if (
      !window.confirm('¿Eliminar permanentemente los permisos de este usuario?')
    )
      return;
    try {
      await api.deleteUsuario(userId);
      await onRecargar();
    } catch (err) {
      onNotificar({ tipo: 'danger', texto: err.message });
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <h2 className="h6 fw-bold text-uppercase text-muted mb-3">
            Autorizar Usuario de Active Directory
          </h2>
          <form onSubmit={handleCrear}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Nombre completo *
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Ej. Ana García (RH)"
                value={nuevoUsuario.nombre_completo}
                onChange={(e) =>
                  setNuevoUsuario({
                    ...nuevoUsuario,
                    nombre_completo: e.target.value,
                  })
                }
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">
                Usuario (ID) *
              </label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="ej. agarcia"
                value={nuevoUsuario.username}
                onChange={(e) =>
                  setNuevoUsuario({ ...nuevoUsuario, username: e.target.value })
                }
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-semibold">
                Nivel de permisos
              </label>
              <select
                className="form-select form-select-sm"
                value={nuevoUsuario.rol}
                onChange={(e) =>
                  setNuevoUsuario({ ...nuevoUsuario, rol: e.target.value })
                }
              >
                <option value="editor">
                  Publicador (Crear, editar y eliminar comunicados)
                </option>
                <option value="admin">
                  Administrador (Comunicados + gestionar usuarios)
                </option>
              </select>
            </div>
            <button
              type="submit"
              className="btn btn-danger btn-sm rounded-pill px-4 fw-semibold"
            >
              <i className="bi bi-person-plus-fill me-1" /> Autorizar Usuario
            </button>
          </form>
        </div>
      </div>

      <div className="col-lg-7">
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <h2 className="h6 fw-bold text-uppercase text-muted mb-3">
            Usuarios Autorizados
          </h2>

          {usuarios.length === 0 ? (
            <p className="text-muted small mb-0">
              Aún no hay usuarios de Active Directory registrados.
            </p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="table-light small">
                  <tr>
                    <th>Colaborador</th>
                    <th>Usuario AD</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {usuarios.map((u) => (
                    <tr key={u.id}>
                      <td className="fw-semibold">{u.nombre_completo}</td>
                      <td>
                        <code>{u.username}</code>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            u.rol === 'admin'
                              ? 'bg-dark'
                              : 'bg-danger-subtle text-danger'
                          }`}
                        >
                          {u.rol === 'admin' ? 'Administrador' : 'Publicador'}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${u.activo ? 'bg-success' : 'bg-secondary'}`}
                        >
                          {u.activo ? 'Activo' : 'Suspendido'}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            title={
                              u.activo ? 'Suspender acceso' : 'Reactivar acceso'
                            }
                            onClick={() => handleToggle(u.id)}
                          >
                            <i
                              className={`bi ${u.activo ? 'bi-pause-circle' : 'bi-play-circle'}`}
                            />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            title="Eliminar usuario"
                            onClick={() => handleEliminar(u.id)}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
