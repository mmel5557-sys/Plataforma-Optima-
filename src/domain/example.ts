/**
 * EXEMPLO DEMONSTRATIVO — DADOS FICTÍCIOS.
 * Uma confeitaria inventada para conhecer a plataforma. Os valores são
 * plausíveis, mas não vêm de nenhum negócio real (nem do estudo de caso do PFC).
 */
import type { Plan, Product, RecipeItem, Resource } from './types';

const R = (id: string, name: string, kind: Resource['kind'], unit: Resource['unit'], available: number, price: number | null, priceQuantity = 1): Resource => ({
  id,
  name,
  kind,
  unit,
  available,
  price,
  priceQuantity,
});

const item = (resourceId: string, quantity: number, unit: RecipeItem['unit']): RecipeItem => ({ resourceId, quantity, unit });

const P = (p: Partial<Product> & Pick<Product, 'id' | 'name' | 'price' | 'recipe'>): Product => ({
  description: '',
  costMode: 'calculado',
  unitCost: null,
  otherCosts: 0,
  maxSales: null,
  minOrders: null,
  currentProduction: null,
  wholeUnits: true,
  ...p,
});

export function examplePlan(): Plan {
  return {
    version: 1,
    businessName: 'Confeitaria Exemplo (fictícia)',
    period: 'semana',
    budget: null,
    objective: 'max-lucro',
    isExample: true,
    resources: [
      R('ex-chocolate', 'Chocolate', 'ingrediente', 'kg', 3.2, 48),
      R('ex-leite', 'Leite condensado', 'ingrediente', 'un', 15, 7.5),
      R('ex-farinha', 'Farinha de trigo', 'ingrediente', 'kg', 5, 6),
      R('ex-manteiga', 'Manteiga', 'ingrediente', 'kg', 2, 45),
      R('ex-ovos', 'Ovos', 'ingrediente', 'un', 60, 24, 30),
      R('ex-embalagem', 'Embalagens', 'embalagem', 'un', 300, 0.4),
      R('ex-horas', 'Horas de trabalho', 'trabalho', 'h', 25, null),
      R('ex-forno', 'Forno', 'equipamento', 'h', 10, null),
    ],
    products: [
      P({
        id: 'ex-brigadeiro',
        name: 'Brigadeiro gourmet',
        description: 'Unidade de 20 g',
        price: 3.5,
        otherCosts: 0.1,
        maxSales: 250,
        minOrders: 50,
        currentProduction: 150,
        recipe: [item('ex-leite', 0.05, 'un'), item('ex-chocolate', 8, 'g'), item('ex-manteiga', 2, 'g'), item('ex-embalagem', 1, 'un'), item('ex-horas', 1.5, 'min')],
      }),
      P({
        id: 'ex-bolo',
        name: 'Bolo de pote',
        description: 'Pote de 250 ml',
        price: 12,
        otherCosts: 0.3,
        maxSales: 60,
        currentProduction: 20,
        recipe: [item('ex-chocolate', 30, 'g'), item('ex-leite', 0.25, 'un'), item('ex-farinha', 40, 'g'), item('ex-ovos', 0.5, 'un'), item('ex-manteiga', 15, 'g'), item('ex-embalagem', 1, 'un'), item('ex-horas', 8, 'min'), item('ex-forno', 3, 'min')],
      }),
      P({
        id: 'ex-brownie',
        name: 'Brownie',
        price: 8,
        otherCosts: 0.2,
        maxSales: 80,
        currentProduction: 20,
        recipe: [item('ex-chocolate', 35, 'g'), item('ex-farinha', 25, 'g'), item('ex-manteiga', 20, 'g'), item('ex-ovos', 0.5, 'un'), item('ex-embalagem', 1, 'un'), item('ex-horas', 5, 'min'), item('ex-forno', 4, 'min')],
      }),
      P({
        id: 'ex-cookie',
        name: 'Cookie recheado',
        price: 6,
        otherCosts: 0.15,
        maxSales: 100,
        currentProduction: 20,
        recipe: [item('ex-chocolate', 20, 'g'), item('ex-farinha', 45, 'g'), item('ex-manteiga', 20, 'g'), item('ex-ovos', 0.3, 'un'), item('ex-embalagem', 1, 'un'), item('ex-horas', 4, 'min'), item('ex-forno', 3, 'min')],
      }),
    ],
  };
}
