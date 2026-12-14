import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logo_01.png';
import { createApiClient } from '../../services/apiClient';

export default function AdminLogin({ onLoginSuccess }) {
  const [credenciales, setCredenciales] = useState({ user: '', pass: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    const token = btoa(`${credenciales.user.trim()}:${credenciales.pass}`);
    try {
      const api = createApiClient(token);
      const userData = await api.verifyAuth();
      onLoginSuccess(token, userData);
    } catch (err) {
      setError(
        err.message || 'Usuario o contraseña sin permisos de administración.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
      <div
        className="card border-0 shadow rounded-4 overflow-hidden"
        style={{ maxWidth: 400, width: '100%' }}
      >
        <div className="canon-header text-center py-4 px-3">
          <img src={logo} alt="Canon Mexicana" className="logo-canon mb-2" />
          <div className="small opacity-90 fw-semibold">
            Administración del Portal Corporativo
          </div>
        </div>

        <div className="p-4">
          <div className="text-center mb-3">
            <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-1 mb-2">
              <i className="bi bi-shield-lock-fill me-1" /> Acceso Restringido
            </span>
            <p className="text-muted small mb-0">
              Ingresa con tu usuario de red autorizado o cuenta local de
              respaldo.
            </p>
          </div>

          {error && (
            <div className="alert alert-danger small py-2">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Usuario</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="ej. agarcia"
                value={credenciales.user}
                onChange={(e) =>
                  setCredenciales({ ...credenciales, user: e.target.value })
                }
                required
              />
            </div>
            <div className="mb-4">
              <label className="form-label small fw-semibold">Contraseña</label>
              <input
                type="password"
                className="form-control form-control-sm"
                value={credenciales.pass}
                onChange={(e) =>
                  setCredenciales({ ...credenciales, pass: e.target.value })
                }
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-danger btn-sm w-100 fw-semibold py-2 rounded-pill"
              disabled={cargando}
            >
              {cargando ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
            <div className="text-center mt-3">
              <Link to="/" className="small text-muted text-decoration-none">
                <i className="bi bi-arrow-left me-1" /> Volver al portal
                principal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
