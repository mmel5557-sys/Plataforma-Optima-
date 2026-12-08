/**
 * Exemplo ILUSTRATIVO da página inicial, com DADOS FICTÍCIOS.
 * O resultado exibido não é inventado: o modelo abaixo é resolvido de
 * verdade pelo Simplex da OPTIMA. Apenas os dados de entrada são fictícios.
 */
import { solveLP } from '@/optimization/simplex';
import type { LinearProgram } from '@/optimization/types';

export const HERO_PRODUCTS = [
  { id: 'brigadeiro', name: 'Brigadeiro gourmet', price: 3.5, cost: 1.4, chocolateKg: 0.012, hours: 0.05, maxSales: 200 },
  { id: 'bolo', name: 'Bolo de pote', price: 12, cost: 5.2, chocolateKg: 0.04, hours: 0.2, maxSales: 60 },
  { id: 'cookie', name: 'Cookie recheado', price: 6, cost: 2.6, chocolateKg: 0.03, hours: 0.08, maxSales: 80 },
];
export const HERO_RESOURCES = { chocolateKg: 3, hours: 20 };

export function solveHeroExample() {
  const lp: LinearProgram = {
    sense: 'max',
    variables: HERO_PRODUCTS.map((p) => ({ id: p.id, name: p.name })),
    objective: HERO_PRODUCTS.map((p) => p.price - p.cost),
    constraints: [
      { id: 'chocolate', name: 'Chocolate', coefficients: HERO_PRODUCTS.map((p) => p.chocolateKg), type: '<=', rhs: HERO_RESOURCES.chocolateKg },
      { id: 'horas', name: 'Horas de trabalho', coefficients: HERO_PRODUCTS.map((p) => p.hours), type: '<=', rhs: HERO_RESOURCES.hours },
      ...HERO_PRODUCTS.map((p, j) => ({
        id: `max-${p.id}`,
        name: `Vendas de ${p.name}`,
        coefficients: HERO_PRODUCTS.map((_, k) => (k === j ? 1 : 0)),
        type: '<=' as const,
        rhs: p.maxSales,
      })),
    ],
  };
  return solveLP(lp);
}
