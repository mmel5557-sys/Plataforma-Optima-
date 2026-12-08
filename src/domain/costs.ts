import type { Plan, Product, Resource } from './types';
import { convert, unitFamily } from './units';

export interface CostBreakdownItem {
  resourceId: string;
  name: string;
  cost: number;
}

export interface ProductCost {
  /** Custo variável por unidade usado no cálculo (null se não houver). */
  unitCost: number | null;
  /** Detalhamento por insumo (apenas no modo "calculado"). */
  breakdown: CostBreakdownItem[];
  /** Insumos da receita sem preço de compra (modo "calculado"). */
  missingPrices: string[];
}

/** Preço de 1 unidade (na unidade do recurso), ou null. */
export function resourceUnitPrice(r: Resource): number | null {
  if (r.price == null || !(r.priceQuantity > 0)) return null;
  return r.price / r.priceQuantity;
}

/**
 * Custo variável unitário do produto.
 * - "informado": o valor digitado pelo empreendedor (como prevê o PFC).
 * - "calculado": soma de (quantidade na receita × preço do insumo) + outros custos.
 */
export function productCost(p: Product, resources: Resource[]): ProductCost {
  if (p.costMode === 'informado') {
    return { unitCost: p.unitCost, breakdown: [], missingPrices: [] };
  }
  const byId = new Map(resources.map((r) => [r.id, r]));
  const breakdown: CostBreakdownItem[] = [];
  const missingPrices: string[] = [];
  for (const item of p.recipe) {
    const r = byId.get(item.resourceId);
    if (!r || r.kind === 'trabalho' || r.kind === 'equipamento' || unitFamily(item.unit) !== unitFamily(r.unit)) continue;
    const unitPrice = resourceUnitPrice(r);
    if (unitPrice == null) {
      missingPrices.push(r.name);
      continue;
    }
    breakdown.push({ resourceId: r.id, name: r.name, cost: convert(item.quantity, item.unit, r.unit) * unitPrice });
  }
  const total = breakdown.reduce((s, b) => s + b.cost, 0) + (p.otherCosts || 0);
  return { unitCost: round(total, 4), breakdown, missingPrices };
}

export function planCosts(plan: Plan): Map<string, ProductCost> {
  return new Map(plan.products.map((p) => [p.id, productCost(p, plan.resources)]));
}

function round(v: number, d: number) {
  const f = 10 ** d;
  return Math.round(v * f) / f;
}
