/**
 * Simulação de cenários ("E se…?"): aplica mudanças a uma CÓPIA do plano,
 * recalcula e compara com o original. O cadastro do empreendedor nunca é
 * alterado pela simulação.
 */
import type { PlanResult } from './analysis';
import type { Plan } from './types';

export type ScenarioChange =
  | { kind: 'resource'; resourceId: string; value: number }
  | { kind: 'budget'; value: number | null }
  | { kind: 'price'; productId: string; value: number }
  | { kind: 'cost'; productId: string; value: number }
  | { kind: 'maxSales'; productId: string; value: number | null }
  | { kind: 'minOrders'; productId: string; value: number | null };

export function applyChanges(plan: Plan, changes: ScenarioChange[]): Plan {
  const next: Plan = structuredClone(plan);
  for (const c of changes) {
    if (c.kind === 'budget') next.budget = c.value;
    else if (c.kind === 'resource') {
      const r = next.resources.find((x) => x.id === c.resourceId);
      if (r) r.available = c.value;
    } else {
      const p = next.products.find((x) => x.id === c.productId);
      if (!p) continue;
      if (c.kind === 'price') p.price = c.value;
      if (c.kind === 'cost') {
        p.costMode = 'informado';
        p.unitCost = c.value;
      }
      if (c.kind === 'maxSales') p.maxSales = c.value;
      if (c.kind === 'minOrders') p.minOrders = c.value;
    }
  }
  return next;
}

export interface Delta {
  id: string;
  name: string;
  before: number;
  after: number;
  delta: number;
}

export interface ScenarioComparison {
  objective: Delta;
  revenue: Delta;
  cost: Delta;
  products: Delta[];
  resources: Delta[];
  summary: string[];
}

const d = (id: string, name: string, before: number, after: number): Delta => ({
  id,
  name,
  before,
  after,
  delta: Math.round((after - before) * 1e6) / 1e6,
});

/** Compara dois resultados (usa a solução inteira quando existir: é a recomendação prática). */
export function compareResults(base: PlanResult, next: PlanResult, fmtMoney: (n: number) => string, fmtQty: (n: number) => string): ScenarioComparison {
  const pick = (r: PlanResult) => r.integer ?? r.continuous;
  const a = pick(base);
  const b = pick(next);
  const isMax = base.objective === 'max-lucro';

  const products = a.products.map((p) => {
    const q = b.products.find((x) => x.id === p.id)?.quantity ?? 0;
    return d(p.id, p.name, p.quantity, q);
  });
  const resources = a.resources.map((r) => {
    const used = b.resources.find((x) => x.id === r.id)?.used ?? 0;
    return d(r.id, r.name, r.used, used);
  });

  const objective = d('objetivo', isMax ? 'Lucro' : 'Custo', a.objectiveValue, b.objectiveValue);
  const summary: string[] = [];
  const better = isMax ? objective.delta > 0 : objective.delta < 0;
  if (Math.abs(objective.delta) < 0.005) summary.push(`O ${isMax ? 'lucro' : 'custo'} não muda com essa alteração.`);
  else
    summary.push(
      `O ${isMax ? 'lucro' : 'custo'} ${objective.delta > 0 ? 'sobe' : 'cai'} de ${fmtMoney(objective.before)} para ${fmtMoney(objective.after)} (${objective.delta > 0 ? '+' : '−'}${fmtMoney(Math.abs(objective.delta))}): ${better ? 'melhora' : 'piora'} para o negócio.`,
    );
  for (const p of products.filter((x) => Math.abs(x.delta) > 1e-6)) {
    summary.push(`${p.name}: de ${fmtQty(p.before)} para ${fmtQty(p.after)} unidades (${p.delta > 0 ? '+' : '−'}${fmtQty(Math.abs(p.delta))}).`);
  }
  if (products.every((x) => Math.abs(x.delta) <= 1e-6)) summary.push('A quantidade recomendada de cada produto continua a mesma.');

  return {
    objective,
    revenue: d('receita', 'Receita', a.totals.revenue, b.totals.revenue),
    cost: d('custo', 'Custos variáveis', a.totals.cost, b.totals.cost),
    products,
    resources,
    summary,
  };
}
