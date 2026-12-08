import { Link } from '@tanstack/react-router';
import { ArrowDownRight, ArrowRight, ArrowUpRight, CircleSlash, FlaskConical, Minus, Plus, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Page } from '@/app/Page';
import { Badge, Button, ButtonLink, Callout, Card, CardBody, CardHeader, EmptyState, NumberField, PageHeader, Select, Table, Td, Th } from '@/design-system';
import type { PlanResult } from '@/domain/analysis';
import { runPlan } from '@/domain/engine';
import { applyChanges, compareResults, type Delta, type ScenarioChange } from '@/domain/scenarios';
import type { Plan } from '@/domain/types';
import { PERIODS, unitLabel } from '@/domain/units';
import { formatBRL, formatNumber } from '@/lib/format';
import { useCalculation } from '@/features/results/useCalculation';
import { HydrationGate } from '@/storage/HydrationGate';
import { useOptima } from '@/storage/store';

const qty = (n: number) => formatNumber(n, 2);
type Kind = ScenarioChange['kind'];

const KIND_LABEL: Record<Kind, string> = {
  resource: 'Quantidade de um recurso',
  budget: 'Dinheiro para produção',
  price: 'Preço de venda',
  cost: 'Custo por unidade',
  maxSales: 'Venda máxima',
  minOrders: 'Encomendas',
};

const keyOf = (c: ScenarioChange) => `${c.kind}:${'resourceId' in c ? c.resourceId : 'productId' in c ? c.productId : ''}`;

export function ScenariosPage() {
  return (
    <Page className="space-y-8">
      <PageHeader
        eyebrow="Simular cenários"
        title="E se…?"
        description="Teste mudanças no seu negócio e veja o efeito antes de decidir. Seu cadastro não é alterado."
      />
      <HydrationGate>
        <ScenariosContent />
      </HydrationGate>
    </Page>
  );
}

function ScenariosContent() {
  const { calculated, outcome, stale } = useCalculation();
  if (!calculated || !outcome || outcome.kind !== 'ok') {
    return (
      <EmptyState
        icon={<SlidersHorizontal />}
        title={calculated ? 'O último cálculo não tem um resultado para comparar' : 'Calcule sua produção primeiro'}
        actions={<ButtonLink to={calculated ? '/resultados' : '/planejar'}>{calculated ? 'Ver resultados' : 'Ir para o planejamento'}</ButtonLink>}
      >
        A simulação parte do seu último resultado e mostra, lado a lado, o que muda.
      </EmptyState>
    );
  }
  return <Simulator plan={calculated.plan} base={outcome.result} stale={stale} />;
}

function Simulator({ plan, base, stale }: { plan: Plan; base: PlanResult; stale: boolean }) {
  const changes = useOptima((s) => s.scenario);
  const setScenario = useOptima((s) => s.setScenario);
  const upsert = (c: ScenarioChange) => setScenario([...changes.filter((x) => keyOf(x) !== keyOf(c)), c]);
  const remove = (c: ScenarioChange) => setScenario(changes.filter((x) => keyOf(x) !== keyOf(c)));

  const next = useMemo(() => (changes.length ? runPlan(applyChanges(plan, changes)) : null), [plan, changes]);
  const per = PERIODS[plan.period];

  return (
    <div className="space-y-6">
      {plan.isExample && <Badge tone="atencao">Exemplo com dados fictícios</Badge>}
      {stale && (
        <Callout tone="atencao" title="Simulação sobre o último cálculo">
          Você alterou dados depois do último cálculo. A simulação usa os dados do cálculo; para incluir as mudanças,{' '}
          <Link to="/resultados" className="font-semibold text-roxo-700 underline">
            recalcule nos resultados
          </Link>
          .
        </Callout>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card className="self-start">
          <CardHeader icon={<FlaskConical />} title="Mudanças a testar" description={`Valores ${per.per}, como no cadastro.`} />
          <CardBody className="space-y-6">
            <Presets plan={plan} base={base} onAdd={upsert} />
            {changes.length > 0 && (
              <ul className="space-y-4">
                {changes.map((c) => (
                  <ChangeRow key={keyOf(c)} c={c} plan={plan} base={base} onChange={upsert} onRemove={() => remove(c)} />
                ))}
              </ul>
            )}
            <AddChange plan={plan} base={base} onAdd={upsert} />
            {changes.length > 0 && (
              <Button variant="fantasma" size="sm" onClick={() => setScenario([])}>
                <RotateCcw />
                Limpar mudanças
              </Button>
            )}
          </CardBody>
        </Card>

        <div className="space-y-6">
          {!next ? (
            <EmptyState icon={<Sparkles />} title="Escolha uma mudança">
              Use uma sugestão rápida ou monte a sua. O resultado aparece aqui, comparado com o plano original.
            </EmptyState>
          ) : next.kind === 'ok' ? (
            <Comparison base={base} next={next.result} />
          ) : (
            <Card>
              <CardBody className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-erro-50 text-erro-600">
                  <CircleSlash className="size-5" />
                </span>
                <div>
                  <h2 className="font-bold">
                    {next.kind === 'invalid'
                      ? 'Com essas mudanças, os dados ficam incompletos ou inconsistentes'
                      : next.status === 'infeasible'
                        ? 'Com essas mudanças, não existe plano possível'
                        : 'Com essas mudanças, o resultado ficaria sem limite'}
                  </h2>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-grafite-700">
                    {next.kind === 'invalid' ? (
                      next.issues.filter((i) => i.severity === 'erro').map((i, k) => <li key={k}>{i.message}</li>)
                    ) : next.status === 'infeasible' ? (
                      <li>As encomendas não cabem nos recursos ou no dinheiro disponíveis.</li>
                    ) : (
                      <li>Algum produto lucrativo ficou sem nenhum limite de venda ou de recurso.</li>
                    )}
                  </ul>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Valores atuais (base) de cada tipo de mudança

function baseValue(c: Pick<ScenarioChange, 'kind'> & { resourceId?: string; productId?: string }, plan: Plan, base: PlanResult): number | null {
  const p = plan.products.find((x) => x.id === c.productId);
  switch (c.kind) {
    case 'resource':
      return plan.resources.find((r) => r.id === c.resourceId)?.available ?? null;
    case 'budget':
      return plan.budget;
    case 'price':
      return p?.price ?? null;
    case 'cost':
      return base.continuous.products.find((x) => x.id === c.productId)?.unitCost ?? null;
    case 'maxSales':
      return p?.maxSales ?? null;
    case 'minOrders':
      return p?.minOrders ?? null;
  }
}

function targetName(c: ScenarioChange, plan: Plan): string {
  if (c.kind === 'budget') return 'Dinheiro para produção';
  if (c.kind === 'resource') return plan.resources.find((r) => r.id === c.resourceId)?.name ?? 'Recurso';
  return plan.products.find((p) => p.id === c.productId)?.name ?? 'Produto';
}

function fmtBase(c: ScenarioChange, plan: Plan, v: number | null): string {
  if (v == null) return 'sem limite';
  if (c.kind === 'resource') {
    const r = plan.resources.find((x) => x.id === c.resourceId);
    return `${qty(v)} ${r ? unitLabel(r.unit, v) : ''}`;
  }
  if (c.kind === 'budget' || c.kind === 'price' || c.kind === 'cost') return formatBRL(v);
  return `${qty(v)} un.`;
}

function ChangeRow({ c, plan, base, onChange, onRemove }: { c: ScenarioChange; plan: Plan; base: PlanResult; onChange: (c: ScenarioChange) => void; onRemove: () => void }) {
  const original = baseValue(c, plan, base);
  const money = c.kind === 'budget' || c.kind === 'price' || c.kind === 'cost';
  const r = c.kind === 'resource' ? plan.resources.find((x) => x.id === c.resourceId) : null;
  const nullable = c.kind === 'budget' || c.kind === 'maxSales' || c.kind === 'minOrders';
  return (
    <li className="relative rounded-xl bg-grafite-50 p-4 pr-12">
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover mudança: ${KIND_LABEL[c.kind]} de ${targetName(c, plan)}`}
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-lg text-grafite-500 hover:bg-grafite-200 hover:text-grafite-800"
      >
        <X className="size-4" />
      </button>
      <NumberField
        question={`${KIND_LABEL[c.kind]}${c.kind === 'budget' ? '' : `: ${targetName(c, plan)}`}`}
        explanation={`Hoje: ${fmtBase(c, plan, original)}${nullable ? '. Deixe em branco para “sem limite”.' : ''}`}
        prefix={money ? 'R$' : undefined}
        unit={r ? unitLabel(r.unit, 2) : money ? undefined : 'unidades'}
        value={c.value}
        onChange={(v) => onChange({ ...c, value: nullable ? v : (v ?? 0) } as ScenarioChange)}
      />
    </li>
  );
}

function Presets({ plan, base, onAdd }: { plan: Plan; base: PlanResult; onAdd: (c: ScenarioChange) => void }) {
  const main = base.continuous;
  const list: { label: string; change: ScenarioChange }[] = [];
  const binding = main.resources.filter((r) => r.binding).sort((a, b) => (b.shadowPrice ?? 0) - (a.shadowPrice ?? 0));
  for (const r of binding.slice(0, 2)) {
    const add = Math.max(r.available * 0.1, 1e-9);
    const v = Math.round((r.available + add) * 100) / 100;
    list.push({ label: `+10% de ${r.name.toLowerCase()}`, change: { kind: 'resource', resourceId: r.id, value: v } });
  }
  const hours = plan.resources.find((r) => r.kind === 'trabalho' && r.available != null);
  if (hours && !binding.some((b) => b.id === hours.id)) {
    const extra = hours.unit === 'min' ? 120 : 2;
    list.push({ label: '2 horas extras de trabalho', change: { kind: 'resource', resourceId: hours.id, value: hours.available! + extra } });
  }
  if (plan.budget != null) list.push({ label: 'R$ 100 a mais para produzir', change: { kind: 'budget', value: plan.budget + 100 } });
  const top = [...main.products].sort((a, b) => b.profit - a.profit)[0];
  if (top && top.price > 0) {
    list.push({ label: `Preço de ${top.name} +10%`, change: { kind: 'price', productId: top.id, value: Math.round(top.price * 110) / 100 } });
  }
  const out = main.products.find((p) => p.quantity <= 1e-9 && p.reducedCost != null && p.reducedCost > 0);
  if (out) {
    list.push({ label: `Preço de ${out.name} que faria valer a pena`, change: { kind: 'price', productId: out.id, value: (Math.ceil((out.price + out.reducedCost!) * 100) + 1) / 100 } });
  }
  if (list.length === 0) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-grafite-800">Sugestões rápidas</p>
      <p className="mt-0.5 text-xs text-grafite-500">Montadas a partir do seu resultado (recursos esgotados e produtos de fora).</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {list.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onAdd(p.change)}
            className="inline-flex items-center gap-1.5 rounded-full bg-roxo-50 px-3 py-1.5 text-sm font-medium text-roxo-800 ring-1 ring-roxo-200 transition-colors hover:bg-roxo-100"
          >
            <Plus className="size-3.5" />
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function AddChange({ plan, base, onAdd }: { plan: Plan; base: PlanResult; onAdd: (c: ScenarioChange) => void }) {
  const [kind, setKind] = useState<Kind>('resource');
  const [target, setTarget] = useState('');
  const resources = plan.resources.filter((r) => r.available != null);
  const options = kind === 'resource' ? resources.map((r) => ({ id: r.id, name: r.name })) : kind === 'budget' ? [] : plan.products.map((p) => ({ id: p.id, name: p.name }));
  const chosen = kind === 'budget' ? '' : options.some((o) => o.id === target) ? target : (options[0]?.id ?? '');

  const add = () => {
    let c: ScenarioChange;
    if (kind === 'budget') c = { kind, value: plan.budget ?? 0 };
    else if (kind === 'resource') c = { kind, resourceId: chosen, value: baseValue({ kind, resourceId: chosen }, plan, base) ?? 0 };
    else if (kind === 'maxSales' || kind === 'minOrders') c = { kind, productId: chosen, value: baseValue({ kind, productId: chosen }, plan, base) };
    else c = { kind, productId: chosen, value: baseValue({ kind, productId: chosen }, plan, base) ?? 0 };
    onAdd(c);
  };

  return (
    <div className="rounded-xl p-4 ring-1 ring-grafite-200">
      <p className="text-sm font-semibold text-grafite-800">Montar uma mudança</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Select aria-label="O que mudar" value={kind} onChange={(e) => setKind(e.target.value as Kind)} className="h-10 text-sm">
          {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
            <option key={k} value={k}>
              {KIND_LABEL[k]}
            </option>
          ))}
        </Select>
        {kind !== 'budget' && (
          <Select aria-label="De qual item" value={chosen} onChange={(e) => setTarget(e.target.value)} className="h-10 text-sm">
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </Select>
        )}
      </div>
      <Button variant="secundario" size="sm" className="mt-3" onClick={add} disabled={kind !== 'budget' && !chosen}>
        <Plus />
        Adicionar
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Comparison({ base, next }: { base: PlanResult; next: PlanResult }) {
  const cmp = compareResults(base, next, formatBRL, qty);
  const isMax = base.objective === 'max-lucro';
  const better = isMax ? cmp.objective.delta > 0.005 : cmp.objective.delta < -0.005;
  const worse = isMax ? cmp.objective.delta < -0.005 : cmp.objective.delta > 0.005;
  const resUnit = new Map((base.integer ?? base.continuous).resources.map((r) => [r.id, r.unit]));

  return (
    <>
      <Card className={better ? 'ring-2 ring-sucesso-600/40' : worse ? 'ring-2 ring-erro-600/30' : undefined}>
        <CardBody>
          <p className="text-sm font-medium text-grafite-600">{isMax ? 'Lucro estimado' : 'Custo total'}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="tabular text-lg text-grafite-500 line-through decoration-grafite-300">{formatBRL(cmp.objective.before)}</span>
            <ArrowRight className="size-4 text-grafite-400" />
            <span className="tabular text-3xl font-extrabold tracking-tight text-grafite-900">{formatBRL(cmp.objective.after)}</span>
            <DeltaBadge d={cmp.objective} money goodWhenUp={isMax} />
          </div>
          <ul className="mt-4 space-y-1.5 text-sm leading-relaxed text-grafite-700">
            {cmp.summary.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-grafite-500">
            Comparação feita {base.integer ? 'em unidades inteiras' : 'com o resultado do Simplex'}, com os mesmos métodos do cálculo original.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Lado a lado" />
        <CardBody>
          <Table>
            <thead>
              <tr>
                <Th>Item</Th>
                <Th numeric>Original</Th>
                <Th numeric>Cenário</Th>
                <Th numeric>Diferença</Th>
              </tr>
            </thead>
            <tbody>
              {[cmp.revenue, cmp.cost].map((d) => (
                <DeltaRow key={d.id} d={d} fmt={formatBRL} goodWhenUp={d.id === 'receita'} />
              ))}
              <tr>
                <Td colSpan={4} className="bg-grafite-50 text-xs font-semibold tracking-wide text-grafite-600 uppercase">
                  Produção (unidades)
                </Td>
              </tr>
              {cmp.products.map((d) => (
                <DeltaRow key={d.id} d={d} fmt={qty} />
              ))}
              {cmp.resources.length > 0 && (
                <tr>
                  <Td colSpan={4} className="bg-grafite-50 text-xs font-semibold tracking-wide text-grafite-600 uppercase">
                    Recursos usados
                  </Td>
                </tr>
              )}
              {cmp.resources.map((d) => {
                const u = resUnit.get(d.id) as never;
                return <DeltaRow key={d.id} d={d} fmt={(n) => `${qty(n)} ${u ? unitLabel(u, n) : ''}`} />;
              })}
            </tbody>
          </Table>
        </CardBody>
      </Card>
    </>
  );
}

function DeltaRow({ d, fmt, goodWhenUp }: { d: Delta; fmt: (n: number) => string; goodWhenUp?: boolean }) {
  return (
    <tr>
      <Td>{d.name}</Td>
      <Td numeric>{fmt(d.before)}</Td>
      <Td numeric className="font-semibold">
        {fmt(d.after)}
      </Td>
      <Td numeric>
        <DeltaBadge d={d} fmt={fmt} goodWhenUp={goodWhenUp} />
      </Td>
    </tr>
  );
}

/** Variação com sinal, seta e (quando faz sentido) cor de bom/ruim. A cor nunca é a única pista. */
function DeltaBadge({ d, money, fmt, goodWhenUp }: { d: Delta; money?: boolean; fmt?: (n: number) => string; goodWhenUp?: boolean }) {
  const f = fmt ?? (money ? formatBRL : qty);
  if (Math.abs(d.delta) < 0.005) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-grafite-500">
        <Minus className="size-3.5" />
        sem mudança
      </span>
    );
  }
  const up = d.delta > 0;
  const tone = goodWhenUp == null ? 'text-grafite-700' : up === goodWhenUp ? 'text-sucesso-600' : 'text-erro-600';
  return (
    <span className={`tabular inline-flex items-center gap-1 text-sm font-semibold ${tone}`}>
      {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
      {up ? '+' : '−'}
      {f(Math.abs(d.delta))}
    </span>
  );
}
