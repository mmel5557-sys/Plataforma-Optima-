import { beforeEach, describe, expect, it, vi } from 'vitest';

// Armazenamento em memória que imita o localStorage do navegador
class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
  clear() {
    this.data.clear();
  }
}

async function freshStore() {
  vi.resetModules();
  return import('./store');
}

describe('armazenamento local', () => {
  beforeEach(() => {
    const storage = new MemoryStorage();
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', { localStorage: storage });
  });

  it('salva e recupera os dados ao "voltar" à plataforma', async () => {
    const a = await freshStore();
    await a.useOptima.persist.rehydrate();
    const id = a.useOptima.getState().addResource({ name: 'Farinha', kind: 'ingrediente', unit: 'kg', available: 5, price: 6, priceQuantity: 1 });
    a.useOptima.getState().updatePlan({ businessName: 'Doces da Rua', period: 'mes' });

    // Simula fechar e abrir o navegador: novo módulo, mesmo localStorage
    const b = await freshStore();
    expect(b.useOptima.getState().plan.resources).toEqual([]);
    await b.useOptima.persist.rehydrate();
    const plan = b.useOptima.getState().plan;
    expect(plan.businessName).toBe('Doces da Rua');
    expect(plan.period).toBe('mes');
    expect(plan.resources[0]).toMatchObject({ id, name: 'Farinha', available: 5 });
    expect(b.useOptima.getState().hydrated).toBe(true);
  });

  it('dados corrompidos não quebram a plataforma', async () => {
    localStorage.setItem('optima:dados', JSON.stringify({ state: { plan: { version: 1, products: 'x' } }, version: 1 }));
    const s = await freshStore();
    await s.useOptima.persist.rehydrate();
    expect(s.useOptima.getState().plan.products).toEqual([]);
  });

  it('excluir um recurso remove-o das receitas', async () => {
    const s = await freshStore();
    await s.useOptima.persist.rehydrate();
    s.useOptima.getState().loadExample();
    s.useOptima.getState().removeResource('ex-chocolate');
    const recipes = s.useOptima.getState().plan.products.flatMap((p) => p.recipe);
    expect(recipes.some((i) => i.resourceId === 'ex-chocolate')).toBe(false);
  });

  it('detecta alterações feitas depois do cálculo', async () => {
    const s = await freshStore();
    await s.useOptima.persist.rehydrate();
    s.useOptima.getState().loadExample();
    s.useOptima.getState().calculate();
    const st = () => s.useOptima.getState();
    expect(s.isStale(st().plan, st().calculated)).toBe(false);
    st().updateProduct('ex-bolo', { price: 13 });
    expect(s.isStale(st().plan, st().calculated)).toBe(true);
  });
});
