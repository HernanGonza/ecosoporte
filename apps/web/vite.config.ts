import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { NOMBRE_SISTEMA } from '../../packages/shared/src/marca.ts';

const api = `http://127.0.0.1:${process.env.API_PORT ?? 3000}`;
const proxy = {
  '/api': api,
  '/auth': api,
  '/sso': api,
  '/dev': api,
  '/socket.io': { target: api, ws: true },
};

/** Nombre del sistema desde la constante compartida. */
function marca(): Plugin {
  return {
    name: 'eco-marca',
    transformIndexHtml: (html) => html.replaceAll('%NOMBRE_SISTEMA%', NOMBRE_SISTEMA),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), marca()],
  server: { port: Number(process.env.WEB_PORT ?? 5173), strictPort: true, proxy },
  preview: { port: Number(process.env.WEB_PORT ?? 4173), strictPort: true, proxy },
});
