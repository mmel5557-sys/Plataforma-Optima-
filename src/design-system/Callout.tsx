import { AlertTriangle, CircleAlert, Info, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'info' | 'dica' | 'atencao' | 'erro';

const styles: Record<Tone, { box: string; icon: ReactNode }> = {
  info: { box: 'bg-info-50 text-grafite-800 ring-info-600/15 [&>svg]:text-info-600', icon: <Info /> },
  dica: { box: 'bg-roxo-50 text-grafite-800 ring-roxo-200 [&>svg]:text-roxo-600', icon: <Lightbulb /> },
  atencao: {
    box: 'bg-atencao-50 text-grafite-800 ring-atencao-600/20 [&>svg]:text-atencao-600',
    icon: <AlertTriangle />,
  },
  erro: { box: 'bg-erro-50 text-grafite-800 ring-erro-600/20 [&>svg]:text-erro-600', icon: <CircleAlert /> },
};

/** Caixa de mensagem. Sempre com ícone + texto (a cor nunca é a única pista). */
export function Callout({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const s = styles[tone];
  return (
    <div
      role={tone === 'erro' ? 'alert' : undefined}
      className={cn('flex gap-3 rounded-xl p-4 text-sm ring-1 ring-inset [&>svg]:mt-0.5 [&>svg]:size-[18px] [&>svg]:shrink-0', s.box, className)}
    >
      {s.icon}
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold text-grafite-900">{title}</p>}
        {children && <div className="leading-relaxed text-grafite-700">{children}</div>}
      </div>
    </div>
  );
}
