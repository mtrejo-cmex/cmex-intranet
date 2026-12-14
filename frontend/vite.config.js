import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/portal-canon/', // <-- Agrega esta línea con el nombre de sitio deseado
});
