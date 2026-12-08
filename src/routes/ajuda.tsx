import { createFileRoute } from '@tanstack/react-router';
import { MessageCircleQuestion } from 'lucide-react';
import { Page } from '@/app/Page';
import { Callout, EmptyState, PageHeader } from '@/design-system';

export const Route = createFileRoute('/ajuda')({ component: Help });

function Help() {
  return (
    <Page narrow className="space-y-8">
      <PageHeader eyebrow="Tire suas dúvidas" title="Assistente OPTIMA" description="Ajuda para usar a plataforma, entender seus resultados e conceitos de gestão." />
      <EmptyState icon={<MessageCircleQuestion />} title="Assistente em construção" inProgress>
        O assistente vai responder dúvidas sobre o preenchimento (“o que é custo variável?”), sobre gestão (“como
        calcular o preço de venda?”) e sobre o seu resultado (“por que não devo produzir cookies?”).
      </EmptyState>
      <Callout tone="info" title="Como o assistente funciona">
        Ele é gratuito e funciona no próprio navegador, com uma base de respostas preparada para a OPTIMA e com os
        números do seu resultado. Ele <strong>não</strong> usa inteligência artificial generativa. Uma versão com IA
        está prevista como serviço futuro.
      </Callout>
    </Page>
  );
}
