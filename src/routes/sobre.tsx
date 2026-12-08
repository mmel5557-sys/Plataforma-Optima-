import { createFileRoute } from '@tanstack/react-router';
import { Page } from '@/app/Page';
import { ButtonLink, Callout, Card, PageHeader } from '@/design-system';

export const Route = createFileRoute('/sobre')({ component: About });

function About() {
  return (
    <Page narrow className="space-y-8">
      <PageHeader
        eyebrow="Sobre"
        title="O que é a OPTIMA"
        description="Uma plataforma gratuita de apoio à tomada de decisão para microempreendedores individuais (MEIs) do setor alimentício."
      />

      <Card className="space-y-4 p-6 leading-relaxed text-grafite-700">
        <h2 className="text-lg font-bold">Por que ela existe</h2>
        <p>
          Quem produz bolos, doces, pães e salgados decide todos os dias o que e quanto produzir, com ingredientes,
          tempo e dinheiro limitados. Essas decisões costumam ser feitas “no olho”. A OPTIMA traz para o pequeno
          negócio um método usado por grandes empresas: a Pesquisa Operacional.
        </p>
        <h2 className="pt-2 text-lg font-bold">Como ela calcula</h2>
        <p>
          Com as informações que você cadastra, a OPTIMA monta automaticamente um modelo de{' '}
          <strong>Programação Linear</strong>. O modelo tem a quantidade de cada produto (variáveis de decisão), o
          lucro ou custo total (função objetivo) e os seus limites (restrições). Esse modelo é resolvido pelo{' '}
          <strong>Método Simplex</strong>, executado no seu próprio navegador.
        </p>
        <p>
          O Simplex trabalha com quantidades fracionadas (por exemplo, 12,5 bolos). Como na prática muitos produtos
          são feitos por unidade, a OPTIMA também apresentará uma alternativa em unidades inteiras, calculada por{' '}
          <strong>Programação Linear Inteira</strong> (método Branch and Bound). Arredondar o resultado do Simplex
          pode estourar um recurso ou deixar dinheiro na mesa.
        </p>
      </Card>

      <Callout tone="info" title="Limitações importantes">
        Os resultados dependem da qualidade dos dados informados. O modelo supõe que custos e consumo de
        ingredientes crescem na mesma proporção da produção, e que os valores informados são conhecidos. Use a
        recomendação como apoio à decisão, junto com o seu conhecimento do negócio.
      </Callout>

      <p className="text-sm text-grafite-500">OPTIMA é um Projeto Final de Curso de Administração.</p>
      <ButtonLink to="/planejar">Começar meu planejamento</ButtonLink>
    </Page>
  );
}
