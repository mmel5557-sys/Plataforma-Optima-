/**
 * Programação Linear Inteira por Branch and Bound.
 *
 * IMPORTANTE (conceito acadêmico): isto NÃO é o Simplex tradicional.
 * O Simplex resolve o problema contínuo (aceita 12,5 bolos). Quando a
 * produção precisa ser em unidades inteiras, arredondar o resultado pode
 * gerar uma solução inviável (estoura um recurso) ou não ótima. O Branch
 * and Bound resolve vários problemas contínuos com o Simplex, dividindo o
 * espaço de busca (ex.: x <= 12 ou x >= 13) até encontrar a melhor solução
 * inteira, com garantia matemática.
 */
import { clean, evaluateConstraints, solveLP } from './simplex';
import type { LinearProgram, LPConstraint, LPSolution } from './types';

const INT_TOL = 1e-6;

export type IntegerStatus = 'optimal' | 'infeasible' | 'unbounded' | 'node_limit';

export interface IntegerSolution {
  status: IntegerStatus;
  objectiveValue: number;
  values: number[];
  constraints: ReturnType<typeof evaluateConstraints>;
  /** Solução do problema contínuo (Simplex puro), para comparação. */
  relaxation: LPSolution;
  nodesExplored: number;
}

export function solveInteger(
  lp: LinearProgram,
  options: { maxNodes?: number } = {},
): IntegerSolution {
  const maxNodes = options.maxNodes ?? 5_000;
  const intIdx = lp.variables.flatMap((v, j) => (v.integer ? [j] : []));
  const root = solveLP(lp);
  const base = (status: IntegerStatus, nodes: number): IntegerSolution => ({
    status,
    objectiveValue: NaN,
    values: new Array(lp.variables.length).fill(NaN),
    constraints: [],
    relaxation: root,
    nodesExplored: nodes,
  });

  if (root.status === 'infeasible') return base('infeasible', 1);
  if (root.status === 'unbounded') return base('unbounded', 1);
  if (root.status !== 'optimal') return base('node_limit', 1);

  const better = (a: number, b: number) =>
    lp.sense === 'max' ? a > b + 1e-9 : a < b - 1e-9;

  let incumbent: number[] | null = null;
  let incumbentValue = lp.sense === 'max' ? -Infinity : Infinity;
  let nodes = 0;
  // Pilha (busca em profundidade): cada nó é um conjunto de limites extras.
  const stack: LPConstraint[][] = [[]];

  while (stack.length > 0) {
    if (nodes >= maxNodes) break;
    const extra = stack.pop()!;
    nodes++;
    const sol =
      extra.length === 0 ? root : solveLP({ ...lp, constraints: [...lp.constraints, ...extra] });
    if (sol.status !== 'optimal') continue; // nó inviável: poda
    if (incumbent && !better(sol.objectiveValue, incumbentValue)) continue; // poda por limite

    // Variável inteira mais fracionária.
    let branchVar = -1;
    let maxFrac = 0;
    for (const j of intIdx) {
      const f = Math.abs(sol.values[j] - Math.round(sol.values[j]));
      if (f > INT_TOL && f > maxFrac) {
        maxFrac = f;
        branchVar = j;
      }
    }
    if (branchVar < 0) {
      incumbent = sol.values.map((v, j) => (intIdx.includes(j) ? Math.round(v) : v));
      incumbentValue = sol.objectiveValue;
      continue;
    }

    const v = sol.values[branchVar];
    const coefs = lp.variables.map((_, j) => (j === branchVar ? 1 : 0));
    const name = lp.variables[branchVar].name;
    stack.push([
      ...extra,
      { id: `bb-${nodes}-ge`, name: `${name} >= ${Math.ceil(v)}`, coefficients: coefs, type: '>=', rhs: Math.ceil(v) },
    ]);
    stack.push([
      ...extra,
      { id: `bb-${nodes}-le`, name: `${name} <= ${Math.floor(v)}`, coefficients: coefs, type: '<=', rhs: Math.floor(v) },
    ]);
  }

  const exhausted = stack.length === 0;
  if (!incumbent) return base(exhausted ? 'infeasible' : 'node_limit', nodes);
  return {
    status: exhausted ? 'optimal' : 'node_limit',
    objectiveValue: clean(lp.objective.reduce((s, c, j) => s + c * incumbent![j], 0)),
    values: incumbent,
    constraints: evaluateConstraints(lp, incumbent),
    relaxation: root,
    nodesExplored: nodes,
  };
}
