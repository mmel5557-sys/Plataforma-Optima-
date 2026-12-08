import { Construction } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from './Badge';

/**
 * Estado vazio / em construção. Usado para deixar CLARO o que ainda não foi
 * implementado — nenhuma tela finge funcionar sem funcionar.
 */
export function EmptyState({
  icon,
  title,
  children,
  inProgress = false,
  actions,
}: {
  icon: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  inProgress?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-grafite-300 bg-white/60 px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-roxo-50 text-roxo-600 [&_svg]:size-7">{icon}</span>
      {inProgress && (
        <Badge tone="atencao" icon={<Construction />} className="mt-4">
          Em desenvolvimento
        </Badge>
      )}
      <h2 className="mt-3 text-lg font-bold">{title}</h2>
      {children && <div className="mt-2 max-w-md text-sm leading-relaxed text-grafite-600">{children}</div>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}
