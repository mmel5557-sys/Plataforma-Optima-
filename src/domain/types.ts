/**
 * Dados do negócio, como o empreendedor os informa.
 * Nada aqui fala de "variáveis" ou "restrições": a tradução para o modelo
 * matemático acontece em `model.ts`.
 */

export type PeriodId = 'dia' | 'semana' | 'quinzena' | 'mes';

export type ResourceKind = 'ingrediente' | 'embalagem' | 'trabalho' | 'equipamento' | 'outro';

/** Unidades aceitas. Cada uma pertence a uma "família" (ver units.ts). */
export type UnitCode = 'kg' | 'g' | 'L' | 'ml' | 'un' | 'h' | 'min';

export interface Resource {
  id: string;
  name: string;
  kind: ResourceKind;
  /** Unidade em que a disponibilidade é informada (ex.: kg). */
  unit: UnitCode;
  /** Quanto há disponível no período. null = não informado (não limita). */
  available: number | null;
  /** Preço de compra opcional: `price` reais por `priceQuantity` `unit`. */
  price: number | null;
  priceQuantity: number;
}

export interface RecipeItem {
  resourceId: string;
  /** Quanto deste recurso vai em UMA unidade do produto. */
  quantity: number;
  /** Unidade da quantidade (pode diferir da do recurso: g × kg). */
  unit: UnitCode;
}

export type CostMode = 'informado' | 'calculado';

export interface Product {
  id: string;
  name: string;
  description: string;
  /** Preço de venda por unidade (R$). */
  price: number | null;
  costMode: CostMode;
  /** Custo variável unitário informado pelo MEI (R$), usado em costMode "informado". */
  unitCost: number | null;
  /** Outros custos por unidade (gás, energia…), somados no modo "calculado". */
  otherCosts: number;
  recipe: RecipeItem[];
  /** Máximo que consegue vender no período. null = sem limite informado. */
  maxSales: number | null;
  /** Encomendas fechadas: mínimo a produzir. null/0 = sem mínimo. */
  minOrders: number | null;
  /** Quanto produz hoje (opcional, para comparar). */
  currentProduction: number | null;
  /** Vendido apenas em unidades inteiras (bolo, pote…). */
  wholeUnits: boolean;
}

export type Objective = 'max-lucro' | 'min-custo';

export interface Plan {
  version: 1;
  businessName: string;
  period: PeriodId;
  resources: Resource[];
  products: Product[];
  /** Dinheiro disponível para os custos variáveis no período. */
  budget: number | null;
  objective: Objective;
  /** Dados demonstrativos fictícios (exemplo). */
  isExample: boolean;
}

export function emptyPlan(): Plan {
  return {
    version: 1,
    businessName: '',
    period: 'semana',
    resources: [],
    products: [],
    budget: null,
    objective: 'max-lucro',
    isExample: false,
  };
}
