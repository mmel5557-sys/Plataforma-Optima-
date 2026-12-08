import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Caminho base do site.
 * - No GitHub Pages o site fica em https://USUARIO.github.io/Plataforma-Optima-/ → BASE_PATH=/Plataforma-Optima-/
 * - Localmente (npm run dev) fica na raiz: http://localhost:3000/
 */
const base = process.env.BASE_PATH ?? '/';
const basepath = base === '/' ? '/' : base.replace(/\/$/, '');

export default defineConfig({
  base,
  server: { port: 3000 },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [
    tailwindcss(),
    // TanStack Start em "modo SPA" + pré-renderização: gera arquivos HTML
    // estáticos para cada página. Não há servidor: tudo roda no navegador,
    // o que permite hospedar gratuitamente no GitHub Pages.
    tanstackStart({
      router: { basepath },
      spa: { enabled: true },
      prerender: { enabled: true, crawlLinks: true },
    }),
    react(),
  ],
});
