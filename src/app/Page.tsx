import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Contêiner padrão de página: largura máxima e respiro lateral. */
export function Page({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return (
    <div className={cn('mx-auto w-full px-4 py-8 sm:px-6 sm:py-12', narrow ? 'max-w-3xl' : 'max-w-6xl', className)}>
      {children}
    </div>
  );
}
