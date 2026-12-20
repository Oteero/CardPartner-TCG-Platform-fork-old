import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

const TOMCAT_TARGET = 'http://localhost:8080/CardPartner';

const proxyEntry = {
  target: TOMCAT_TARGET,
  changeOrigin: true,
  cookiePathRewrite: {
    '/CardPartner': '/',
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': proxyEntry,
      '/CardPartner': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        cookiePathRewrite: {
          '/CardPartner': '/',
        },
      },
      '/AvatarServlet': proxyEntry,
      '/img': proxyEntry,
      '/LoginServlet': proxyEntry,
      '/RegistroServlet': proxyEntry,
      '/LogoutServlet': proxyEntry,
      '/DeckBuilderServlet': proxyEntry,
      '/GuardarMazoServlet': proxyEntry,
      '/WishlistServlet': proxyEntry,
      '/ValoracionServlet': proxyEntry,
      '/ComentarioServlet': proxyEntry,
    },
  },
});
