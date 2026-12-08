import { createFileRoute } from '@tanstack/react-router';
import {
  ArrowRight,
  Calculator,
  ChartColumnBig,
  ClipboardList,
  Gauge,
  HardDrive,
  Lightbulb,
  MessageCircleQuestion,
  PackageSearch,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Target,
  Wallet,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge, ButtonLink, Card } from '@/design-system';
import { HERO_PRODUCTS, HERO_RESOURCES, solveHeroExample } from '@/features/landing/heroExample';
import { formatBRL, formatNumber } from '@/lib/format';

export const Route = createFileRoute('/')({ component: Landing });

function Landing() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <WhatYouGet />
      <BehindTheScenes />
      <Privacy />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-grafite-200/70 bg-white">
      {/* Fundo discreto: grade leve, sem gradientes chamativos */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(var(--color-grafite-100)_1px,transparent_1px),linear-gradient(90deg,var(--color-grafite-100)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_70%)]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div className="animate-entrar">
          <Badge tone="vinho" icon={<Store />}>
            Para MEIs de confeitaria, panificação, doces e salgados
          </Badge>
          <h1 className="mt-5 text-[2.1rem] leading-[1.1] font-extrabold sm:text-5xl">
            Descubra o que produzir para <span className="text-roxo-700">lucrar mais</span> com o que você{' '}
            <span className="text-vinho-600">já tem</span>.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-grafite-600">
            A OPTIMA organiza seus produtos, custos e ingredientes e calcula a melhor combinação de produção, com
            explicações em linguagem simples.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/planejar" size="lg">
              Começar meu planejamento
              <ArrowRight />
            </ButtonLink>
            <ButtonLink to="/sobre" size="lg" variant="secundario">
              Como funciona
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-grafite-600">
            <Trust icon={<Wallet />}>Gratuita</Trust>
            <Trust icon={<ShieldCheck />}>Sem cadastro</Trust>
            <Trust icon={<HardDrive />}>Dados ficam no seu aparelho</Trust>
          </ul>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}

function Trust({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:text-roxo-600">
      {icon}
      {children}
    </li>
  );
}

/** Prévia de resultado calculada de verdade pelo Simplex (dados fictícios). */
function HeroPreview() {
  const sol = solveHeroExample();
  if (sol.status !== 'optimal') return null;
  const max = Math.max(...HERO_PRODUCTS.map((p) => p.maxSales));
  const choc = sol.constraints.find((c) => c.id === 'chocolate')!;
  const hours = sol.constraints.find((c) => c.id === 'horas')!;
  const leftOut = HERO_PRODUCTS.filter((_, j) => sol.values[j] === 0).map((p) => p.name);

  return (
    <Card className="animate-entrar p-5 shadow-elevado [animation-delay:120ms] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-grafite-900">Recomendação para a semana</p>
        <Badge tone="atencao">Exemplo com dados fictícios</Badge>
      </div>

      <div className="mt-5 rounded-xl bg-vinho-50 p-4 ring-1 ring-vinho-200 ring-inset">
        <p className="text-xs font-semibold text-vinho-700">Lucro estimado</p>
        <p className="tabular text-3xl font-extrabold tracking-tight text-vinho-700">{formatBRL(sol.objectiveValue)}</p>
      </div>

      <ul className="mt-5 space-y-3.5" aria-label="Quantidade recomendada por produto">
        {HERO_PRODUCTS.map((p, j) => {
          const qty = sol.values[j];
          return (
            <li key={p.id}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium text-grafite-800">{p.name}</span>
                <span className="tabular font-bold text-grafite-900">{formatNumber(qty)} un.</span>
              </div>
              <div className="mt-1.5 h-2.5 rounded-full bg-grafite-100">
                <div
                  className="h-full rounded-full bg-serie-1 transition-[width] duration-700"
                  style={{ width: `${(qty / max) * 100}%`, minWidth: qty > 0 ? 8 : 0 }}
                />
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex gap-3 rounded-xl bg-roxo-50 p-3.5 text-sm leading-relaxed text-grafite-700">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-roxo-600" />
        <p>
          O <strong>chocolate</strong> ({formatNumber(HERO_RESOURCES.chocolateKg)} kg) acabou e é o que limita a
          produção. Cada kg a mais renderia até <strong>{formatBRL(choc.shadowPrice)}</strong>. Sobram{' '}
          {formatNumber(hours.slack)} h de trabalho.
          {leftOut.length > 0 && <> {leftOut.join(', ')} não compensa com o chocolate disponível.</>}
        </p>
      </div>
    </Card>
  );
}

const STEPS = [
  { icon: <Store />, title: 'Conte sobre seu negócio', text: 'Escolha o período que quer planejar: um dia, uma semana ou um mês.' },
  { icon: <PackageSearch />, title: 'Informe recursos e produtos', text: 'Ingredientes, tempo, preços e receitas, com explicações e exemplos em cada campo.' },
  { icon: <Target />, title: 'Escolha seu objetivo', text: 'Ganhar o máximo possível ou atender às encomendas gastando o mínimo.' },
  { icon: <ChartColumnBig />, title: 'Receba a recomendação', text: 'Quanto produzir de cada item, quanto você ganha e por quê.' },
];

function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionTitle eyebrow="Como funciona" title="Um passo de cada vez, sem formulário gigante" />
      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <Card className="h-full p-5">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-roxo-50 text-roxo-700 [&_svg]:size-5">{s.icon}</span>
                <span className="tabular text-3xl font-extrabold text-grafite-200">{i + 1}</span>
              </div>
              <h3 className="mt-4 font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-grafite-600">{s.text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}

const BENEFITS = [
  { icon: <Calculator />, title: 'Quanto produzir de cada item', text: 'A combinação que dá o maior lucro (ou o menor custo) respeitando seus limites.' },
  { icon: <Gauge />, title: 'O que trava sua produção', text: 'Qual ingrediente ou recurso acaba primeiro e quanto sobra dos outros.' },
  { icon: <Sparkles />, title: 'Quanto vale ter mais', text: 'Quanto você ganharia com 1 kg a mais de chocolate ou 1 hora extra de trabalho.' },
  { icon: <SlidersHorizontal />, title: 'Simulações "e se…?"', text: 'Teste um preço novo ou um orçamento maior e compare com o plano atual.' },
  { icon: <MessageCircleQuestion />, title: 'Assistente de dúvidas', text: 'Ajuda para preencher, entender os resultados e conceitos de custo e lucro.' },
  { icon: <ClipboardList />, title: 'Seus dados organizados', text: 'Produtos, receitas e recursos num só lugar, prontos para o próximo planejamento.' },
];

function WhatYouGet() {
  return (
    <section className="border-y border-grafite-200/70 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionTitle eyebrow="O que você descobre" title="Números que viram decisões" />
        <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-vinho-50 text-vinho-600 [&_svg]:size-5">{b.icon}</span>
              <div>
                <h3 className="font-bold">{b.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-grafite-600">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BehindTheScenes() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="A matemática fica nos bastidores" title="Você responde perguntas simples. A OPTIMA faz as contas." align="left" />
          <p className="mt-4 leading-relaxed text-grafite-600">
            Por trás das telas, a OPTIMA usa a <strong className="text-grafite-800">Pesquisa Operacional</strong>, área
            da Administração que ajuda a usar recursos limitados da melhor forma. Suas respostas viram um modelo de{' '}
            <strong className="text-grafite-800">Programação Linear</strong>, resolvido pelo{' '}
            <strong className="text-grafite-800">Método Simplex</strong>.
          </p>
          <p className="mt-3 leading-relaxed text-grafite-600">
            Você não precisa conhecer nenhum desses termos. O resultado chega em linguagem do dia a dia: quanto produzir,
            quanto vai sobrar e o que fazer para ganhar mais.
          </p>
        </div>
        <Card className="p-6">
          <dl className="space-y-4 text-sm">
            <Translate you="Quanto de cada produto devo fazer?" model="Variáveis de decisão" />
            <Translate you="Quero ganhar o máximo possível" model="Função objetivo (maximizar lucro)" />
            <Translate you="Só tenho 3 kg de chocolate e 20 horas" model="Restrições" />
            <Translate you="Qual é a melhor combinação?" model="Solução ótima pelo Método Simplex" />
          </dl>
        </Card>
      </div>
    </section>
  );
}

function Translate({ you, model }: { you: string; model: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <dt className="rounded-lg bg-roxo-50 px-3 py-2.5 font-medium text-roxo-900">“{you}”</dt>
      <ArrowRight className="size-4 text-grafite-400" aria-hidden />
      <dd className="rounded-lg bg-grafite-50 px-3 py-2.5 font-semibold text-grafite-700 ring-1 ring-grafite-200 ring-inset">{model}</dd>
    </div>
  );
}

function Privacy() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="flex flex-col gap-4 rounded-card bg-roxo-900 p-6 text-roxo-100 sm:flex-row sm:items-center sm:p-8">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-roxo-800 text-roxo-200">
          <HardDrive className="size-6" />
        </span>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-white">Seus dados são seus</h2>
          <p className="mt-1 text-sm leading-relaxed">
            Tudo o que você informa fica salvo apenas neste navegador, neste aparelho. Não há conta, nem cópia na
            nuvem. Para trocar de aparelho ou guardar um backup, você poderá exportar seus dados em arquivo.
          </p>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="border-t border-grafite-200/70 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 text-center sm:px-6">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Pronto para planejar sua próxima semana?</h2>
        <p className="mt-3 max-w-lg text-grafite-600">Leva poucos minutos e você pode parar e continuar depois.</p>
        <ButtonLink to="/planejar" size="lg" className="mt-7">
          Começar agora
          <ArrowRight />
        </ButtonLink>
      </div>
    </section>
  );
}

function SectionTitle({ eyebrow, title, align = 'center' }: { eyebrow: string; title: string; align?: 'center' | 'left' }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : ''}>
      <p className="text-xs font-bold tracking-[0.14em] text-vinho-600 uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h2>
    </div>
  );
}
