import { Compass } from 'lucide-react';
import { ButtonLink, EmptyState } from '@/design-system';

export function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <EmptyState icon={<Compass />} title="Página não encontrada" actions={<ButtonLink to="/">Voltar ao início</ButtonLink>}>
        O endereço pode estar incorreto ou a página pode ter mudado de lugar.
      </EmptyState>
    </div>
  );
}
