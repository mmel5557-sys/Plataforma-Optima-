import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';

/** O caminho base vem do Vite (ex.: "/Plataforma-Optima-/" no GitHub Pages). */
const basepath = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export function getRouter() {
  return createRouter({
    routeTree,
    basepath,
    scrollRestoration: true,
    defaultPreload: 'intent',
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
