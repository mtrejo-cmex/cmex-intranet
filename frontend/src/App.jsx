import { useEffect, useMemo, useState } from 'react';
import { CATEGORIAS, SISTEMAS } from './data/sistemas';
import logoCanon from './assets/logo_01.png';
import './App.css';

const normalizarTexto = (txt) =>
  txt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function App() {
  const [eventos, setEventos] = useState([]);
  const [slideActual, setSlideActual] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('todos');
  const [modalModulo, setModalModulo] = useState(null);

  // 1. Cargar eventos vigentes desde FastAPI / PostgreSQL
  useEffect(() => {
    const baseUrl = import.meta.env.BASE_URL;
    fetch(`${baseUrl}eventos.json?v=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!Array.isArray(data)) return;
        const hoy = new Date().toISOString().split('T')[0];
        const vigentes = data.filter((ev) => {
          if (ev.activo === false) return false;
          if (ev.fechaInicio && hoy < ev.fechaInicio) return false;
          if (ev.fechaFin && hoy > ev.fechaFin) return false;
          return true;
        });
        setEventos(vigentes);
      })
      .catch(() => setEventos([]));
  }, []);

  // 2. Autoplay del carrusel cada 6 segundos
  useEffect(() => {
    if (eventos.length <= 1) return;
    const timer = setInterval(() => {
      setSlideActual((prev) => (prev + 1) % eventos.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [eventos.length]);

  // 3. Filtrado combinado (Buscador + Píldora de Categoría)
  const sistemasFiltrados = useMemo(() => {
    const query = normalizarTexto(busqueda.trim());
    return SISTEMAS.filter((sis) => {
      const coincideCat =
        categoriaActiva === 'todos' || sis.categoria === categoriaActiva;
      const coincideTexto =
        !query ||
        normalizarTexto(sis.titulo).includes(query) ||
        normalizarTexto(sis.subtitulo).includes(query);
      return coincideCat && coincideTexto;
    });
  }, [busqueda, categoriaActiva]);

  // Agrupar resultados por sección para conservar el orden del mockup
  const seccionesAgrupadas = useMemo(() => {
    const grupos = {};
    sistemasFiltrados.forEach((sis) => {
      if (!grupos[sis.categoria]) {
        grupos[sis.categoria] = {
          titulo: sis.categoriaLabel,
          items: [],
        };
      }
      grupos[sis.categoria].items.push(sis);
    });
    return Object.values(grupos);
  }, [sistemasFiltrados]);

  const handleCardClick = (e, sis) => {
    if (sis.enConstruccion || !sis.url) {
      e.preventDefault();
      setModalModulo(sis.titulo);
    }
  };

  const resolverImagen = (ruta) => {
    if (!ruta) return '';
    if (ruta.startsWith('http://') || ruta.startsWith('https://')) return ruta;
    return `${import.meta.env.BASE_URL}${ruta.replace(/^\//, '')}`;
  };

  return (
    <div className="portal-wrapper">
      {/* ENCABEZADO CORPORATIVO */}
      <header className="canon-header sticky-top">
        <div className="container py-2 px-3 px-md-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <img src={logoCanon} alt="Canon" className="logo-canon" />
              <div className="header-divider d-none d-sm-block" />
              <div>
                <h1 className="header-title mb-0">Enlaces Canon Mexicana</h1>
                <span className="header-subtitle d-none d-md-block">
                  Portal de Sistemas y Comunicación Interna
                </span>
              </div>
            </div>

            {/* Buscador limpio (sin botón público de Admin) */}
            <div className="d-flex align-items-center flex-grow-1 flex-md-grow-0">
              <div className="header-search-wrapper flex-grow-1">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white border-0 text-muted ps-3">
                    <i className="bi bi-search" />
                  </span>
                  <input
                    type="text"
                    className="form-control border-0 py-2 shadow-none"
                    placeholder="Buscar sistema, herramienta o área..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                  />
                  {busqueda && (
                    <button
                      type="button"
                      className="btn btn-white border-0 text-muted pe-3"
                      onClick={() => setBusqueda('')}
                    >
                      <i className="bi bi-x-lg" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-4">
        {/* CARRUSEL DE NOTICIAS Y EVENTOS (Oculto mientras se busca) */}
        {eventos.length > 0 && !busqueda.trim() && (
          <section className="mb-4">
            <h2 className="section-heading mb-3">
              Noticias y Eventos Relevantes
            </h2>
            <div className="news-carousel position-relative rounded-4 overflow-hidden shadow-sm">
              <div className="news-slide">
                {eventos[slideActual]?.imagen && (
                  <img
                    src={resolverImagen(eventos[slideActual].imagen)}
                    alt={eventos[slideActual].titulo}
                    className="news-bg-img"
                  />
                )}
                <div className="news-content">
                  <span className="news-badge">
                    {eventos[slideActual]?.categoria}
                  </span>
                  <h3 className="news-title">{eventos[slideActual]?.titulo}</h3>
                  <p className="news-description">
                    {eventos[slideActual]?.descripcion}
                  </p>
                  {eventos[slideActual]?.url && (
                    <a
                      href={eventos[slideActual].url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-light btn-sm fw-semibold px-3 py-2 rounded-pill"
                    >
                      {eventos[slideActual].textoBoton || 'Ver detalles'}{' '}
                      <i className="bi bi-arrow-right ms-1" />
                    </a>
                  )}
                </div>
              </div>

              {eventos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="carousel-nav prev"
                    onClick={() =>
                      setSlideActual(
                        (prev) => (prev - 1 + eventos.length) % eventos.length
                      )
                    }
                  >
                    <i className="bi bi-chevron-left" />
                  </button>
                  <button
                    type="button"
                    className="carousel-nav next"
                    onClick={() =>
                      setSlideActual((prev) => (prev + 1) % eventos.length)
                    }
                  >
                    <i className="bi bi-chevron-right" />
                  </button>
                  <div className="carousel-dots">
                    {eventos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`dot ${idx === slideActual ? 'active' : ''}`}
                        onClick={() => setSlideActual(idx)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* PÍLDORAS DE FILTRO POR ÁREA */}
        <section className="d-flex flex-wrap gap-2 mb-4">
          {CATEGORIAS.map((cat) => {
            const isActive = categoriaActiva === cat.id;
            const count =
              cat.id === 'todos'
                ? SISTEMAS.length
                : SISTEMAS.filter((s) => s.categoria === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaActiva(cat.id)}
                className={`filter-pill ${isActive ? 'active' : ''}`}
              >
                <i className={`bi ${cat.icono} me-2`} />
                {cat.nombre} {cat.id === 'todos' && `(${count})`}
              </button>
            );
          })}
        </section>

        {/* LISTADO DE SISTEMAS POR CATEGORÍA */}
        {seccionesAgrupadas.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-search fs-1 d-block mb-2 text-danger" />
            <h5 className="fw-bold text-dark">No se encontraron plataformas</h5>
            <p className="small">
              Intenta buscar con otro término o selecciona otra categoría.
            </p>
          </div>
        ) : (
          seccionesAgrupadas.map((seccion) => (
            <section key={seccion.titulo} className="mb-4">
              <h2 className="category-title">{seccion.titulo}</h2>
              <div className="row g-3">
                {seccion.items.map((sis) => (
                  <div key={sis.id} className="col-xl-3 col-lg-4 col-md-6">
                    <a
                      href={sis.url || '#'}
                      target={sis.url ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      onClick={(e) => handleCardClick(e, sis)}
                      className={`link-card ${sis.enConstruccion ? 'is-upcoming' : ''}`}
                    >
                      <div className="icon-container">
                        <i className={`bi ${sis.icono}`} />
                      </div>
                      <div className="overflow-hidden">
                        <p className="link-title text-truncate">{sis.titulo}</p>
                        <p className="link-subtitle text-truncate">
                          {sis.subtitulo}
                        </p>
                      </div>
                    </a>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      {/* BOTÓN FLOTANTE MESA DE AYUDA TI */}
      <a
        href="http://192.168.3.30/itsupportrequest/login"
        target="_blank"
        rel="noopener noreferrer"
        className="floating-help-btn shadow"
      >
        <i className="bi bi-headset me-2 text-danger" />
        Mesa de Ayuda TI
      </a>

      {/* MODAL MÓDULO EN CONSTRUCCIÓN */}
      {modalModulo && (
        <div
          className="modal-backdrop-custom"
          onClick={() => setModalModulo(null)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-circle mb-3">
              <i className="bi bi-cone-striped fs-1 text-danger" />
            </div>
            <h4 className="fw-bold mb-2">{modalModulo}</h4>
            <p className="text-muted small mb-4">
              Estamos trabajando en la integración de esta plataforma. Pronto
              estará disponible para todos los colaboradores de Canon Mexicana.
            </p>
            <button
              type="button"
              className="btn btn-danger rounded-pill px-4 fw-semibold"
              onClick={() => setModalModulo(null)}
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      <footer>
        © Canon Mexicana - Portal Corporativo. Todos los derechos reservados.
      </footer>
    </div>
  );
}
