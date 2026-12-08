/**
 * Interpretação gerencial: transforma a solução matemática em números do
 * negócio e em explicações em linguagem simples.
 *
 * Todos os textos são montados a partir dos valores REAIS do modelo
 * (quantidades, folgas, preços-sombra, custos reduzidos), nunca são frases
 * genéricas fixas.
 */
import { formatBRL, formatNumber } from '@/lib/format';
import type { IntegerSolution } from '@/optimization/branchAndBound';
import type { LPSolution } from '@/optimization/types';
import type { BuiltModel } from './model';
import type { Plan } from './types';
import { PERIODS, unitLabel } from './units';

export interface ProductResult {
  id: string;
  name: string;
  quantity: number;
  price: number;
  unitCost: number;
  unitMargin: number;
  revenue: number;
  cost: number;
  profit: number;
  maxSales: number | null;
  minOrders: number | null;
  /** Melhoria necessária no lucro (ou custo) por unidade para entrar no plano. */
  reducedCost: number | null;
}

export interface ResourceResult {
  id: string;
  name: string;
  unit: string;
  available: number;
  used: number;
  remaining: number;
  usedPct: number;
  binding: boolean;
  /** R$ por unidade extra do recurso (null quando não se aplica, ex.: inteiros). */
  shadowPrice: number | null;
}

export interface Totals {
  revenue: number;
  cost: number;
  profit: number;
  units: number;
}

export type InsightKind = 'principal' | 'porque' | 'gargalo' | 'folga' | 'fora' | 'alternativas' | 'atual' | 'atencao';

export interface Insight {
  kind: InsightKind;
  title: string;
  text: string;
}

export interface Evaluation {
  products: ProductResult[];
  resources: ResourceResult[];
  budget: ResourceResult | null;
  totals: Totals;
}

export interface CurrentComparison extends Evaluation {
  /** Recursos que a produção atual ultrapassa. */
  exceeded: string[];
}

export interface RoundingCheck {
  values: number[];
  /** Recursos/limites que o arredondamento simples ultrapassaria. */
  violated: string[];
  objectiveValue: number;
}

export interface PlanResult {
  objective: Plan['objective'];
  /** O que aconteceria se o resultado do Simplex fosse apenas arredondado. */
  rounding: RoundingCheck | null;
  periodLabel: string;
  continuous: Evaluation & { objectiveValue: number; alternativeOptima: boolean };
  integer: (Evaluation & { objectiveValue: number; status: IntegerSolution['status'] }) | null;
  current: CurrentComparison | null;
  insights: Insight[];
  /** Dados do método, para a seção "como foi calculado". */
  method: {
    simplexIterations: number;
    /** null quando nenhum produto exige unidades inteiras. */
    integerStatus: IntegerSolution['status'] | null;
    nodesExplored: number;
  };
}

const round = (v: number, d = 6) => Math.round(v * 10 ** d) / 10 ** d;

/** Avalia um plano de produção qualquer (contínuo, inteiro ou atual). */
export function evaluate(plan: Plan, m: BuiltModel, values: number[], sol?: LPSolution): Evaluation {
  const shadow = new Map<string, number>();
  const reduced = new Map<string, number>();
  if (sol) {
    m.meanings.forEach((mean, i) => {
      const key = mean.kind === 'resource' ? `r:${mean.resourceId}` : mean.kind === 'budget' ? 'budget' : `${mean.kind}:${mean.productId}`;
      shadow.set(key, sol.constraints[i].shadowPrice);
    });
    m.products.forEach((p, j) => reduced.set(p.id, sol.reducedCosts[j]));
  }

  const products: ProductResult[] = m.products.map((p, j) => {
    const q = values[j];
    const price = m.prices[j];
    const unitCost = m.unitCosts[j];
    return {
      id: p.id,
      name: p.name,
      quantity: q,
      price,
      unitCost,
      unitMargin: round(price - unitCost),
      revenue: round(q * price),
      cost: round(q * unitCost),
      profit: round(q * (price - unitCost)),
      maxSales: p.maxSales,
      minOrders: p.minOrders,
      reducedCost: sol ? (reduced.get(p.id) ?? null) : null,
    };
  });

  const resources: ResourceResult[] = plan.resources
    .filter((r) => r.available != null && m.usage.get(r.id)!.some((v) => v > 0))
    .map((r) => {
      const used = round(m.usage.get(r.id)!.reduce((s, a, j) => s + a * values[j], 0));
      const available = r.available!;
      const remaining = round(available - used);
      return {
        id: r.id,
        name: r.name,
        unit: r.unit,
        available,
        used,
        remaining,
        usedPct: available > 0 ? Math.min(100, (used / available) * 100) : used > 0 ? 100 : 0,
        binding: Math.abs(remaining) <= 1e-6 * Math.max(1, available),
        shadowPrice: sol ? (shadow.get(`r:${r.id}`) ?? 0) : null,
      };
    });

  const totals: Totals = {
    revenue: round(products.reduce((s, p) => s + p.revenue, 0)),
    cost: round(products.reduce((s, p) => s + p.cost, 0)),
    profit: round(products.reduce((s, p) => s + p.profit, 0)),
    units: round(values.reduce((s, v) => s + v, 0)),
  };

  let budget: ResourceResult | null = null;
  if (plan.budget != null) {
    const remaining = round(plan.budget - totals.cost);
    budget = {
      id: 'orcamento',
      name: 'Orçamento',
      unit: 'R$',
      available: plan.budget,
      used: totals.cost,
      remaining,
      usedPct: plan.budget > 0 ? Math.min(100, (totals.cost / plan.budget) * 100) : 0,
      binding: Math.abs(remaining) <= 1e-6 * Math.max(1, plan.budget),
      shadowPrice: sol ? (shadow.get('budget') ?? 0) : null,
    };
  }
  return { products, resources, budget, totals };
}

export function analyze(
  plan: Plan,
  m: BuiltModel,
  lp: LPSolution,
  integer: IntegerSolution | null,
): PlanResult {
  const period = PERIODS[plan.period];
  const continuous = { ...evaluate(plan, m, lp.values, lp), objectiveValue: lp.objectiveValue, alternativeOptima: lp.alternativeOptima };

  const integerEval =
    integer && integer.status === 'optimal'
      ? { ...evaluate(plan, m, integer.values), objectiveValue: integer.objectiveValue, status: integer.status }
      : null;

  let rounding: RoundingCheck | null = null;
  if (integerEval && lp.values.some((v, j) => m.products[j].wholeUnits && Math.abs(v - Math.round(v)) > 1e-6)) {
    const values = lp.values.map((v, j) => (m.products[j].wholeUnits ? Math.round(v) : v));
    const ev = evaluate(plan, m, values);
    const violated = ev.resources.filter((r) => r.remaining < -1e-6).map((r) => r.name);
    if (ev.budget && ev.budget.remaining < -1e-6) violated.push('Orçamento');
    m.products.forEach((p, j) => {
      if (p.maxSales != null && values[j] > p.maxSales + 1e-9) violated.push(`vendas máximas de ${p.name}`);
      if (p.minOrders != null && values[j] < p.minOrders - 1e-9) violated.push(`encomendas de ${p.name}`);
    });
    rounding = { values, violated, objectiveValue: m.lp.objective.reduce((s, c, j) => s + c * values[j], 0) };
  }

  let current: CurrentComparison | null = null;
  const currentValues = m.products.map((p) => p.currentProduction);
  if (currentValues.some((v) => v != null && v > 0)) {
    const ev = evaluate(plan, m, currentValues.map((v) => v ?? 0));
    const exceeded = ev.resources.filter((r) => r.remaining < -1e-6).map((r) => r.name);
    if (ev.budget && ev.budget.remaining < -1e-6) exceeded.push('Orçamento');
    current = { ...ev, exceeded };
  }

  return {
    objective: plan.objective,
    rounding,
    periodLabel: period.per,
    continuous,
    integer: integerEval,
    current,
    insights: buildInsights(plan, continuous, integerEval, current, m, lp, rounding),
    method: {
      simplexIterations: lp.iterations.phase1 + lp.iterations.phase2,
      integerStatus: integer?.status ?? null,
      nodesExplored: integer?.nodesExplored ?? 0,
    },
  };
}

// ---------------------------------------------------------------------------
// Textos

function roundingNote(r: RoundingCheck | null, intValue: number, isMax: boolean): string {
  if (!r) return '';
  if (r.violated.length > 0) {
    return ` Apenas arredondar o resultado contínuo não funcionaria: ultrapassaria ${listJoin(r.violated.map((v) => v.toLowerCase()))}.`;
  }
  const loss = isMax ? intValue - r.objectiveValue : r.objectiveValue - intValue;
  return loss > 0.005
    ? ` Apenas arredondar o resultado contínuo daria ${formatBRL(r.objectiveValue)}, ou seja, ${formatBRL(loss)} ${isMax ? 'a menos de lucro' : 'a mais de custo'} do que o cálculo em inteiros.`
    : '';
}

function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

const qty = (n: number) => formatNumber(n, 2);

/** "250 un. de Brigadeiro" — evita plurais errados em nomes de produto. */
const units = (n: number, name: string) => `${qty(n)} un. de ${name}`;

/** "3,1 kg de farinha", "14,9 horas de trabalho" (sem repetir "horas"). */
function amountOf(n: number, unit: string, name: string): string {
  const label = unitLabel(unit as never, n);
  const lower = name.toLowerCase();
  if (lower.startsWith(label.toLowerCase()) || lower.startsWith(unitLabel(unit as never, 2).toLowerCase())) {
    return `${qty(n)} ${lower}`;
  }
  return `${qty(n)} ${label} de ${lower}`;
}

function buildInsights(
  plan: Plan,
  c: PlanResult['continuous'],
  integer: PlanResult['integer'],
  current: CurrentComparison | null,
  m: BuiltModel,
  lp: LPSolution,
  rounding: RoundingCheck | null,
): Insight[] {
  const out: Insight[] = [];
  const period = PERIODS[plan.period];
  const isMax = plan.objective === 'max-lucro';
  const produced = c.products.filter((p) => p.quantity > 1e-9);
  const notProduced = c.products.filter((p) => p.quantity <= 1e-9);

  // 1. Recomendação principal (a versão prática, em inteiros, quando existir)
  const practical = integer ?? c;
  const practicalProduced = practical.products.filter((p) => p.quantity > 1e-9);
  const mix = listJoin(practicalProduced.map((p) => units(p.quantity, p.name)));
  out.push({
    kind: 'principal',
    title: 'Recomendação',
    text: isMax
      ? practicalProduced.length === 0
        ? `Com os dados informados, nenhum produto dá lucro: a recomendação é não produzir. Revise preços e custos.`
        : `Com os recursos disponíveis ${period.in}, a combinação que dá o maior lucro é produzir ${mix}. O lucro estimado é de ${formatBRL(practical.objectiveValue)} ${period.per}.`
      : `Para atender às quantidades exigidas, o plano mais barato é produzir ${mix}, com custo total de ${formatBRL(practical.objectiveValue)} ${period.per}.`,
  });

  // 2. Por que essa combinação: rendimento por unidade do principal gargalo
  const bottlenecks = c.resources.filter((r) => r.binding && (r.shadowPrice ?? 0) > 1e-9).sort((a, b) => (b.shadowPrice ?? 0) - (a.shadowPrice ?? 0));
  if (isMax && bottlenecks.length > 0 && produced.length > 0) {
    const r = bottlenecks[0];
    const usage = m.usage.get(r.id)!;
    const ranked = c.products
      .map((p, j) => ({ p, perUnit: usage[j] > 0 ? p.unitMargin / usage[j] : null }))
      .filter((x): x is { p: ProductResult; perUnit: number } => x.perUnit != null && x.p.unitMargin > 0)
      .sort((a, b) => b.perUnit - a.perUnit);
    if (ranked.length >= 2) {
      const u = unitLabel(r.unit as never, 1);
      const parts = ranked.map((x) => `${x.p.name} gera ${formatBRL(x.perUnit)} por ${u}`);
      out.push({
        kind: 'porque',
        title: 'Por que essa combinação',
        text: `${r.name} é o recurso que mais limita o lucro, então vale usá-lo nos produtos que rendem mais por ${u}: ${listJoin(parts)}. Por isso ${ranked[0].p.name} tem prioridade.`,
      });
    }
  }

  // 3. Gargalos (recursos, orçamento, demanda)
  for (const r of c.resources.filter((x) => x.binding)) {
    const sp = r.shadowPrice ?? 0;
    const u = unitLabel(r.unit as never, 1);
    out.push({
      kind: 'gargalo',
      title: `Limite atingido: ${r.name}`,
      text:
        Math.abs(sp) > 1e-9
          ? isMax
            ? `Você usou tudo o que tinha de ${r.name.toLowerCase()}, e isso limita a produção. Cada ${u} a mais aumentaria o lucro em até ${formatBRL(sp)}. Esse valor vale para aumentos pequenos.`
            : `Você usou tudo o que tinha de ${r.name.toLowerCase()}. Cada ${u} a mais reduziria o custo em até ${formatBRL(-sp)}.`
          : `Você usou tudo o que tinha de ${r.name.toLowerCase()}, mas ter mais não mudaria o resultado: outro limite chega antes.`,
    });
  }
  if (c.budget?.binding) {
    const sp = c.budget.shadowPrice ?? 0;
    out.push({
      kind: 'gargalo',
      title: 'O orçamento acabou',
      text:
        isMax && sp > 1e-9
          ? `Todo o dinheiro para produção (${formatBRL(c.budget.available)}) foi usado. Cada R$ 1,00 a mais traria até ${formatBRL(sp)} de lucro, ou seja, cada R$ 100 a mais renderia cerca de ${formatBRL(sp * 100)}.`
          : `Todo o dinheiro para produção (${formatBRL(c.budget.available)}) foi usado.`,
    });
  }
  if (isMax) {
    const atMarket = produced.filter((p) => p.maxSales != null && Math.abs(p.quantity - p.maxSales) < 1e-6);
    for (const p of atMarket) {
      const idx = m.meanings.findIndex((x) => x.kind === 'maxSales' && x.productId === p.id);
      const sp = idx >= 0 ? lp.constraints[idx].shadowPrice : 0;
      out.push({
        kind: 'gargalo',
        title: `Você vende tudo de ${p.name}`,
        text: `A recomendação já produz o máximo que você consegue vender de ${p.name} (${qty(p.maxSales!)} ${period.per}).${
          sp > 1e-9 ? ` Se conseguir vender mais, cada unidade extra aumentaria o lucro em até ${formatBRL(sp)}.` : ''
        }`,
      });
    }
  }

  // 4. Produtos que ficaram de fora
  for (const p of notProduced) {
    const intQty = integer?.products.find((x) => x.id === p.id)?.quantity ?? 0;
    if (intQty > 1e-9) {
      out.push({
        kind: 'fora',
        title: `${p.name}: só para aproveitar sobras`,
        text: `No resultado contínuo, ${p.name} ficaria de fora${
          isMax && p.reducedCost != null && p.reducedCost > 1e-9 ? ` (precisaria lucrar ${formatBRL(p.reducedCost)} a mais por unidade para valer a pena)` : ''
        }. Na versão em unidades inteiras entram ${units(intQty, p.name).replace(` de ${p.name}`, '')}, porque as outras quantidades foram arredondadas para baixo e sobrou espaço nos recursos.`,
      });
      continue;
    }
    out.push({
      kind: 'fora',
      title: `${p.name} não entrou no plano`,
      text:
        isMax && p.unitMargin <= 0
          ? `${p.name} é vendido por ${formatBRL(p.price)} e custa ${formatBRL(p.unitCost)}: cada unidade dá prejuízo.`
          : isMax && p.reducedCost != null && p.reducedCost > 1e-9
            ? `${p.name} dá lucro, mas usa recursos que rendem mais em outros produtos. Ele passaria a valer a pena se lucrasse ${formatBRL(p.reducedCost)} a mais por unidade (por exemplo, com preço de ${formatBRL(p.price + p.reducedCost)}).`
            : `${p.name} não foi necessário para atingir o objetivo.`,
    });
  }

  // 5. Folgas
  const slack = c.resources.filter((r) => !r.binding);
  if (slack.length > 0) {
    out.push({
      kind: 'folga',
      title: 'O que sobra',
      text: `Sobram ${listJoin(slack.map((r) => amountOf(r.remaining, r.unit, r.name)))}. Esses recursos não limitam a produção agora; se comprar menos deles, você gasta menos sem perder ${isMax ? 'lucro' : 'produção'}.`,
    });
  }

  // 6. Múltiplas soluções
  if (c.alternativeOptima) {
    out.push({
      kind: 'alternativas',
      title: 'Há mais de um plano igualmente bom',
      text: `Existe mais de uma combinação com o mesmo ${isMax ? 'lucro' : 'custo'}. A OPTIMA mostra uma delas. Você pode trocar parte da produção entre os produtos sem perder resultado e escolher pelo que for mais prático.`,
    });
  }

  // 7. Inteiros
  if (integer) {
    const diff = integer.objectiveValue - c.objectiveValue;
    const same = Math.abs(diff) < 1e-6;
    out.push({
      kind: 'atencao',
      title: 'Em unidades inteiras',
      text: same
        ? `A recomendação já está em unidades inteiras: não é preciso ajustar nada.`
        : `Como não dá para vender frações de produto, a OPTIMA também calculou a melhor combinação em unidades inteiras: ${listJoin(
            integer.products.filter((p) => p.quantity > 0).map((p) => units(p.quantity, p.name)),
          )}, com ${isMax ? 'lucro' : 'custo'} de ${formatBRL(integer.objectiveValue)} (${formatBRL(Math.abs(diff))} ${diff < 0 ? 'a menos' : 'a mais'} que o resultado contínuo).${roundingNote(rounding, integer.objectiveValue, isMax)}`,
    });
  }

  // 8. Comparação com a situação atual
  if (current) {
    if (current.exceeded.length > 0) {
      out.push({
        kind: 'atual',
        title: 'Confira sua produção atual',
        text: `A produção que você informou usa mais ${listJoin(current.exceeded.map((s) => s.toLowerCase()))} do que o disponível ${period.in}. Confira os dados de produção atual ou de estoque.`,
      });
    } else if (isMax) {
      const best = integer?.objectiveValue ?? c.objectiveValue;
      const gain = best - current.totals.profit;
      out.push({
        kind: 'atual',
        title: 'Comparado com hoje',
        text:
          gain > 0.005
            ? `Hoje, o lucro estimado da sua produção é de ${formatBRL(current.totals.profit)} ${period.per}. Seguindo a recomendação, pode chegar a ${formatBRL(best)}: ${formatBRL(gain)} a mais${
                current.totals.profit > 0 ? ` (+${formatNumber((gain / current.totals.profit) * 100, 0)}%)` : ''
              }.`
            : `Sua produção atual já está muito próxima do melhor resultado possível com esses recursos.`,
      });
    }
  }
  return out;
}
