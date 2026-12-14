import { Link } from 'react-router-dom';
import logo from '../../assets/logo_01.png';

export default function AdminHeader({ perfil, onLogout }) {
  return (
    <header className="canon-header py-2 px-3 mb-4">
      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-3">
          <img src={logo} alt="Canon" className="logo-canon" />
          <div className="header-divider d-none d-sm-block" />
          <div>
            <h1 className="h6 fw-bold mb-0">Gestor de Noticias y Eventos</h1>
            <small className="opacity-75" style={{ fontSize: '0.75rem' }}>
              {perfil
                ? `${perfil.nombre} (${perfil.rol === 'admin' ? 'Administrador' : 'Publicador'}) — ${perfil.metodo}`
                : 'Panel de Administración — Canon Mexicana'}
            </small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link
            to="/"
            className="btn btn-outline-light btn-sm rounded-pill px-3"
          >
            <i className="bi bi-eye me-1" /> Ver Portal
          </Link>
          <button
            type="button"
            className="btn btn-outline-light btn-sm rounded-pill px-3"
            onClick={onLogout}
            title="Cerrar sesión"
          >
            <i className="bi bi-box-arrow-right" />
          </button>
        </div>
      </div>
    </header>
  );
}
