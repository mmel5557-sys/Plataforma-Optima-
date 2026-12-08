import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'roxo' | 'vinho' | 'neutro' | 'sucesso' | 'atencao' | 'erro';

const tones: Record<BadgeTone, string> = {
  roxo: 'bg-roxo-50 text-roxo-800 ring-roxo-200',
  vinho: 'bg-vinho-50 text-vinho-700 ring-vinho-200',
  neutro: 'bg-grafite-100 text-grafite-700 ring-grafite-200',
  sucesso: 'bg-sucesso-50 text-sucesso-600 ring-sucesso-600/20',
  atencao: 'bg-atencao-50 text-atencao-600 ring-atencao-600/20',
  erro: 'bg-erro-50 text-erro-600 ring-erro-600/20',
};

export function Badge({
  tone = 'neutro',
  icon,
  children,
  className,
}: {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset [&_svg]:size-3.5',
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
