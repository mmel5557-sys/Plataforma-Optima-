import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Barras horizontais feitas em HTML/CSS (leves e acessíveis).
 * Uma série por gráfico → sem legenda; cada barra tem rótulo direto com o
 * valor e uma dica ao passar o mouse ou focar com o teclado.
 */
export function BarRow({
  label,
  value,
  max,
  valueLabel,
  tooltip,
  sub,
  color = 'var(--color-serie-1)',
}: {
  label: ReactNode;
  value: number;
  max: number;
  valueLabel: ReactNode;
  tooltip: ReactNode;
  sub?: ReactNode;
  color?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <li className="group relative rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-roxo-500" tabIndex={0}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 truncate font-medium text-grafite-800">{label}</span>
        <span className="tabular shrink-0 font-semibold text-grafite-900">{valueLabel}</span>
      </div>
      <div className="mt-1.5 h-4 rounded-[4px] bg-grafite-100">
        <div
          className="h-full rounded-r-[4px] transition-[width] duration-500 group-hover:brightness-110"
          style={{ width: `${pct}%`, background: color, minWidth: value > 0 ? 3 : 0 }}
        />
      </div>
      {sub && <div className="mt-1 text-xs text-grafite-500">{sub}</div>}
      <Tooltip>{tooltip}</Tooltip>
    </li>
  );
}

/** Medidor "usado de disponível", com marcação de limite atingido. */
export function MeterRow({
  label,
  pct,
  usedLabel,
  status,
  tooltip,
  sub,
}: {
  label: ReactNode;
  pct: number;
  usedLabel: ReactNode;
  status: ReactNode;
  tooltip: ReactNode;
  sub?: ReactNode;
}) {
  const full = pct >= 99.999;
  return (
    <li className="group relative rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-roxo-500" tabIndex={0}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
        <span className="font-medium text-grafite-800">{label}</span>
        <span className="tabular text-grafite-600">{usedLabel}</span>
      </div>
      <div className="mt-1.5 flex h-4 gap-[2px] overflow-hidden rounded-[4px]">
        <div
          className={cn('h-full rounded-l-[4px]', full && 'rounded-r-[4px]')}
          style={{ width: `${pct}%`, background: full ? 'var(--color-serie-2)' : 'var(--color-serie-1)', minWidth: pct > 0 ? 3 : 0 }}
        />
        {!full && <div className="h-full flex-1 rounded-r-[4px] bg-grafite-100" />}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-grafite-600">
        {status}
        {sub}
      </div>
      <Tooltip>{tooltip}</Tooltip>
    </li>
  );
}

function Tooltip({ children }: { children: ReactNode }) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute right-0 bottom-full z-10 mb-2 hidden max-w-xs rounded-lg bg-grafite-900 px-3 py-2 text-xs leading-relaxed text-white shadow-elevado group-hover:block group-focus-visible:block"
    >
      {children}
    </div>
  );
}
