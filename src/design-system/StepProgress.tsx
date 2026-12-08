import { Link } from '@tanstack/react-router';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface StepItem {
  path: string;
  short: string;
}

/**
 * Indicador de progresso do preenchimento.
 * Computador/tablet: trilha com todos os passos (clicáveis).
 * Celular: "Passo X de N" + barra, para não espremer 6 itens numa linha.
 */
export function StepProgress({ steps, current }: { steps: StepItem[]; current: number }) {
  const pct = Math.round(((current + 1) / steps.length) * 100);
  return (
    <nav aria-label="Etapas do preenchimento">
      <div className="md:hidden">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold text-grafite-900">
            Passo {current + 1} de {steps.length}: {steps[current].short}
          </span>
          <span className="tabular text-grafite-500">{pct}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-grafite-200" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-roxo-600 transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ol className="hidden items-center md:flex">
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={step.path} className="flex flex-1 items-center last:flex-none">
              <Link
                to={step.path}
                aria-current={active ? 'step' : undefined}
                className="group flex items-center gap-2 rounded-lg py-1 pr-2"
              >
                <span
                  className={cn(
                    'tabular grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors',
                    done && 'bg-roxo-600 text-white',
                    active && 'bg-vinho-600 text-white ring-4 ring-vinho-100',
                    !done && !active && 'bg-white text-grafite-500 ring-1 ring-grafite-300 group-hover:ring-roxo-300',
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                </span>
                <span
                  className={cn(
                    'text-sm font-semibold whitespace-nowrap',
                    active ? 'text-grafite-900' : 'text-grafite-500 group-hover:text-grafite-700',
                  )}
                >
                  {step.short}
                </span>
              </Link>
              {i < steps.length - 1 && (
                <span className={cn('mx-2 h-0.5 flex-1 rounded-full', i < current ? 'bg-roxo-300' : 'bg-grafite-200')} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
