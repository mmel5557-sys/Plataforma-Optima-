import { describe, expect, it } from 'vitest';
import { productCost } from './costs';
import { runPlan } from './engine';
import { examplePlan } from './example';
import { buildModel, describeModel } from './model';
import { applyChanges, compareResults } from './scenarios';
import { makeBackup, parseBackup } from './schema';
import { emptyPlan, type Plan, type Product, type Resource } from './types';
import { convert } from './units';
import { validatePlan } from './validation';

// ---------------------------------------------------------------------------
// Auxiliares para montar planos pequenos nos testes

const res = (id: string, unit: Resource['unit'], available: number | null, price: number | null = null): Resource => ({
  id,
  name: id,
  kind: 'ingrediente',
  unit,
  available,
  price,
  priceQuantity: 1,
});

const prod = (p: Partial<Product> & Pick<Product, 'id'>): Product => ({
  name: p.id,
  description: '',
  price: 10,
  costMode: 'informado',
  unitCost: 4,
  otherCosts: 0,
  recipe: [],
  maxSales: null,
  minOrders: null,
  currentProduction: null,
  wholeUnits: false,
  ...p,
});

const plan = (p: Partial<Plan>): Plan => ({ ...emptyPlan(), ...p });
const fmt = (n: number) => String(Math.round(n * 100) / 100);

describe('unidades', () => {
  it('converte dentro da mesma família', () => {
    expect(convert(250, 'g', 'kg')).toBe(0.25);
    expect(convert(1.5, 'L', 'ml')).toBe(1500);
    expect(convert(90, 'min', 'h')).toBe(1.5);
  });
  it('recusa conversão entre famílias diferentes', () => {
    expect(() => convert(1, 'kg', 'h')).toThrow();
  });
});

describe('custo variável unitário', () => {
  it('usa o valor informado (modo previsto no PFC)', () => {
    expect(productCost(prod({ id: 'a', unitCost: 4.5 }), []).unitCost).toBe(4.5);
  });

  it('calcula pela receita, convertendo unidades e somando outros custos', () => {
    const resources = [res('chocolate', 'kg', 3, 50), { ...res('ovos', 'un', 30, 24), priceQuantity: 30 }];
    const p = prod({
      id: 'bolo',
      costMode: 'calculado',
      otherCosts: 0.3,
      recipe: [
        { resourceId: 'chocolate', quantity: 40, unit: 'g' }, // 0,04 kg × 50 = 2,00
        { resourceId: 'ovos', quantity: 2, unit: 'un' }, // 2 × 0,80 = 1,60
      ],
    });
    const c = productCost(p, resources);
    expect(c.unitCost).toBe(3.9);
    expect(c.breakdown.map((b) => b.cost)).toEqual([2, 1.6]);
  });

  it('custo do brigadeiro do exemplo confere com a conta manual', () => {
    // leite 0,05 × 7,50 + chocolate 0,008 × 48 + manteiga 0,002 × 45 + embalagem 0,40 + outros 0,10
    const ex = examplePlan();
    const brig = ex.products.find((p) => p.id === 'ex-brigadeiro')!;
    expect(productCost(brig, ex.resources).unitCost).toBeCloseTo(0.375 + 0.384 + 0.09 + 0.4 + 0.1, 10);
  });
});

describe('construção do modelo', () => {
  it('gera função objetivo, restrições e conversões corretas', () => {
    const p = plan({
      resources: [res('farinha', 'kg', 5), res('horas', 'h', 20), res('sem-limite', 'kg', null)],
      products: [
        prod({ id: 'pao', price: 8, unitCost: 3, maxSales: 50, recipe: [{ resourceId: 'farinha', quantity: 200, unit: 'g' }, { resourceId: 'horas', quantity: 6, unit: 'min' }] }),
        prod({ id: 'bolo', price: 20, unitCost: 9, minOrders: 3, recipe: [{ resourceId: 'farinha', quantity: 0.5, unit: 'kg' }, { resourceId: 'sem-limite', quantity: 1, unit: 'kg' }] }),
      ],
      budget: 300,
    });
    const m = buildModel(p);
    expect(m.lp.sense).toBe('max');
    expect(m.lp.objective).toEqual([5, 11]);
    const byId = Object.fromEntries(m.lp.constraints.map((c) => [c.id, c]));
    expect(byId['rec-farinha'].coefficients).toEqual([0.2, 0.5]);
    expect(byId['rec-farinha'].rhs).toBe(5);
    expect(byId['rec-horas'].coefficients).toEqual([0.1, 0]);
    expect(byId['rec-sem-limite']).toBeUndefined(); // sem quantidade: não limita
    expect(byId['orcamento'].coefficients).toEqual([3, 9]);
    expect(byId['max-pao']).toMatchObject({ type: '<=', rhs: 50 });
    expect(byId['min-bolo']).toMatchObject({ type: '>=', rhs: 3 });

    const text = describeModel(m, fmt);
    expect(text.objective).toBe('Maximizar Z = 5·x1 + 11·x2');
    expect(text.nonNegativity).toBe('x1, x2 ≥ 0');
  });

  it('minimização usa o custo como função objetivo', () => {
    const m = buildModel(plan({ objective: 'min-custo', products: [prod({ id: 'a', unitCost: 2, minOrders: 5 })] }));
    expect(m.lp.sense).toBe('min');
    expect(m.lp.objective).toEqual([2]);
  });
});

describe('revisão dos dados', () => {
  const messages = (p: Plan) => validatePlan(p).map((i) => `${i.severity}: ${i.message}`);

  it('exige ao menos um produto', () => {
    expect(messages(plan({}))).toContain('erro: Cadastre pelo menos um produto.');
  });

  it('aponta preço e custo ausentes', () => {
    const m = messages(plan({ products: [prod({ id: 'a', price: null, unitCost: null, maxSales: 10 })] }));
    expect(m).toContain('erro: Informe o preço de venda de "a".');
    expect(m).toContain('erro: Informe quanto custa produzir uma unidade de "a".');
  });

  it('detecta produção sem nenhum limite (problema ilimitado)', () => {
    const m = messages(plan({ products: [prod({ id: 'a' })] }));
    expect(m.some((x) => x.startsWith('erro: Nada limita a produção de "a"'))).toBe(true);
  });

  it('minimizar custo exige quantidade mínima', () => {
    const m = messages(plan({ objective: 'min-custo', products: [prod({ id: 'a', maxSales: 10 })] }));
    expect(m.some((x) => x.includes('informe pelo menos uma quantidade que precisa ser produzida'))).toBe(true);
  });

  it('encomendas maiores que o estoque são apontadas antes do cálculo', () => {
    const m = messages(
      plan({
        resources: [res('chocolate', 'kg', 1)],
        products: [prod({ id: 'bolo', minOrders: 30, recipe: [{ resourceId: 'chocolate', quantity: 50, unit: 'g' }] })],
      }),
    );
    expect(m).toContain('erro: Só as encomendas já precisam de 1,5 kg de "chocolate", mas você tem 1.');
  });

  it('avisa sobre produto com prejuízo e unidade incompatível', () => {
    const m = messages(
      plan({
        resources: [res('horas', 'h', 10)],
        products: [prod({ id: 'a', price: 3, unitCost: 5, maxSales: 5, recipe: [{ resourceId: 'horas', quantity: 1, unit: 'kg' }] })],
      }),
    );
    expect(m.some((x) => x.startsWith('aviso: "a" é vendido por menos do que custa'))).toBe(true);
    expect(m.some((x) => x.includes('não combina com a do estoque'))).toBe(true);
  });

  it('o exemplo demonstrativo não tem erros', () => {
    expect(validatePlan(examplePlan()).filter((i) => i.severity === 'erro')).toEqual([]);
  });
});

describe('cálculo completo (engine)', () => {
  it('exemplo da página inicial: mesmo resultado conferido à mão', () => {
    // Ver features/landing/heroExample.test.ts: 200 brigadeiros, 15 bolos, lucro 522.
    const p = plan({
      resources: [res('chocolate', 'kg', 3), { ...res('horas', 'h', 20), name: 'Horas de trabalho', kind: 'trabalho' }],
      products: [
        prod({ id: 'brig', name: 'Brigadeiro', price: 3.5, unitCost: 1.4, maxSales: 200, recipe: [{ resourceId: 'chocolate', quantity: 12, unit: 'g' }, { resourceId: 'horas', quantity: 3, unit: 'min' }] }),
        prod({ id: 'bolo', name: 'Bolo', price: 12, unitCost: 5.2, maxSales: 60, recipe: [{ resourceId: 'chocolate', quantity: 40, unit: 'g' }, { resourceId: 'horas', quantity: 12, unit: 'min' }] }),
        prod({ id: 'cookie', name: 'Cookie', price: 6, unitCost: 2.6, maxSales: 80, recipe: [{ resourceId: 'chocolate', quantity: 30, unit: 'g' }, { resourceId: 'horas', quantity: 4.8, unit: 'min' }] }),
      ],
    });
    const out = runPlan(p);
    expect(out.kind).toBe('ok');
    if (out.kind !== 'ok') return;
    const r = out.result;
    expect(r.continuous.products.map((x) => x.quantity)).toEqual([200, 15, 0]);
    expect(r.continuous.objectiveValue).toBe(522);
    expect(r.continuous.totals).toMatchObject({ revenue: 880, cost: 358, profit: 522 });

    const choc = r.continuous.resources.find((x) => x.id === 'chocolate')!;
    expect(choc).toMatchObject({ used: 3, remaining: 0, binding: true, shadowPrice: 170 });
    const horas = r.continuous.resources.find((x) => x.id === 'horas')!;
    expect(horas.remaining).toBe(7);

    // Os textos citam os números reais do modelo
    const all = r.insights.map((i) => i.text).join(' ').replace(/\u00a0/g, ' ');
    expect(all).toContain('R$ 522,00');
    expect(all).toContain('R$ 170,00'); // preço-sombra do chocolate
    expect(all).toContain('7 horas de trabalho'); // sobra
    expect(r.insights.find((i) => i.kind === 'fora')?.title).toBe('Cookie não entrou no plano');
  });

  it('exemplo demonstrativo: inteiros diferem do contínuo e arredondar perde lucro', () => {
    const out = runPlan(examplePlan());
    if (out.kind !== 'ok') throw new Error('esperado ok');
    const { continuous, integer, rounding } = out.result;
    expect(integer).not.toBeNull();
    // Inteiro nunca supera o contínuo (o contínuo é um limite superior)
    expect(integer!.objectiveValue).toBeLessThanOrEqual(continuous.objectiveValue + 1e-9);
    expect(integer!.products.every((p) => Number.isInteger(p.quantity))).toBe(true);
    // A solução inteira respeita todos os recursos
    expect(integer!.resources.every((r) => r.remaining >= -1e-9)).toBe(true);
    // Arredondar a solução do Simplex é pior (ou inviável)
    expect(rounding).not.toBeNull();
    expect(rounding!.violated.length > 0 || rounding!.objectiveValue < integer!.objectiveValue).toBe(true);
    // Produção atual do exemplo é viável e pior que a recomendação
    expect(out.result.current?.exceeded).toEqual([]);
    expect(out.result.current!.totals.profit).toBeLessThan(integer!.objectiveValue);
  });

  it('minimização: atende às encomendas com o menor custo', () => {
    const out = runPlan(
      plan({
        objective: 'min-custo',
        resources: [res('horas', 'h', 10)],
        products: [
          prod({ id: 'a', unitCost: 2, minOrders: 5, recipe: [{ resourceId: 'horas', quantity: 30, unit: 'min' }] }),
          prod({ id: 'b', unitCost: 3, minOrders: 2, recipe: [{ resourceId: 'horas', quantity: 1, unit: 'h' }] }),
        ],
      }),
    );
    if (out.kind !== 'ok') throw new Error('esperado ok');
    expect(out.result.continuous.products.map((p) => p.quantity)).toEqual([5, 2]);
    expect(out.result.continuous.objectiveValue).toBe(16);
  });

  it('dados válidos mas impossíveis resultam em "sem solução"', () => {
    // Encomenda mínima conflita com o orçamento combinado de dois produtos
    const out = runPlan(
      plan({
        budget: 10,
        products: [prod({ id: 'a', unitCost: 2, minOrders: 3, maxSales: 10 }), prod({ id: 'b', unitCost: 3, minOrders: 2, maxSales: 10 })],
      }),
    );
    // A revisão já identifica: 3×2 + 2×3 = 12 > 10
    expect(out.kind).toBe('invalid');
  });
});

describe('cenários', () => {
  it('não altera o plano original e recalcula a comparação', () => {
    const base = examplePlan();
    const snapshot = JSON.stringify(base);
    const next = applyChanges(base, [{ kind: 'resource', resourceId: 'ex-chocolate', value: 4 }]);
    expect(JSON.stringify(base)).toBe(snapshot);
    expect(next.resources.find((r) => r.id === 'ex-chocolate')!.available).toBe(4);

    const a = runPlan(base);
    const b = runPlan(next);
    if (a.kind !== 'ok' || b.kind !== 'ok') throw new Error('esperado ok');
    const cmp = compareResults(a.result, b.result, fmt, fmt);
    expect(cmp.objective.delta).toBeGreaterThan(0); // mais chocolate, mais lucro
    expect(cmp.summary[0]).toMatch(/^O lucro sobe/);
  });

  it('aumento de preço muda a recomendação', () => {
    const base = examplePlan();
    const next = applyChanges(base, [{ kind: 'price', productId: 'ex-brownie', value: 12 }]);
    const a = runPlan(base);
    const b = runPlan(next);
    if (a.kind !== 'ok' || b.kind !== 'ok') throw new Error('esperado ok');
    const before = a.result.continuous.products.find((p) => p.id === 'ex-brownie')!.quantity;
    const after = b.result.continuous.products.find((p) => p.id === 'ex-brownie')!.quantity;
    expect(after).toBeGreaterThan(before);
  });
});

describe('backup', () => {
  it('exporta e importa sem perder dados', () => {
    const p = examplePlan();
    const back = parseBackup(makeBackup(p));
    expect(back).toEqual({ ok: true, plan: p });
  });
  it('recusa arquivos inválidos com mensagem clara', () => {
    expect(parseBackup('não é json')).toMatchObject({ ok: false });
    expect(parseBackup('{"app":"Outro"}')).toMatchObject({ ok: false, error: 'Este arquivo não foi gerado pela OPTIMA.' });
    expect(parseBackup('{"app":"OPTIMA","plan":{"version":1}}')).toMatchObject({ ok: false });
  });
});

describe('explicações coerentes com a recomendação prática', () => {
  it('a recomendação principal usa a solução inteira e não contradiz produtos que entram só nela', () => {
    const out = runPlan(examplePlan());
    if (out.kind !== 'ok') throw new Error('esperava ok');
    const principal = out.result.insights.find((i) => i.kind === 'principal')!;
    expect(principal.text).toContain('245 un. de Brigadeiro gourmet');
    expect(principal.text).not.toContain('242,86');
    const brownie = out.result.insights.find((i) => i.kind === 'fora' && i.title.startsWith('Brownie'))!;
    expect(brownie.title).toContain('aproveitar sobras');
    expect(brownie.text).toContain('2 un.');
    expect(out.result.method.simplexIterations).toBeGreaterThan(0);
    expect(out.result.method.integerStatus).toBe('optimal');
  });
});
