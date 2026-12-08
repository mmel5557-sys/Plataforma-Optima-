/**
 * Construtor do modelo: transforma os dados do negócio em um modelo de
 * Programação Linear.
 *
 *   Variáveis de decisão: x_j = unidades do produto j no período
 *
 *   max  Σ (preço_j − custo_j) · x_j          (objetivo "max-lucro")
 *   min  Σ custo_j · x_j                      (objetivo "min-custo")
 *
 *   s.a. Σ consumo_ij · x_j ≤ disponível_i   (cada recurso com quantidade informada)
 *        Σ custo_j · x_j    ≤ orçamento      (se informado)
 *        x_j ≤ vendas_máx_j                   (se informado)
 *        x_j ≥ encomendas_j                   (se informado)
 *        x_j ≥ 0                              (não negatividade)
 */
import type { LinearProgram, LPConstraint } from '@/optimization/types';
import { planCosts } from './costs';
import type { Plan, Product, Resource } from './types';
import { convert, unitFamily } from './units';

export type ConstraintMeaning =
  | { kind: 'resource'; resourceId: string }
  | { kind: 'budget' }
  | { kind: 'maxSales'; productId: string }
  | { kind: 'minOrders'; productId: string };

export interface BuiltModel {
  lp: LinearProgram;
  meanings: ConstraintMeaning[];
  products: Product[];
  unitCosts: number[];
  prices: number[];
  /** Matriz de consumo: consumption[i][j] = quanto o produto j usa do recurso i (na unidade do recurso). */
  usage: Map<string, number[]>;
}

/** Consumo de cada recurso por produto, já convertido para a unidade do recurso. */
export function usageMatrix(plan: Plan): Map<string, number[]> {
  const usage = new Map<string, number[]>();
  for (const r of plan.resources) usage.set(r.id, plan.products.map(() => 0));
  const byId = new Map(plan.resources.map((r) => [r.id, r]));
  plan.products.forEach((p, j) => {
    for (const item of p.recipe) {
      const r = byId.get(item.resourceId);
      // Unidade incompatível (ex.: kg numa receita de horas) é apontada na revisão.
      if (!r || !(item.quantity > 0) || unitFamily(item.unit) !== unitFamily(r.unit)) continue;
      usage.get(r.id)![j] += convert(item.quantity, item.unit, r.unit);
    }
  });
  return usage;
}

/** Recursos que de fato limitam: quantidade informada e usados por algum produto. */
export function limitingResources(plan: Plan, usage = usageMatrix(plan)): Resource[] {
  return plan.resources.filter((r) => r.available != null && usage.get(r.id)!.some((v) => v > 0));
}

/** Supõe dados já validados (ver validation.ts). */
export function buildModel(plan: Plan): BuiltModel {
  const costs = planCosts(plan);
  const products = plan.products;
  const unitCosts = products.map((p) => costs.get(p.id)!.unitCost ?? 0);
  const prices = products.map((p) => p.price ?? 0);
  const usage = usageMatrix(plan);

  const constraints: LPConstraint[] = [];
  const meanings: ConstraintMeaning[] = [];
  const unitRow = (j: number) => products.map((_, k) => (k === j ? 1 : 0));

  for (const r of limitingResources(plan, usage)) {
    constraints.push({ id: `rec-${r.id}`, name: r.name, coefficients: usage.get(r.id)!, type: '<=', rhs: r.available! });
    meanings.push({ kind: 'resource', resourceId: r.id });
  }
  if (plan.budget != null) {
    constraints.push({ id: 'orcamento', name: 'Orçamento', coefficients: unitCosts, type: '<=', rhs: plan.budget });
    meanings.push({ kind: 'budget' });
  }
  products.forEach((p, j) => {
    if (p.maxSales != null) {
      constraints.push({ id: `max-${p.id}`, name: `Vendas máximas: ${p.name}`, coefficients: unitRow(j), type: '<=', rhs: p.maxSales });
      meanings.push({ kind: 'maxSales', productId: p.id });
    }
    if (p.minOrders != null && p.minOrders > 0) {
      constraints.push({ id: `min-${p.id}`, name: `Encomendas: ${p.name}`, coefficients: unitRow(j), type: '>=', rhs: p.minOrders });
      meanings.push({ kind: 'minOrders', productId: p.id });
    }
  });

  const lp: LinearProgram = {
    sense: plan.objective === 'max-lucro' ? 'max' : 'min',
    variables: products.map((p, j) => ({ id: p.id, name: `x${j + 1}`, integer: p.wholeUnits })),
    objective: plan.objective === 'max-lucro' ? products.map((_, j) => prices[j] - unitCosts[j]) : unitCosts,
    constraints,
  };
  return { lp, meanings, products, unitCosts, prices, usage };
}

/** Texto do modelo em notação matemática (para a seção "ver o modelo"). */
export function describeModel(m: BuiltModel, fmt: (n: number) => string): { objective: string; constraints: string[]; nonNegativity: string; legend: string[] } {
  const term = (coefs: number[]) =>
    coefs
      .map((c, j) => ({ c, j }))
      .filter(({ c }) => c !== 0)
      .map(({ c, j }, k) => `${k === 0 ? (c < 0 ? '−' : '') : c < 0 ? ' − ' : ' + '}${fmt(Math.abs(c))}·x${j + 1}`)
      .join('') || '0';
  const sym = { '<=': '≤', '>=': '≥', '=': '=' } as const;
  return {
    objective: `${m.lp.sense === 'max' ? 'Maximizar' : 'Minimizar'} Z = ${term(m.lp.objective)}`,
    constraints: m.lp.constraints.map((c) => `${c.name}: ${term(c.coefficients)} ${sym[c.type]} ${fmt(c.rhs)}`),
    nonNegativity: `${m.products.map((_, j) => `x${j + 1}`).join(', ')} ≥ 0`,
    legend: m.products.map((p, j) => `x${j + 1} = unidades de ${p.name}`),
  };
}
