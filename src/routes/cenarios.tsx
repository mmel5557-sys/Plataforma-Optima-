import { createFileRoute } from '@tanstack/react-router';
import { SlidersHorizontal } from 'lucide-react';
import { Page } from '@/app/Page';
import { EmptyState, PageHeader } from '@/design-system';

export const Route = createFileRoute('/cenarios')({ component: Scenarios });

function Scenarios() {
  return (
    <Page className="space-y-8">
      <PageHeader eyebrow="Simular cenários" title="E se…?" description="Teste mudanças no seu negócio antes de decidir, sem refazer o cadastro." />
      <EmptyState icon={<SlidersHorizontal />} title="Simulações ainda não disponíveis" inProgress>
        Você poderá testar situações como “e se eu tiver R$ 100 a mais para ingredientes?”, “e se eu aumentar o preço
        do bolo?” ou “e se eu tiver duas horas extras?”. A OPTIMA recalcula e mostra, lado a lado, o que melhora e o
        que piora em relação ao plano original.
      </EmptyState>
    </Page>
  );
}
