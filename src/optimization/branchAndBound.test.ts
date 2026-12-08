import { describe, expect, it } from 'vitest';
import { solveInteger } from './branchAndBound';
import type { LinearProgram } from './types';

const intVars = (n: number) =>
  Array.from({ length: n }, (_, j) => ({ id: `x${j + 1}`, name: `x${j + 1}`, integer: true }));

describe('Branch and Bound (Programação Linear Inteira)', () => {
  it('exemplo clássico onde arredondar o Simplex erra', () => {
    const model: LinearProgram = {
      sense: 'max',
      variables: intVars(2),
      objective: [5, 8],
      constraints: [
        { id: 'a', name: 'a', coefficients: [1, 1], type: '<=', rhs: 6 },
        { id: 'b', name: 'b', coefficients: [5, 9], type: '<=', rhs: 45 },
      ],
    };
    const sol = solveInteger(model);
    // Simplex (contínuo): x = (2,25; 3,75), lucro 41,25
    expect(sol.relaxation.values).toEqual([2.25, 3.75]);
    expect(sol.relaxation.objectiveValue).toBe(41.25);
    // Inteiro ótimo: (0; 5), lucro 40 — arredondar (2;4) estouraria "b"
    expect(sol.status).toBe('optimal');
    expect(sol.values).toEqual([0, 5]);
    expect(sol.objectiveValue).toBe(40);
  });

  it('inviável em inteiros mesmo sendo viável no contínuo', () => {
    const sol = solveInteger({
      sense: 'max',
      variables: intVars(1),
      objective: [1],
      constraints: [{ id: 'a', name: 'a', coefficients: [2], type: '=', rhs: 1 }],
    });
    expect(sol.relaxation.status).toBe('optimal');
    expect(sol.status).toBe('infeasible');
  });

  it('confere com enumeração exaustiva em problemas aleatórios', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const ri = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
    for (let t = 0; t < 60; t++) {
      const model: LinearProgram = {
        sense: 'max',
        variables: intVars(3),
        objective: [ri(1, 9), ri(1, 9), ri(1, 9)],
        constraints: Array.from({ length: 3 }, (_, i) => ({
          id: `r${i}`,
          name: `r${i}`,
          coefficients: [ri(1, 7), ri(1, 7), ri(1, 7)],
          type: '<=' as const,
          rhs: ri(5, 30),
        })),
      };
      let best = -Infinity;
      for (let a = 0; a <= 30; a++)
        for (let b = 0; b <= 30; b++)
          for (let c = 0; c <= 30; c++) {
            const x = [a, b, c];
            const ok = model.constraints.every(
              (k) => k.coefficients.reduce((s, v, j) => s + v * x[j], 0) <= k.rhs,
            );
            if (ok) best = Math.max(best, model.objective.reduce((s, v, j) => s + v * x[j], 0));
          }
      expect(solveInteger(model).objectiveValue).toBe(best);
    }
  });
});
