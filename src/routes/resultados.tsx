import { createFileRoute } from '@tanstack/react-router';
import { ChartColumnBig } from 'lucide-react';
import { Page } from '@/app/Page';
import { ButtonLink, EmptyState, PageHeader } from '@/design-system';

export const Route = createFileRoute('/resultados')({ component: Results });

function Results() {
  return (
    <Page className="space-y-8">
      <PageHeader eyebrow="Resultados" title="Sua recomendação de produção" description="Aqui aparecerá o plano calculado a partir dos seus dados." />
      <EmptyState
        icon={<ChartColumnBig />}
        title="Nenhum cálculo feito ainda"
        inProgress
        actions={<ButtonLink to="/planejar">Ir para o planejamento</ButtonLink>}
      >
        Depois de preencher seus dados, você verá aqui: quanto produzir de cada item, receita, custos e lucro
        estimados, os recursos usados e os que sobraram, o que está limitando sua produção e uma explicação em
        linguagem simples. Também verá o resultado do Método Simplex ao lado de uma alternativa em unidades inteiras.
      </EmptyState>
    </Page>
  );
}
