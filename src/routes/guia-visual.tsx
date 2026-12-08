import { createFileRoute } from '@tanstack/react-router';
import { Boxes, Calculator, Clock, Package, TrendingUp, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { Page } from '@/app/Page';
import {
  Badge,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  GuidedField,
  Logo,
  LogoMark,
  PageHeader,
  StatCard,
  StepProgress,
  Table,
  Td,
  Th,
} from '@/design-system';
import { WIZARD_STEPS } from '@/content/wizard';

export const Route = createFileRoute('/guia-visual')({ component: StyleGuide });

const RAMPS = {
  Roxo: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'].map((s) => `roxo-${s}`),
  Vinho: ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'].map((s) => `vinho-${s}`),
  Grafite: ['0', '50', '100', '200', '300', '400', '500', '600', '700', '900'].map((s) => `grafite-${s}`),
};

const SERIES = [
  { token: 'serie-1', name: 'Roxo' },
  { token: 'serie-2', name: 'Vinho' },
  { token: 'serie-3', name: 'Verde-água' },
  { token: 'serie-4', name: 'Âmbar' },
];

function StyleGuide() {
  return (
    <Page className="space-y-12">
      <PageHeader
        eyebrow="Identidade visual"
        title="Guia visual da OPTIMA"
        description="Cores, tipografia e componentes que dão consistência à plataforma. Esta página serve de referência para o desenvolvimento e para o relatório do PFC."
      />

      <Section title="Marca" text="O símbolo é uma região de possibilidades (todas as produções que cabem nos seus recursos) com o ponto ótimo destacado num vértice, exatamente onde o Método Simplex encontra a melhor solução.">
        <Card className="flex flex-wrap items-center gap-10 p-8">
          <Logo />
          <LogoMark size={64} />
          <span className="rounded-xl bg-roxo-900 p-3">
            <LogoMark size={40} />
          </span>
        </Card>
      </Section>

      <Section
        title="Cores"
        text="Roxo e vinho dividem o protagonismo: roxo conduz as ações e a navegação; vinho destaca resultados e valores. O fundo é claro e neutro para facilitar a leitura."
      >
        <div className="space-y-5">
          {Object.entries(RAMPS).map(([name, tokens]) => (
            <div key={name}>
              <p className="mb-2 text-sm font-semibold">{name}</p>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                {tokens.map((t) => (
                  <div key={t}>
                    <div className="h-12 rounded-lg ring-1 ring-black/5 ring-inset" style={{ background: `var(--color-${t})` }} />
                    <p className="mt-1 text-[11px] text-grafite-500">{t.split('-')[1]}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Cores para gráficos"
        text="Paleta validada para daltonismo (protanopia, deuteranopia e tritanopia) e contraste. No máximo 4 séries juntas, sempre com legenda ou rótulo, porque a cor nunca é a única pista. Cores de estado (sucesso, atenção, erro) não são usadas como séries."
      >
        <div className="flex flex-wrap gap-4">
          {SERIES.map((s, i) => (
            <div key={s.token} className="flex items-center gap-2.5 text-sm">
              <span className="size-6 rounded-md" style={{ background: `var(--color-${s.token})` }} />
              <span className="font-medium">
                {i + 1}. {s.name}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografia" text="Plus Jakarta Sans: moderna, geométrica e muito legível em telas pequenas. Os números usam algarismos de largura fixa para alinhar em tabelas.">
        <Card className="space-y-3 p-6">
          <p className="text-4xl font-extrabold tracking-tight">Título de página</p>
          <p className="text-2xl font-bold">Título de seção</p>
          <p className="text-lg font-semibold">Título de card</p>
          <p className="leading-relaxed text-grafite-700">Texto corrido para explicações, com boa altura de linha para leitura confortável.</p>
          <p className="text-sm text-grafite-500">Texto de apoio e legendas.</p>
          <p className="tabular text-3xl font-extrabold text-vinho-700">R$ 1.234,56</p>
        </Card>
      </Section>

      <Section title="Botões" text="Roxo para a ação principal da tela. Vinho para a ação que leva ao resultado. Secundário e discreto para o restante.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Continuar</Button>
          <Button variant="destaque">
            <Calculator />
            Calcular minha produção
          </Button>
          <Button variant="secundario">Editar produto</Button>
          <Button variant="fantasma">Voltar</Button>
          <Button disabled>Desativado</Button>
          <Button size="sm">Pequeno</Button>
        </div>
      </Section>

      <Section title="Campo guiado" text="Cada informação é pedida com uma pergunta simples, explicação, ajuda expansível, exemplo, unidade visível e validação.">
        <Card className="grid gap-8 p-6 md:grid-cols-2">
          <GuidedField
            question="Quanto você gasta para produzir uma unidade?"
            explanation="Some ingredientes, embalagem e outros gastos que aumentam conforme você produz mais."
            howToFind="Se 1 kg de chocolate custa R$ 50 e um bolo usa 40 g, o chocolate custa R$ 2,00 por bolo."
            example="R$ 4,50 por unidade"
            prefix="R$"
            unit="por unidade"
            defaultValue="4,50"
          />
          <GuidedField
            question="Quanto você tem de chocolate para a semana?"
            explanation="Considere o estoque e o que vai comprar para o período."
            unit="kg"
            defaultValue="-2"
            error="A quantidade não pode ser negativa."
          />
        </Card>
      </Section>

      <Section title="Progresso do preenchimento" text="No computador, todos os passos aparecem. No celular, apenas o passo atual e uma barra de progresso.">
        <Card className="p-6">
          <StepProgress steps={WIZARD_STEPS} current={2} />
        </Card>
      </Section>

      <Section title="Indicadores" text="Números-chave do resultado. O principal (lucro ou custo mínimo) aparece em destaque vinho.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard emphasis icon={<TrendingUp />} label="Lucro estimado" value="R$ 522,00" context="por semana" />
          <StatCard icon={<Wallet />} label="Receita" value="R$ 880,00" context="por semana" />
          <StatCard icon={<Package />} label="Custos variáveis" value="R$ 358,00" />
          <StatCard icon={<Clock />} label="Horas usadas" value="13 de 20 h" />
        </div>
        <p className="mt-2 text-xs text-grafite-500">Valores ilustrativos.</p>
      </Section>

      <Section title="Cards, selos e mensagens">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader icon={<Boxes />} title="Chocolate em barra" description="Ingrediente · 3 kg por semana" action={<Badge tone="vinho">Limita a produção</Badge>} />
            <CardBody className="flex flex-wrap gap-2">
              <Badge tone="roxo">Roxo</Badge>
              <Badge tone="vinho">Vinho</Badge>
              <Badge>Neutro</Badge>
              <Badge tone="sucesso">Sucesso</Badge>
              <Badge tone="atencao">Atenção</Badge>
              <Badge tone="erro">Erro</Badge>
            </CardBody>
          </Card>
          <div className="space-y-3">
            <Callout tone="dica" title="Dica">Comece pelos ingredientes que costumam acabar primeiro.</Callout>
            <Callout tone="atencao" title="Confira este dado">O bolo usa 300 g de chocolate, mas você só tem 200 g.</Callout>
            <Callout tone="erro" title="Não foi possível calcular">As encomendas exigem mais horas do que você tem disponíveis.</Callout>
          </div>
        </div>
      </Section>

      <Section title="Tabela">
        <Table>
          <thead>
            <tr>
              <Th>Recurso</Th>
              <Th numeric>Disponível</Th>
              <Th numeric>Usado</Th>
              <Th numeric>Sobra</Th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Td>Chocolate</Td>
              <Td numeric>3 kg</Td>
              <Td numeric>3 kg</Td>
              <Td numeric>0 kg</Td>
            </tr>
            <tr>
              <Td>Horas de trabalho</Td>
              <Td numeric>20 h</Td>
              <Td numeric>13 h</Td>
              <Td numeric>7 h</Td>
            </tr>
          </tbody>
        </Table>
      </Section>
    </Page>
  );
}

function Section({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="max-w-2xl">
        <h2 className="text-xl font-bold">{title}</h2>
        {text && <p className="mt-1 text-sm leading-relaxed text-grafite-600">{text}</p>}
      </div>
      {children}
    </section>
  );
}
