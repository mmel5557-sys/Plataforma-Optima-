import type { ReactNode } from 'react';
import { useOptima } from './store';

/**
 * Mostra o conteúdo só depois que os dados salvos foram carregados.
 * Antes disso (e na página pré-renderizada), exibe um esqueleto discreto.
 */
export function HydrationGate({ children }: { children: ReactNode }) {
  const hydrated = useOptima((s) => s.hydrated);
  if (!hydrated) {
    return (
      <div aria-busy="true" aria-label="Carregando seus dados" className="space-y-4">
        <div className="h-28 animate-pulse rounded-card bg-grafite-100" />
        <div className="h-44 animate-pulse rounded-card bg-grafite-100" />
      </div>
    );
  }
  return <>{children}</>;
}
