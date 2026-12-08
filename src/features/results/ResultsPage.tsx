import { Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  ChartColumnBig,
  CircleDollarSign,
  CircleSlash,
  Coins,
  FlaskConical,
  Lightbulb,
  Lock,
  Package,
  PackageOpen,
  RefreshCw,
  Scale,
  Shuffle,
  Sigma,
  TrendingUp,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Page } from '@/app/Page';
import { Badge, Button, ButtonLink, Callout, Card, CardBody, CardHeader, EmptyState, PageHeader, StatCard, Table, Td, Th } from '@/design-system';
import { OBJECTIVES } from '@/content/wizard';
import type { Insight, InsightKind, PlanResult } from '@/domain/analysis';
import type { RunOutcome } from '@/domain/engine';
import { describeModel, type BuiltModel } from '@/domain/model';
import type { Plan } from '@/domain/types';
import { PERIODS, unitLabel } from '@/domain/units';
import { formatBRL, formatNumber } from '@/lib/format';
import { HydrationGate } from '@/storage/HydrationGate';
import { useOptima } from '@/storage/store';
import { BarRow, MeterRow } from './Bars';
import { useCalculation } from './useCalculation';

const qty = (n: number) => formatNumber(n, 2);

export function ResultsPage() {
  return (
    <Page className="space-y-8">
      <HydrationGate>
        <ResultsContent />
      </HydrationGate>
    </Page>
  );
}

function ResultsContent() {
  const { calculated, outcome, stale } = useCalculation();
  const calculate = useOptima((s) => s.calculate);

  if (!calculated || !outcome) {
    return (
      <>
        <PageHeader eyebrow="Resultados" title="Sua recomendação de produção" />
        <EmptyState icon={<ChartColumnBig />} title="Nenhum cálculo feito ainda" actions={<ButtonLink to="/planejar">Ir para o planejamento</ButtonLink>}>
          Preencha seus dados e clique em “Calcular minha produção” na revisão. Você verá aqui quanto produzir de cada item, o lucro estimado, os
          recursos usados e uma explicação em linguagem simples.
        </EmptyState>
      </>
    );
  }

  const plan = calculated.plan;
  const at = new Date(calculated.at);

  return (
    <>
      <PageHeader
        eyebrow="Resultados"
        title={plan.businessName ? `Recomendação para ${plan.businessName}` : 'Sua recomendação de produção'}
        description={`${OBJECTIVES.find((o) => o.id === plan.objective)!.title} · Período: ${PERIODS[plan.period].label} · Calculado em ${at.toLocaleDateString('pt-BR')} às ${at.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <ButtonLink to="/planejar/revisao" variant="secundario">
              Ajustar dados
            </ButtonLink>
            {outcome.kind === 'ok' && (
              <ButtonLink to="/cenarios" variant="destaque">
                <FlaskConical />
                Simular cenários
              </ButtonLink>
            )}
          </div>
        }
      />

      {plan.isExample && (
        <Callout tone="atencao" title="Exemplo com dados fictícios">
          Estes resultados vêm de uma confeitaria inventada para demonstração. Não representam nenhum negócio real.
        </Callout>
      )}
      {stale && (
        <div className="flex flex-wrap items-center gap-4 rounded-card bg-atencao-50 p-4 ring-1 ring-atencao-600/20">
          <AlertTriangle className="size-5 shrink-0 text-atencao-600" />
          <p className="min-w-[14rem] flex-1 text-sm text-grafite-800">
            <strong>Você alterou dados depois deste cálculo.</strong> Os resultados abaixo ainda são os do cálculo anterior.
          </p>
          <Button size="sm" onClick={calculate}>
            <RefreshCw />
            Recalcular com os dados atuais
          </Button>
        </div>
      )}

      <Outcome outcome={outcome} plan={plan} />
    </>
  );
}

function Outcome({ outcome, plan }: { outcome: RunOutcome; plan: Plan }) {
  if (outcome.kind === 'invalid') {
    return (
      <Callout tone="erro" title="Não foi possível calcular com os dados salvos">
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {outcome.issues
            .filter((i) => i.severity === 'erro')
            .map((i, k) => (
              <li key={k}>{i.message}</li>
            ))}
        </ul>
        <Link to="/planejar/revisao" className="mt-2 inline-block font-semibold text-roxo-700 underline">
          Revisar os dados
        </Link>
      </Callout>
    );
  }
  if (outcome.kind === 'no-solution') return <NoSolution status={outcome.status} plan={plan} />;
  return <Dashboard r={outcome.result} plan={plan} model={outcome.model} />;
}

function NoSolution({ status, plan }: { status: 'infeasible' | 'unbounded' | 'iteration_limit'; plan: Plan }) {
  const content = {
    infeasible: {
      title: 'Não existe um plano que atenda a tudo ao mesmo tempo',
      text: 'O Método Simplex verificou que nenhuma combinação de produção respeita todos os limites informados. Normalmente isso acontece quando as encomendas exigem mais ingredientes, tempo ou dinheiro do que você tem no período. Confira as encomendas e as quantidades disponíveis.',
    },
    unbounded: {
      title: 'O resultado poderia crescer sem limite',
      text: 'Algum produto dá lucro e nada impede de produzi-lo infinitamente. Isso indica um dado faltando: informe quanto você consegue vender dele ou ligue a receita a um recurso com quantidade disponível.',
    },
    iteration_limit: {
      title: 'O cálculo não terminou',
      text: 'O método atingiu o limite de passos de segurança. Isso é raro; revise os dados (valores muito grandes ou muito pequenos) e tente de novo.',
    },
  }[status];
  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-erro-50 text-erro-600">
            <CircleSlash className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold">{content.title}</h2>
            <p className="mt-1.5 leading-relaxed text-grafite-700">{content.text}</p>
          </div>
        </div>
        <ButtonLink to={status === 'infeasible' ? '/planejar/vendas' : '/planejar/revisao'} variant="secundario">
          Revisar os dados
          <ArrowRight />
        </ButtonLink>
        {plan.objective === 'min-custo' && status === 'infeasible' && (
          <p className="text-sm text-grafite-600">Dica: no objetivo “gastar o mínimo”, as encomendas precisam caber nos recursos disponíveis.</p>
        )}
      </CardBody>
    </Card>
  );
}

// ---------------------------------------------------------------------------

function Dashboard({ r, plan, model }: { r: PlanResult; plan: Plan; model: BuiltModel }) {
  const isMax = r.objective === 'max-lucro';
  const main = r.integer ?? r.continuous;
  const per = PERIODS[plan.period];
  const insights = r.insights;
  const principal = insights.find((i) => i.kind === 'principal');

  return (
    <div className="space-y-8">
      {/* Resposta principal em uma frase */}
      {principal && (
        <div className="rounded-card bg-roxo-700 p-6 text-white sm:p-8">
          <p className="text-xs font-bold tracking-[0.14em] text-roxo-200 uppercase">Recomendação</p>
          <p className="mt-2 text-lg leading-relaxed font-medium sm:text-xl">{principal.text}</p>
          {r.integer && (
            <p className="mt-3 text-sm text-roxo-100">
              Em unidades inteiras, que é o que dá para produzir de verdade. O resultado contínuo do Método Simplex aparece mais abaixo, para comparação.
            </p>
          )}
        </div>
      )}

      {/* KPIs */}
      <section aria-label="Indicadores principais" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isMax ? (
          <StatCard emphasis icon={<TrendingUp />} label="Lucro estimado" value={formatBRL(main.totals.profit)} context={`${per.per}, antes dos custos fixos`} />
        ) : (
          <StatCard emphasis icon={<Coins />} label="Custo mínimo" value={formatBRL(main.totals.cost)} context={`${per.per}, custos variáveis`} />
        )}
        <StatCard icon={<CircleDollarSign />} label="Receita" value={formatBRL(main.totals.revenue)} context="se vender tudo o que produzir" />
        {isMax ? (
          <StatCard icon={<Coins />} label="Custos variáveis" value={formatBRL(main.totals.cost)} context="ingredientes, embalagens e outros" />
        ) : (
          <StatCard icon={<TrendingUp />} label="Lucro estimado" value={formatBRL(main.totals.profit)} context="antes dos custos fixos" />
        )}
        <StatCard icon={<Package />} label="Unidades produzidas" value={qty(main.totals.units)} context={`de ${main.products.filter((p) => p.quantity > 1e-9).length} produtos`} />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProductionChart r={r} />
        <ResourcesChart r={r} />
      </div>

      <InsightsSection insights={insights.filter((i) => i.kind !== 'principal')} />

      {r.integer || r.method.integerStatus ? <IntegerComparison r={r} /> : null}

      {r.current && <CurrentComparisonCard r={r} />}

      <ModelSection r={r} model={model} plan={plan} />
      <Limitations />
    </div>
  );
}

function ProductionChart({ r }: { r: PlanResult }) {
  const main = r.integer ?? r.continuous;
  const max = Math.max(...main.products.map((p) => Math.max(p.quantity, p.maxSales ?? 0)), 1);
  return (
    <Card>
      <CardHeader icon={<Package />} title="Quanto produzir" description={`Quantidade recomendada ${r.periodLabel}${r.integer ? ' (em unidades inteiras)' : ''}.`} />
      <CardBody>
        <ul className="space-y-5">
          {main.products.map((p) => (
            <BarRow
              key={p.id}
              label={p.name}
              value={p.quantity}
              max={max}
              valueLabel={`${qty(p.quantity)} un.`}
              sub={
                <>
                  {p.maxSales != null && `Você vende até ${qty(p.maxSales)}. `}
                  {p.quantity > 1e-9 && `${isProfit(r) ? 'Lucro' : 'Custo'}: ${formatBRL(isProfit(r) ? p.profit : p.cost)}`}
                </>
              }
              tooltip={
                <>
                  <strong>{p.name}</strong>
                  <br />
                  {qty(p.quantity)} unidades × {formatBRL(p.unitMargin)} de lucro por unidade = {formatBRL(p.profit)}
                  <br />
                  Preço {formatBRL(p.price)} · Custo {formatBRL(p.unitCost)}
                </>
              }
            />
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

const isProfit = (r: PlanResult) => r.objective === 'max-lucro';

function ResourcesChart({ r }: { r: PlanResult }) {
  const main = r.integer ?? r.continuous;
  const shadow = new Map(r.continuous.resources.map((x) => [x.id, x.shadowPrice ?? 0]));
  const rows = [...main.resources, ...(main.budget ? [main.budget] : [])];
  return (
    <Card>
      <CardHeader icon={<Scale />} title="Uso dos recursos" description="Quanto da sua disponibilidade a recomendação usa." />
      <CardBody>
        {rows.length === 0 ? (
          <p className="text-sm text-grafite-600">Nenhum recurso com quantidade limitada foi usado.</p>
        ) : (
          <ul className="space-y-5">
            {rows.map((x) => {
              const money = x.id === 'orcamento';
              const fmt = (n: number) => (money ? formatBRL(n) : `${qty(n)} ${unitLabel(x.unit as never, n)}`);
              const sp = money ? (r.continuous.budget?.shadowPrice ?? 0) : (shadow.get(x.id) ?? 0);
              const isMax = r.objective === 'max-lucro';
              return (
                <MeterRow
                  key={x.id}
                  label={x.name}
                  pct={x.usedPct}
                  usedLabel={`${fmt(x.used)} de ${fmt(x.available)}`}
                  status={
                    x.binding ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-vinho-700">
                        <Lock className="size-3.5" />
                        Esgotado: limita a produção
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <PackageOpen className="size-3.5 text-grafite-500" />
                        Sobram {fmt(x.remaining)}
                      </span>
                    )
                  }
                  sub={
                    x.binding && Math.abs(sp) > 1e-9 ? (
                      <span>
                        · Cada {money ? 'R$ 1,00' : unitLabel(x.unit as never, 1)} a mais: {isMax ? '+' : '−'}
                        {formatBRL(Math.abs(sp))} {isMax ? 'de lucro' : 'de custo'}
                      </span>
                    ) : null
                  }
                  tooltip={
                    <>
                      <strong>{x.name}</strong>: {formatNumber(x.usedPct, 0)}% usado
                      <br />
                      Usado {fmt(x.used)} · Disponível {fmt(x.available)}
                      {x.binding && Math.abs(sp) > 1e-9 && (
                        <>
                          <br />
                          Preço-sombra (Simplex): {formatBRL(Math.abs(sp))} por {money ? 'real' : unitLabel(x.unit as never, 1)} a mais, válido para
                          aumentos pequenos.
                        </>
                      )}
                    </>
                  }
                />
              );
            })}
          </ul>
        )}
        <p className="mt-5 text-xs text-grafite-500">
          <span className="mr-1 inline-block size-2.5 rounded-sm align-middle" style={{ background: 'var(--color-serie-2)' }} /> recurso esgotado
          <span className="mr-1 ml-4 inline-block size-2.5 rounded-sm align-middle" style={{ background: 'var(--color-serie-1)' }} /> recurso com sobra
        </p>
      </CardBody>
    </Card>
  );
}

const INSIGHT_ICON: Record<InsightKind, ReactNode> = {
  principal: <Lightbulb />,
  porque: <Lightbulb />,
  gargalo: <Lock />,
  fora: <Ban />,
  folga: <PackageOpen />,
  alternativas: <Shuffle />,
  atual: <TrendingUp />,
  atencao: <Sigma />,
};

function InsightsSection({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) return null;
  return (
    <section aria-labelledby="explicacao" className="space-y-4">
      <div>
        <h2 id="explicacao" className="text-xl font-bold">
          Entenda o resultado
        </h2>
        <p className="mt-1 text-sm text-grafite-600">Explicações montadas a partir dos números do seu cálculo.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {insights.map((i, k) => (
          <Card key={k} className="flex gap-4 p-5">
            <span
              className={
                i.kind === 'gargalo'
                  ? 'grid size-10 shrink-0 place-items-center rounded-xl bg-vinho-50 text-vinho-600 [&_svg]:size-5'
                  : 'grid size-10 shrink-0 place-items-center rounded-xl bg-roxo-50 text-roxo-700 [&_svg]:size-5'
              }
            >
              {INSIGHT_ICON[i.kind]}
            </span>
            <div className="min-w-0">
              <h3 className="font-semibold text-grafite-900">{i.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-grafite-700">{i.text}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}

function IntegerComparison({ r }: { r: PlanResult }) {
  const isMax = r.objective === 'max-lucro';
  const c = r.continuous;
  const i = r.integer;
  const ro = r.rounding;
  const status = r.method.integerStatus;
  const label = isMax ? 'Lucro' : 'Custo';
  const same = i != null && Math.abs(i.objectiveValue - c.objectiveValue) < 1e-6;

  return (
    <Card>
      <CardHeader
        icon={<Sigma />}
        title="Resultado contínuo × unidades inteiras"
        description="Dois cálculos diferentes, lado a lado, para você entender de onde vem cada número."
      />
      <CardBody className="space-y-5">
        {!i && (
          <Callout tone="atencao" title="Não foi possível calcular a versão em unidades inteiras">
            {status === 'infeasible'
              ? 'Nenhuma combinação em números inteiros respeita todos os limites. Use o resultado contínuo como referência e ajuste as quantidades com cuidado.'
              : 'O cálculo em inteiros passou do limite de tentativas de segurança. Use o resultado contínuo como referência.'}
          </Callout>
        )}
        <Table>
          <thead>
            <tr>
              <Th>Produto</Th>
              <Th numeric>
                Contínuo
                <span className="block font-normal normal-case">Método Simplex</span>
              </Th>
              {i && (
                <Th numeric>
                  Inteiro
                  <span className="block font-normal normal-case">Branch and Bound</span>
                </Th>
              )}
              {ro && (
                <Th numeric>
                  Só arredondar
                  <span className="block font-normal normal-case">para comparação</span>
                </Th>
              )}
            </tr>
          </thead>
          <tbody>
            {c.products.map((p, j) => (
              <tr key={p.id}>
                <Td>{p.name}</Td>
                <Td numeric>{qty(p.quantity)}</Td>
                {i && <Td numeric className="font-semibold">{qty(i.products[j].quantity)}</Td>}
                {ro && <Td numeric>{qty(ro.values[j])}</Td>}
              </tr>
            ))}
            <tr>
              <Td className="font-semibold">{label} estimado</Td>
              <Td numeric>{formatBRL(c.objectiveValue)}</Td>
              {i && <Td numeric className="font-semibold">{formatBRL(i.objectiveValue)}</Td>}
              {ro && <Td numeric>{formatBRL(ro.objectiveValue)}</Td>}
            </tr>
            <tr>
              <Td className="font-semibold">Respeita todos os limites?</Td>
              <Td numeric>Sim</Td>
              {i && <Td numeric>Sim</Td>}
              {ro && (
                <Td numeric className={ro.violated.length ? 'font-semibold text-erro-600' : undefined}>
                  {ro.violated.length ? `Não: ultrapassa ${ro.violated.join(', ').toLowerCase()}` : 'Sim'}
                </Td>
              )}
            </tr>
          </tbody>
        </Table>

        <div className="grid gap-4 text-sm leading-relaxed text-grafite-700 md:grid-cols-2">
          <div className="rounded-xl bg-grafite-50 p-4">
            <h3 className="font-semibold text-grafite-900">Contínuo (Simplex)</h3>
            <p className="mt-1">
              O Método Simplex trata as quantidades como se pudessem ser fracionadas (por exemplo, 12,5 unidades). É o melhor resultado teórico:
              nenhuma produção possível {isMax ? 'lucra mais' : 'custa menos'} que ele. É dele que vêm os preços-sombra (quanto vale um recurso a
              mais).
            </p>
          </div>
          {i && (
            <div className="rounded-xl bg-roxo-50 p-4">
              <h3 className="font-semibold text-grafite-900">Inteiro (Programação Linear Inteira)</h3>
              <p className="mt-1">
                Calculado pelo método Branch and Bound, que resolve vários problemas com o Simplex dividindo as possibilidades (por exemplo,
                “até 12 unidades” ou “13 ou mais”) até achar a melhor combinação em números inteiros
                {r.method.nodesExplored > 0 && ` (${r.method.nodesExplored} ${r.method.nodesExplored === 1 ? "subproblema analisado" : "subproblemas analisados"})`}. Não é o Simplex sozinho, nem um
                arredondamento.
                {same ? ' Aqui, os dois resultados coincidem.' : ` A diferença de ${formatBRL(Math.abs(i.objectiveValue - c.objectiveValue))} é o “custo” de não poder fracionar.`}
              </p>
            </div>
          )}
        </div>
        {ro && (
          <p className="text-sm leading-relaxed text-grafite-600">
            <strong>Por que não só arredondar?</strong>{' '}
            {ro.violated.length > 0
              ? 'O arredondamento simples ultrapassaria limites que você informou, ou seja, seria um plano impossível de cumprir.'
              : i && Math.abs(ro.objectiveValue - i.objectiveValue) > 0.005
                ? `O arredondamento simples daria ${formatBRL(ro.objectiveValue)}, ${isMax ? 'menos' : 'mais'} que o cálculo em inteiros.`
                : 'Neste caso o arredondamento coincidiu com o resultado inteiro, mas isso não é garantido: em outros dados ele pode ultrapassar limites ou dar um resultado pior.'}
          </p>
        )}
      </CardBody>
    </Card>
  );
}

function CurrentComparisonCard({ r }: { r: PlanResult }) {
  const cur = r.current!;
  const main = r.integer ?? r.continuous;
  const isMax = r.objective === 'max-lucro';
  return (
    <Card>
      <CardHeader icon={<TrendingUp />} title="Hoje × recomendação" description="Sua produção atual comparada com a recomendada, usando os mesmos preços e custos." />
      <CardBody>
        <Table>
          <thead>
            <tr>
              <Th>Produto</Th>
              <Th numeric>Hoje</Th>
              <Th numeric>Recomendado</Th>
            </tr>
          </thead>
          <tbody>
            {cur.products.map((p, j) => (
              <tr key={p.id}>
                <Td>{p.name}</Td>
                <Td numeric>{qty(p.quantity)}</Td>
                <Td numeric className="font-semibold">
                  {qty(main.products[j].quantity)}
                </Td>
              </tr>
            ))}
            <tr>
              <Td className="font-semibold">{isMax ? 'Lucro estimado' : 'Custo'}</Td>
              <Td numeric>{formatBRL(isMax ? cur.totals.profit : cur.totals.cost)}</Td>
              <Td numeric className="font-semibold">
                {formatBRL(isMax ? main.totals.profit : main.totals.cost)}
              </Td>
            </tr>
          </tbody>
        </Table>
        {cur.exceeded.length > 0 && (
          <p className="mt-3 text-sm text-atencao-600">
            <AlertTriangle className="mr-1 inline size-4" />
            A produção atual informada usa mais {cur.exceeded.join(', ').toLowerCase()} do que o disponível.
          </p>
        )}
      </CardBody>
    </Card>
  );
}

function ModelSection({ r, model, plan }: { r: PlanResult; model: BuiltModel; plan: Plan }) {
  const d = describeModel(model, (n) => formatNumber(n, 4));
  return (
    <Card>
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-5 sm:p-6">
          <span className="grid size-10 place-items-center rounded-xl bg-grafite-100 text-grafite-700">
            <Sigma className="size-5" />
          </span>
          <span className="min-w-[12rem] flex-1">
            <span className="block font-bold">Ver o modelo matemático</span>
            <span className="block text-sm text-grafite-600">Para estudantes e curiosos: como seus dados viraram um problema de Programação Linear.</span>
          </span>
          <Badge tone="neutro">{model.lp.constraints.length} restrições</Badge>
        </summary>
        <div className="space-y-5 border-t border-grafite-100 p-5 text-sm sm:p-6">
          <div>
            <h3 className="font-semibold">Variáveis de decisão</h3>
            <ul className="mt-1 space-y-0.5 text-grafite-700">
              {d.legend.map((l) => (
                <li key={l}>{l} {PERIODS[plan.period].per}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Função objetivo</h3>
            <p className="mt-1 text-grafite-700">
              {plan.objective === 'max-lucro' ? 'Coeficientes = preço − custo variável de cada produto (lucro por unidade).' : 'Coeficientes = custo variável de cada produto.'}
            </p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-grafite-900 p-3 font-mono text-xs text-white">{d.objective}</pre>
          </div>
          <div>
            <h3 className="font-semibold">Sujeito a</h3>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-grafite-900 p-3 font-mono text-xs leading-relaxed text-white">
              {[...d.constraints, d.nonNegativity].join('\n')}
            </pre>
          </div>
          <p className="text-grafite-600">
            Resolvido pelo Método Simplex (duas fases) em {r.method.simplexIterations} {r.method.simplexIterations === 1 ? 'iteração' : 'iterações'}
            {r.method.integerStatus && `; versão inteira por Branch and Bound com ${r.method.nodesExplored} subproblemas`}. O cálculo roda no seu
            navegador, sem enviar dados para nenhum servidor.
          </p>
        </div>
      </details>
    </Card>
  );
}

function Limitations() {
  return (
    <Callout tone="info" title="Limites desta recomendação">
      A recomendação depende da qualidade dos dados informados e segue as hipóteses da Programação Linear: o lucro e o uso de recursos crescem na
      mesma proporção da quantidade produzida, e os valores são considerados certos no período. O lucro mostrado não desconta custos fixos (aluguel,
      DAS do MEI). Use o resultado como apoio: a decisão final é sua.
    </Callout>
  );
}
