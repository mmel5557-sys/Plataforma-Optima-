import { cn } from '@/lib/cn';

/**
 * Símbolo da OPTIMA: um polígono (a "região viável" de um problema de
 * Programação Linear — todas as produções possíveis com os recursos que
 * você tem) com um ponto destacado num vértice: a solução ótima.
 * Roxo representa o método; vinho, o resultado.
 */
export function LogoMark({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={cn('shrink-0', className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-roxo-700" />
      <path
        d="M8 23.5V13l7.2-5.5 9.3 3.2.9 9.9-9.4 3.9z"
        className="fill-roxo-400 stroke-white"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="24.5" cy="10.7" r="3.6" className="fill-vinho-300 stroke-roxo-700" strokeWidth="1.8" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      {!compact && (
        <span className="text-[1.15rem] font-extrabold tracking-[0.12em] text-roxo-900">
          OPTIM<span className="text-vinho-600">A</span>
        </span>
      )}
    </span>
  );
}
