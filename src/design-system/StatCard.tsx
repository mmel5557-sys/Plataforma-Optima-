import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Indicador-chave (KPI). Um número grande, um rótulo e um contexto curto. */
export function StatCard({
  label,
  value,
  context,
  icon,
  emphasis = false,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  context?: ReactNode;
  icon?: ReactNode;
  /** Destaque em vinho: o número principal do resultado. */
  emphasis?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-card p-5 ring-1 ring-inset',
        emphasis ? 'bg-vinho-50 ring-vinho-200' : 'bg-white ring-grafite-200 shadow-card',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-sm font-medium text-grafite-600 [&_svg]:size-4">
        {icon && <span className={emphasis ? 'text-vinho-600' : 'text-roxo-600'}>{icon}</span>}
        {label}
      </div>
      <div
        className={cn(
          'tabular mt-2 text-2xl font-extrabold tracking-tight sm:text-[1.75rem]',
          emphasis ? 'text-vinho-700' : 'text-grafite-900',
        )}
      >
        {value}
      </div>
      {context && <p className="mt-1 text-xs text-grafite-500">{context}</p>}
    </div>
  );
}
