export const createApiClient = (authToken) => {
  const authHeaders = authToken ? { Authorization: `Basic ${authToken}` } : {};
  const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');

  const request = async (url, options = {}) => {
    const fullUrl = url.startsWith('/') ? `${baseUrl}${url}` : url;

    const res = await fetch(fullUrl, {
      ...options,
      headers: {
        ...authHeaders,
        ...options.headers,
      },
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Error HTTP ${res.status}`);
    }

    if (res.status === 204) return null;
    return res.json();
  };

  return {
    verifyAuth: () => request('/api/verify-auth'),

    // Comunicados
    getEventos: () => request(`/eventos.json?v=${Date.now()}`),
    createEvento: (data) =>
      request('/api/eventos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
    updateEvento: (id, data) =>
      request(`/api/eventos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
    deleteEvento: (id) => request(`/api/eventos/${id}`, { method: 'DELETE' }),
    uploadImagen: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      return request('/api/upload-imagen', {
        method: 'POST',
        body: formData,
      });
    },

    // Usuarios AD
    getUsuarios: () => request('/api/usuarios'),
    createUsuario: (data) =>
      request('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
    toggleUsuario: (id) =>
      request(`/api/usuarios/${id}/toggle`, { method: 'PATCH' }),
    deleteUsuario: (id) => request(`/api/usuarios/${id}`, { method: 'DELETE' }),
  };
};
