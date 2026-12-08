/**
 * Estado da aplicação + armazenamento local (localStorage).
 *
 * - Tudo fica APENAS neste navegador, neste aparelho (sem servidor).
 * - Os dados são salvos com um número de versão. Se o formato mudar no
 *   futuro, a função `migrate` converte dados antigos em vez de perdê-los.
 * - Ao carregar, os dados passam pela validação do Zod: um conteúdo
 *   corrompido não quebra a plataforma (volta-se a um plano vazio).
 * - `skipHydration`: as páginas são pré-renderizadas sem dados; os dados
 *   salvos são carregados só no navegador, depois que a página abre
 *   (evita diferenças entre o HTML gerado e o que o usuário vê).
 */
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { examplePlan } from '@/domain/example';
import { newId } from '@/domain/ids';
import type { ScenarioChange } from '@/domain/scenarios';
import { planSchema } from '@/domain/schema';
import { emptyPlan, type Plan, type Product, type Resource } from '@/domain/types';

export const STORAGE_KEY = 'optima:dados';

export interface Calculation {
  plan: Plan;
  at: string;
}

interface PersistedState {
  plan: Plan;
  calculated: Calculation | null;
  scenario: ScenarioChange[];
}

export interface OptimaState extends PersistedState {
  hydrated: boolean;
  updatePlan: (patch: Partial<Omit<Plan, 'resources' | 'products'>>) => void;
  addResource: (r: Omit<Resource, 'id'>) => string;
  updateResource: (id: string, patch: Partial<Resource>) => void;
  removeResource: (id: string) => void;
  addProduct: (p: Omit<Product, 'id'>) => string;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  removeProduct: (id: string) => void;
  calculate: () => void;
  setScenario: (changes: ScenarioChange[]) => void;
  loadExample: () => void;
  replacePlan: (plan: Plan) => void;
  reset: () => void;
}

export const useOptima = create<OptimaState>()(
  persist(
    (set, get) => ({
      plan: emptyPlan(),
      calculated: null,
      scenario: [],
      hydrated: false,

      updatePlan: (patch) => set((s) => ({ plan: ({ ...s.plan, ...patch }) })),

      addResource: (r) => {
        const id = newId('rec');
        set((s) => ({ plan: ({ ...s.plan, resources: [...s.plan.resources, { ...r, id }] }) }));
        return id;
      },
      updateResource: (id, patch) =>
        set((s) => ({
          plan: ({ ...s.plan, resources: s.plan.resources.map((r) => (r.id === id ? { ...r, ...patch, id } : r)) }),
        })),
      removeResource: (id) =>
        set((s) => ({
          plan: ({
            ...s.plan,
            resources: s.plan.resources.filter((r) => r.id !== id),
            // Remove o recurso das receitas para não deixar referências quebradas
            products: s.plan.products.map((p) => ({ ...p, recipe: p.recipe.filter((i) => i.resourceId !== id) })),
          }),
          scenario: s.scenario.filter((c) => !(c.kind === 'resource' && c.resourceId === id)),
        })),

      addProduct: (p) => {
        const id = newId('prod');
        set((s) => ({ plan: ({ ...s.plan, products: [...s.plan.products, { ...p, id }] }) }));
        return id;
      },
      updateProduct: (id, patch) =>
        set((s) => ({
          plan: ({ ...s.plan, products: s.plan.products.map((p) => (p.id === id ? { ...p, ...patch, id } : p)) }),
        })),
      removeProduct: (id) =>
        set((s) => ({
          plan: ({ ...s.plan, products: s.plan.products.filter((p) => p.id !== id) }),
          scenario: s.scenario.filter((c) => !('productId' in c && c.productId === id)),
        })),

      calculate: () => set({ calculated: { plan: structuredClone(get().plan), at: new Date().toISOString() }, scenario: [] }),
      setScenario: (changes) => set({ scenario: changes }),
      loadExample: () => set({ plan: examplePlan(), calculated: null, scenario: [] }),
      replacePlan: (plan) => set({ plan, calculated: null, scenario: [] }),
      reset: () => set({ plan: emptyPlan(), calculated: null, scenario: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): PersistedState => ({ plan: s.plan, calculated: s.calculated, scenario: s.scenario }),
      // Futuras versões do formato: converter aqui (ex.: if (version === 1) {...}).
      migrate: (persisted) => persisted as PersistedState,
      merge: (persisted, current) => {
        const p = persisted as Partial<PersistedState> | undefined;
        const plan = planSchema.safeParse(p?.plan);
        const calc = p?.calculated ? planSchema.safeParse(p.calculated.plan) : null;
        return {
          ...current,
          plan: plan.success ? plan.data : current.plan,
          calculated: calc?.success && p?.calculated ? { plan: calc.data, at: p.calculated.at } : null,
          scenario: Array.isArray(p?.scenario) ? p.scenario : [],
        };
      },
      onRehydrateStorage: () => () => useOptima.setState({ hydrated: true }),
    },
  ),
);

/** Carrega os dados salvos (chamado uma vez, no navegador). */
export function hydrateStore() {
  if (typeof window === 'undefined') return;
  if (!useOptima.getState().hydrated) void useOptima.persist.rehydrate();
}

/** O plano tem algum dado preenchido? */
export function hasData(plan: Plan): boolean {
  return plan.resources.length > 0 || plan.products.length > 0 || plan.businessName.trim() !== '';
}

/** Os dados foram alterados depois do último cálculo? */
export function isStale(plan: Plan, calc: Calculation | null): boolean {
  return calc != null && JSON.stringify(calc.plan) !== JSON.stringify(plan);
}
