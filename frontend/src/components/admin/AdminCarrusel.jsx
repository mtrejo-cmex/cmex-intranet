import { useCallback, useEffect, useMemo, useState } from 'react';
import '../../App.css';
import { createApiClient } from '../../services/apiClient';
import AdminHeader from './AdminHeader';
import AdminLogin from './AdminLogin';
import ComunicadosManager from './ComunicadosManager';
import UsuariosManager from './UsuariosManager';

export default function AdminCarrusel() {
  const [authToken, setAuthToken] = useState(
    () => sessionStorage.getItem('canon_admin_auth') || ''
  );
  const [perfil, setPerfil] = useState(null);
  const [tabActiva, setTabActiva] = useState('anuncios');
  const [eventos, setEventos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [mensaje, setMensaje] = useState(null);

  const api = useMemo(() => createApiClient(authToken), [authToken]);

  const cargarEventos = useCallback(async () => {
    try {
      const data = await api.getEventos();
      if (Array.isArray(data)) setEventos(data);
    } catch {
      // Silenciar error transitorio
    }
  }, [api]);

  const cargarUsuarios = useCallback(async () => {
    try {
      const data = await api.getUsuarios();
      if (Array.isArray(data)) setUsuarios(data);
    } catch {
      // Ignorar si no tiene rol admin
    }
  }, [api]);

  useEffect(() => {
    if (!authToken) return;

    api
      .verifyAuth()
      .then((userData) => {
        setPerfil(userData);
        cargarEventos();
        if (userData.rol === 'admin') cargarUsuarios();
      })
      .catch(() => {
        sessionStorage.removeItem('canon_admin_auth');
        setAuthToken('');
        setPerfil(null);
      });
  }, [authToken, api, cargarEventos, cargarUsuarios]);

  const handleLoginSuccess = (token, userData) => {
    sessionStorage.setItem('canon_admin_auth', token);
    setAuthToken(token);
    setPerfil(userData);
    setMensaje(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('canon_admin_auth');
    setAuthToken('');
    setPerfil(null);
    setTabActiva('anuncios');
    setMensaje(null);
  };

  if (!authToken) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-vh-100 bg-light pb-5">
      <AdminHeader perfil={perfil} onLogout={handleLogout} />

      <main className="container">
        {perfil?.rol === 'admin' && (
          <ul className="nav nav-pills mb-4 gap-2">
            <li className="nav-item">
              <button
                type="button"
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                  tabActiva === 'anuncios'
                    ? 'btn-danger'
                    : 'btn-white border bg-white text-dark'
                }`}
                onClick={() => {
                  setTabActiva('anuncios');
                  setMensaje(null);
                }}
              >
                <i className="bi bi-megaphone-fill me-1" /> Comunicados del
                Carrusel
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                  tabActiva === 'usuarios'
                    ? 'btn-danger'
                    : 'btn-white border bg-white text-dark'
                }`}
                onClick={() => {
                  setTabActiva('usuarios');
                  setMensaje(null);
                }}
              >
                <i className="bi bi-people-fill me-1" /> Usuarios con Permisos (
                {usuarios.length})
              </button>
            </li>
          </ul>
        )}

        {mensaje && (
          <div
            className={`alert alert-${mensaje.tipo} alert-dismissible fade show small`}
          >
            {mensaje.texto}
            <button
              type="button"
              className="btn-close"
              onClick={() => setMensaje(null)}
            />
          </div>
        )}

        {tabActiva === 'anuncios' ? (
          <ComunicadosManager
            api={api}
            eventos={eventos}
            onRecargar={cargarEventos}
            onNotificar={setMensaje}
          />
        ) : (
          <UsuariosManager
            api={api}
            usuarios={usuarios}
            onRecargar={cargarUsuarios}
            onNotificar={setMensaje}
          />
        )}
      </main>
    </div>
  );
}
