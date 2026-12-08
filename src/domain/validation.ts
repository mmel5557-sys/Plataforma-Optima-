/**
 * Revisão dos dados antes do cálculo: encontra informações ausentes,
 * inconsistentes ou incompatíveis e explica cada problema em linguagem
 * simples, apontando onde corrigir.
 */
import { formatNumber } from '@/lib/format';
import { productCost } from './costs';
import { limitingResources, usageMatrix } from './model';
import type { Plan } from './types';
import { unitFamily, unitLabel } from './units';

export type IssueStep = 'negocio' | 'recursos' | 'produtos' | 'vendas' | 'objetivo';

export interface Issue {
  severity: 'erro' | 'aviso';
  step: IssueStep;
  message: string;
}

const isNum = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

export function validatePlan(plan: Plan): Issue[] {
  const issues: Issue[] = [];
  const err = (step: IssueStep, message: string) => issues.push({ severity: 'erro', step, message });
  const warn = (step: IssueStep, message: string) => issues.push({ severity: 'aviso', step, message });
  const resById = new Map(plan.resources.map((r) => [r.id, r]));

  // --- Recursos -------------------------------------------------------------
  for (const r of plan.resources) {
    if (!r.name.trim()) err('recursos', 'Há um recurso sem nome.');
    if (isNum(r.available) && r.available < 0) err('recursos', `A quantidade de "${r.name}" não pode ser negativa.`);
    if (r.available == null) warn('recursos', `"${r.name}" está sem quantidade disponível e não será considerado como limite.`);
    if (isNum(r.price) && r.price < 0) err('recursos', `O preço de "${r.name}" não pode ser negativo.`);
  }
  if (isNum(plan.budget) && plan.budget < 0) err('recursos', 'O orçamento não pode ser negativo.');

  // --- Produtos -------------------------------------------------------------
  if (plan.products.length === 0) err('produtos', 'Cadastre pelo menos um produto.');
  const usage = usageMatrix(plan);
  const limiting = new Set(limitingResources(plan, usage).map((r) => r.id));

  plan.products.forEach((p, j) => {
    const name = p.name.trim() || 'Produto sem nome';
    if (!p.name.trim()) err('produtos', 'Há um produto sem nome.');
    if (!isNum(p.price)) err('produtos', `Informe o preço de venda de "${name}".`);
    else if (p.price < 0) err('produtos', `O preço de "${name}" não pode ser negativo.`);

    const cost = productCost(p, plan.resources);
    if (p.costMode === 'informado') {
      if (!isNum(p.unitCost)) err('produtos', `Informe quanto custa produzir uma unidade de "${name}".`);
      else if (p.unitCost < 0) err('produtos', `O custo de "${name}" não pode ser negativo.`);
    } else {
      if (cost.missingPrices.length > 0) {
        err('recursos', `Para calcular o custo de "${name}", informe o preço de compra de: ${cost.missingPrices.join(', ')}.`);
      }
      if (p.otherCosts < 0) err('produtos', `Os outros custos de "${name}" não podem ser negativos.`);
    }

    for (const item of p.recipe) {
      const r = resById.get(item.resourceId);
      if (!r) err('produtos', `A receita de "${name}" usa um recurso que foi excluído.`);
      else if (unitFamily(item.unit) !== unitFamily(r.unit))
        err('produtos', `Na receita de "${name}", a unidade de "${r.name}" (${item.unit}) não combina com a do estoque (${r.unit}).`);
      if (item.quantity < 0) err('produtos', `A receita de "${name}" tem uma quantidade negativa.`);
    }

    if (isNum(p.price) && isNum(cost.unitCost) && p.price <= cost.unitCost && plan.objective === 'max-lucro') {
      warn('produtos', `"${name}" é vendido por menos do que custa (R$ ${formatNumber(p.price)} × R$ ${formatNumber(cost.unitCost)}). A OPTIMA não vai recomendar produzi-lo, a não ser para atender encomendas.`);
    }
    if (p.recipe.length === 0) warn('produtos', `"${name}" ainda não tem receita: a OPTIMA não sabe quanto ele usa de cada recurso.`);

    // Vendas
    if (isNum(p.maxSales) && p.maxSales < 0) err('vendas', `As vendas máximas de "${name}" não podem ser negativas.`);
    if (isNum(p.minOrders) && p.minOrders < 0) err('vendas', `As encomendas de "${name}" não podem ser negativas.`);
    if (isNum(p.minOrders) && isNum(p.maxSales) && p.minOrders > p.maxSales)
      err('vendas', `As encomendas de "${name}" (${formatNumber(p.minOrders)}) são maiores que o máximo que você vende (${formatNumber(p.maxSales)}).`);
    if (isNum(p.currentProduction) && p.currentProduction < 0) err('vendas', `A produção atual de "${name}" não pode ser negativa.`);

    // Produção sem nenhum limite → lucro "infinito"
    const margin = isNum(p.price) && isNum(cost.unitCost) ? p.price - cost.unitCost : 0;
    const usesLimited = [...limiting].some((id) => usage.get(id)![j] > 0);
    const costLimitedByBudget = isNum(plan.budget) && isNum(cost.unitCost) && cost.unitCost > 0;
    if (plan.objective === 'max-lucro' && margin > 0 && !usesLimited && !isNum(p.maxSales) && !costLimitedByBudget) {
      err('vendas', `Nada limita a produção de "${name}": informe quanto você consegue vender no período ou ligue a receita a um recurso com quantidade disponível.`);
    }
  });

  // --- Objetivo ---------------------------------------------------------------
  if (plan.objective === 'min-custo' && !plan.products.some((p) => isNum(p.minOrders) && p.minOrders > 0)) {
    err('objetivo', 'Para gastar o mínimo possível, informe pelo menos uma quantidade que precisa ser produzida (encomendas). Sem isso, a resposta seria "não produza nada".');
  }

  // --- Incompatibilidades: encomendas exigem mais do que existe -------------
  const mins = plan.products.map((p) => (isNum(p.minOrders) ? p.minOrders : 0));
  if (mins.some((v) => v > 0)) {
    for (const r of plan.resources) {
      if (!isNum(r.available)) continue;
      const need = usage.get(r.id)!.reduce((s, a, j) => s + a * mins[j], 0);
      if (need > r.available + 1e-9) {
        err('vendas', `Só as encomendas já precisam de ${formatNumber(need)} ${unitLabel(r.unit, need)} de "${r.name}", mas você tem ${formatNumber(r.available)}.`);
      }
    }
    if (isNum(plan.budget)) {
      const costNeed = plan.products.reduce((s, p, j) => s + (productCost(p, plan.resources).unitCost ?? 0) * mins[j], 0);
      if (costNeed > plan.budget + 1e-9) err('vendas', `Só as encomendas custam R$ ${formatNumber(costNeed)}, acima do orçamento de R$ ${formatNumber(plan.budget)}.`);
    }
  }

  return issues;
}

export const hasBlockingIssues = (issues: Issue[]) => issues.some((i) => i.severity === 'erro');
