import { describe, expect, it } from 'vitest';
import { solveLP } from './simplex';
import type { ConstraintType, LinearProgram } from './types';

/** Atalho para escrever modelos nos testes. */
function lp(
  sense: 'max' | 'min',
  objective: number[],
  constraints: [number[], ConstraintType, number][],
): LinearProgram {
  return {
    sense,
    variables: objective.map((_, j) => ({ id: `x${j + 1}`, name: `x${j + 1}` })),
    objective,
    constraints: constraints.map(([coefficients, type, rhs], i) => ({
      id: `r${i + 1}`,
      name: `r${i + 1}`,
      coefficients,
      type,
      rhs,
    })),
  };
}

describe('Simplex — problemas clássicos com solução conhecida', () => {
  it('Wyndor Glass (Hillier & Lieberman): max 3x1 + 5x2', () => {
    const sol = solveLP(
      lp('max', [3, 5], [
        [[1, 0], '<=', 4],
        [[0, 2], '<=', 12],
        [[3, 2], '<=', 18],
      ]),
    );
    expect(sol.status).toBe('optimal');
    expect(sol.values).toEqual([2, 6]);
    expect(sol.objectiveValue).toBe(36);
    // Preços-sombra conhecidos: (0; 1,5; 1)
    expect(sol.constraints.map((c) => c.shadowPrice)).toEqual([0, 1.5, 1]);
    expect(sol.constraints.map((c) => c.binding)).toEqual([false, true, true]);
    expect(sol.constraints[0].slack).toBe(2);
  });

  it('minimização com restrições >= (exige Fase 1)', () => {
    const sol = solveLP(
      lp('min', [2, 3], [
        [[1, 1], '>=', 4],
        [[1, 3], '>=', 6],
      ]),
    );
    expect(sol.status).toBe('optimal');
    expect(sol.values).toEqual([3, 1]);
    expect(sol.objectiveValue).toBe(9);
    // Aumentar a exigência aumenta o custo mínimo.
    expect(sol.constraints.map((c) => c.shadowPrice)).toEqual([1.5, 0.5]);
  });

  it('igualdade e lado direito negativo', () => {
    const sol = solveLP(
      lp('max', [1, 2], [
        [[1, 1], '=', 4],
        [[-1, 1], '>=', -2],
        [[0, 1], '<=', 3],
      ]),
    );
    expect(sol.status).toBe('optimal');
    expect(sol.values).toEqual([1, 3]);
    expect(sol.objectiveValue).toBe(7);
  });

  it('restrição redundante (igualdade repetida)', () => {
    const sol = solveLP(
      lp('max', [1, 0], [
        [[1, 1], '=', 2],
        [[2, 2], '=', 4],
      ]),
    );
    expect(sol.status).toBe('optimal');
    expect(sol.values).toEqual([2, 0]);
  });

  it('exemplo de Beale (ciclagem) termina no ótimo -0,05', () => {
    const sol = solveLP(
      lp('min', [-3 / 4, 150, -1 / 50, 6], [
        [[1 / 4, -60, -1 / 25, 9], '<=', 0],
        [[1 / 2, -90, -1 / 50, 3], '<=', 0],
        [[0, 0, 1, 0], '<=', 1],
      ]),
    );
    expect(sol.status).toBe('optimal');
    expect(sol.objectiveValue).toBeCloseTo(-0.05, 9);
  });

  it('custo reduzido indica quanto falta para um produto valer a pena', () => {
    // O produto 2 usa o dobro do recurso e lucra só 1,5x mais.
    const sol = solveLP(lp('max', [2, 3], [[[1, 2], '<=', 10]]));
    expect(sol.values).toEqual([10, 0]);
    expect(sol.reducedCosts).toEqual([0, 1]); // precisaria lucrar R$ 1 a mais
  });
});

describe('Simplex — múltiplas soluções ótimas', () => {
  it('detecta quando há mais de uma solução com o mesmo lucro', () => {
    // Os dois produtos lucram 1 por unidade de recurso: qualquer divisão serve.
    const sol = solveLP(lp('max', [1, 1], [[[1, 1], '<=', 4]]));
    expect(sol.objectiveValue).toBe(4);
    expect(sol.alternativeOptima).toBe(true);
  });

  it('não acusa múltiplas soluções quando o ótimo é único', () => {
    const sol = solveLP(
      lp('max', [3, 5], [
        [[1, 0], '<=', 4],
        [[0, 2], '<=', 12],
        [[3, 2], '<=', 18],
      ]),
    );
    expect(sol.alternativeOptima).toBe(false);
  });

  it('Wyndor com lucro alterado (3, 2): aresta ótima inteira', () => {
    // 3x1 + 2x2 é paralela à restrição 3x1 + 2x2 <= 18 (Hillier & Lieberman).
    const sol = solveLP(
      lp('max', [3, 2], [
        [[1, 0], '<=', 4],
        [[0, 2], '<=', 12],
        [[3, 2], '<=', 18],
      ]),
    );
    expect(sol.objectiveValue).toBe(18);
    expect(sol.alternativeOptima).toBe(true);
  });
});

describe('Simplex — detecção de problemas sem solução', () => {
  it('inviável: x <= 2 e x >= 3', () => {
    const sol = solveLP(
      lp('max', [1], [
        [[1], '<=', 2],
        [[1], '>=', 3],
      ]),
    );
    expect(sol.status).toBe('infeasible');
  });

  it('ilimitado: lucro pode crescer sem fim', () => {
    const sol = solveLP(lp('max', [1, 1], [[[1, -1], '<=', 1]]));
    expect(sol.status).toBe('unbounded');
  });

  it('rejeita modelo malformado', () => {
    expect(() => solveLP(lp('max', [1, 2], [[[1], '<=', 1]]))).toThrow();
    expect(() => solveLP(lp('max', [NaN], []))).toThrow();
  });
});

/**
 * Testes com problemas aleatórios. Não comparamos com outro solver:
 * verificamos um CERTIFICADO de otimalidade da teoria da dualidade.
 * Se x é viável, y é dual-viável e c·x = b·y, então x é ótimo (prova).
 */
describe('Simplex — certificado de dualidade em problemas aleatórios', () => {
  let seed = 42;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const randInt = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));

  for (let t = 0; t < 200; t++) {
    const n = randInt(2, 6);
    const m = randInt(1, 6);
    const sense = rand() < 0.5 ? 'max' : 'min';
    const objective = Array.from({ length: n }, () => randInt(-5, 10));
    const constraints: [number[], ConstraintType, number][] = Array.from({ length: m }, () => {
      const r = rand();
      const type: ConstraintType = r < 0.6 ? '<=' : r < 0.9 ? '>=' : '=';
      return [Array.from({ length: n }, () => randInt(-2, 9)), type, randInt(-5, 40)];
    });
    const model = lp(sense, objective, constraints);

    it(`problema aleatório #${t} (${sense}, ${n}x${m})`, () => {
      const sol = solveLP(model);
      if (sol.status !== 'optimal') return; // inviável/ilimitado: coberto acima
      const tol = 1e-6;
      // 1) Viabilidade primal
      sol.values.forEach((v) => expect(v).toBeGreaterThanOrEqual(-tol));
      sol.constraints.forEach((c) => expect(c.slack).toBeGreaterThanOrEqual(-tol));
      // 2) Viabilidade dual (sinais dependem do tipo e do sentido)
      const s = sense === 'max' ? 1 : -1;
      const y = sol.constraints.map((c) => c.shadowPrice * s); // forma "max"
      model.constraints.forEach((c, i) => {
        if (c.type === '<=') expect(y[i]).toBeGreaterThanOrEqual(-tol);
        if (c.type === '>=') expect(y[i]).toBeLessThanOrEqual(tol);
      });
      for (let j = 0; j < n; j++) {
        const aty = model.constraints.reduce((acc, c, i) => acc + c.coefficients[j] * y[i], 0);
        expect(aty).toBeGreaterThanOrEqual(s * model.objective[j] - tol);
      }
      // 3) Dualidade forte: c·x = b·y
      const by = model.constraints.reduce((acc, c, i) => acc + c.rhs * y[i], 0);
      expect(by).toBeCloseTo(s * sol.objectiveValue, 6);
    });
  }
});
