/**
 * Método Simplex em duas fases (forma tabular).
 *
 * Por que implementação própria, em vez de uma biblioteca?
 *  - O PFC propõe o uso do método Simplex: ter o algoritmo no projeto torna
 *    o método auditável e explicável (é possível registrar cada pivoteamento).
 *  - Precisamos dos valores duais (preços-sombra) e dos custos reduzidos para
 *    gerar explicações gerenciais ("cada kg extra de chocolate vale R$ X").
 *  - Os problemas de um MEI são pequenos (dezenas de variáveis), então um
 *    tableau denso é rápido e simples de manter.
 *
 * Detalhes técnicos:
 *  - Fase 1 encontra uma solução viável minimizando a soma das variáveis
 *    artificiais; se ela não chega a zero, o problema é INVIÁVEL.
 *  - Fase 2 otimiza a função objetivo real a partir dessa solução.
 *  - Regra de entrada de Dantzig (maior melhoria), trocando para a regra de
 *    Bland após uma sequência de pivôs degenerados — isso evita ciclagem.
 *  - Problemas de minimização são resolvidos como max(-c·x).
 */
import type {
  ConstraintResult,
  LinearProgram,
  LPSolution,
  LPStatus,
  PivotStep,
} from './types';

export const EPS = 1e-9;
const FEASIBILITY_TOL = 1e-7;

export class LPModelError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LPModelError';
  }
}

export interface SimplexOptions {
  maxIterations?: number;
  /** Registra cada pivoteamento (útil para um "modo didático"). */
  trace?: boolean;
}

/** Verifica se o modelo está bem formado. Erros aqui são de programação. */
export function assertWellFormed(lp: LinearProgram): void {
  const n = lp.variables.length;
  if (n === 0) throw new LPModelError('O modelo não tem variáveis.');
  if (lp.objective.length !== n) {
    throw new LPModelError('A função objetivo deve ter um coeficiente por variável.');
  }
  if (!lp.objective.every(Number.isFinite)) {
    throw new LPModelError('A função objetivo contém valores inválidos.');
  }
  for (const c of lp.constraints) {
    if (c.coefficients.length !== n) {
      throw new LPModelError(`A restrição "${c.name}" deve ter um coeficiente por variável.`);
    }
    if (!c.coefficients.every(Number.isFinite) || !Number.isFinite(c.rhs)) {
      throw new LPModelError(`A restrição "${c.name}" contém valores inválidos.`);
    }
  }
}

/** Avalia as restrições do modelo num ponto x qualquer. */
export function evaluateConstraints(
  lp: LinearProgram,
  x: number[],
  shadowPrices?: number[],
): ConstraintResult[] {
  return lp.constraints.map((c, i) => {
    const lhs = dot(c.coefficients, x);
    const scale = Math.max(1, Math.abs(c.rhs));
    let slack = c.type === '<=' ? c.rhs - lhs : c.type === '>=' ? lhs - c.rhs : 0;
    if (Math.abs(slack) < FEASIBILITY_TOL * scale) slack = 0;
    return {
      id: c.id,
      lhs: clean(lhs),
      rhs: c.rhs,
      slack,
      binding: c.type === '=' || slack === 0,
      shadowPrice: shadowPrices?.[i] ?? 0,
    };
  });
}

export function solveLP(lp: LinearProgram, options: SimplexOptions = {}): LPSolution {
  assertWellFormed(lp);
  const maxIterations = options.maxIterations ?? 10_000;
  const trace: PivotStep[] | undefined = options.trace ? [] : undefined;

  const n = lp.variables.length;
  const m = lp.constraints.length;

  // --- 1. Normalização: lado direito sempre >= 0 -------------------------
  // Se b_i < 0, multiplicamos a linha por -1 e invertemos o sinal (<= vira >=).
  const rowSign: number[] = [];
  const rows = lp.constraints.map((c) => {
    const flip = c.rhs < 0;
    rowSign.push(flip ? -1 : 1);
    const type = flip ? (c.type === '<=' ? '>=' : c.type === '>=' ? '<=' : '=') : c.type;
    return {
      coefficients: flip ? c.coefficients.map((v) => -v) : [...c.coefficients],
      rhs: flip ? -c.rhs : c.rhs,
      type,
    };
  });

  // --- 2. Montagem das colunas: originais | folgas/excessos | artificiais --
  let nSlack = 0;
  let nArt = 0;
  for (const r of rows) {
    if (r.type !== '=') nSlack++;
    if (r.type !== '<=') nArt++;
  }
  const totalCols = n + nSlack + nArt;
  const rhsCol = totalCols;
  const artStart = n + nSlack;
  const isArtificial = (j: number) => j >= artStart && j < totalCols;

  const T: number[][] = [];
  const basis: number[] = [];
  /** Coluna que começa como vetor unitário e_i — usada para ler os duais. */
  const unitCol: number[] = [];
  let s = n;
  let a = artStart;
  rows.forEach((r) => {
    const row = new Array<number>(totalCols + 1).fill(0);
    r.coefficients.forEach((v, j) => (row[j] = v));
    row[rhsCol] = r.rhs;
    if (r.type === '<=') {
      row[s] = 1;
      basis.push(s);
      unitCol.push(s);
      s++;
    } else if (r.type === '>=') {
      row[s] = -1; // excesso
      s++;
      row[a] = 1;
      basis.push(a);
      unitCol.push(a);
      a++;
    } else {
      row[a] = 1;
      basis.push(a);
      unitCol.push(a);
      a++;
    }
    T.push(row);
  });

  const iterations = { phase1: 0, phase2: 0 };
  const finish = (status: LPStatus): LPSolution => ({
    status,
    objectiveValue: NaN,
    values: new Array(n).fill(NaN),
    constraints: [],
    reducedCosts: new Array(n).fill(NaN),
    iterations,
    alternativeOptima: false,
    trace,
  });

  // --- 3. Fase 1: max -(soma das artificiais) -----------------------------
  if (nArt > 0) {
    const cost1 = new Array<number>(totalCols).fill(0);
    for (let j = artStart; j < totalCols; j++) cost1[j] = -1;
    const obj = buildObjectiveRow(T, basis, cost1);
    const result = iterate(T, obj, basis, () => true, 1, maxIterations, trace);
    iterations.phase1 = result.iterations;
    if (result.status === 'iteration_limit') return finish('iteration_limit');
    const sumArtificial = -obj[rhsCol];
    const bScale = Math.max(1, ...rows.map((r) => Math.abs(r.rhs)));
    if (sumArtificial > FEASIBILITY_TOL * bScale) return finish('infeasible');

    // Retira da base artificiais que ficaram com valor zero (degeneração).
    for (let i = 0; i < m; i++) {
      if (!isArtificial(basis[i])) continue;
      const row = T[i];
      let k = -1;
      for (let j = 0; j < artStart; j++) {
        if (Math.abs(row[j]) > EPS) {
          k = j;
          break;
        }
      }
      // Se não houver coluna, a linha é redundante: a artificial fica na
      // base com valor zero e nunca mais muda — não afeta o resultado.
      if (k >= 0) pivot(T, obj, basis, i, k);
    }
  }

  // --- 4. Fase 2: função objetivo real ------------------------------------
  const sign = lp.sense === 'max' ? 1 : -1;
  const cost2 = new Array<number>(totalCols).fill(0);
  lp.objective.forEach((c, j) => (cost2[j] = sign * c));
  const obj = buildObjectiveRow(T, basis, cost2);
  const result = iterate(
    T,
    obj,
    basis,
    (j) => !isArtificial(j), // artificiais não podem voltar à base
    2,
    maxIterations,
    trace,
  );
  iterations.phase2 = result.iterations;
  if (result.status !== 'optimal') return finish(result.status);

  // --- 5. Leitura da solução ----------------------------------------------
  const values = new Array<number>(n).fill(0);
  basis.forEach((col, i) => {
    if (col < n) values[col] = clean(T[i][rhsCol]);
  });

  // Duais: a linha objetivo na coluna e_i contém c_B · B^-1 · e_i = y_i.
  const shadowPrices = unitCol.map((col, i) => clean(sign * rowSign[i] * obj[col]));
  const reducedCosts = values.map((_, j) => clean(Math.max(0, obj[j])));

  // Múltiplas soluções ótimas: alguma coluna fora da base (não artificial)
  // com custo reduzido zero cuja entrada na base muda o ponto (passo > 0).
  const inBasis = new Set(basis);
  let alternativeOptima = false;
  for (let j = 0; j < artStart && !alternativeOptima; j++) {
    if (inBasis.has(j) || Math.abs(obj[j]) > 1e-7) continue;
    let minRatio = Infinity;
    for (let i = 0; i < m; i++) {
      if (T[i][j] > EPS) minRatio = Math.min(minRatio, T[i][rhsCol] / T[i][j]);
    }
    // Sem limite (raio) ou passo positivo: há outra solução ótima diferente.
    if (minRatio > 1e-7) alternativeOptima = true;
  }

  return {
    status: 'optimal',
    objectiveValue: clean(dot(lp.objective, values)),
    values,
    constraints: evaluateConstraints(lp, values, shadowPrices),
    reducedCosts,
    iterations,
    alternativeOptima,
    trace,
  };
}

// ---------------------------------------------------------------------------

/** Linha objetivo no formato z_j - c_j (para maximização). */
function buildObjectiveRow(T: number[][], basis: number[], cost: number[]): number[] {
  const width = cost.length + 1;
  const obj = new Array<number>(width).fill(0);
  for (let j = 0; j < cost.length; j++) obj[j] = -cost[j];
  T.forEach((row, i) => {
    const cb = cost[basis[i]];
    if (cb === 0) return;
    for (let j = 0; j < width; j++) obj[j] += cb * row[j];
  });
  return obj;
}

function iterate(
  T: number[][],
  obj: number[],
  basis: number[],
  canEnter: (j: number) => boolean,
  phase: 1 | 2,
  maxIterations: number,
  trace: PivotStep[] | undefined,
): { status: LPStatus; iterations: number } {
  const nCols = obj.length - 1;
  let degenerateStreak = 0;
  let count = 0;
  for (;;) {
    const useBland = degenerateStreak > T.length + 5;

    // Coluna que entra: custo reduzido negativo (melhora o objetivo).
    let k = -1;
    let best = -EPS;
    for (let j = 0; j < nCols; j++) {
      if (!canEnter(j) || obj[j] >= -EPS) continue;
      if (useBland) {
        k = j;
        break;
      }
      if (obj[j] < best) {
        best = obj[j];
        k = j;
      }
    }
    if (k < 0) return { status: 'optimal', iterations: count };
    if (count >= maxIterations) return { status: 'iteration_limit', iterations: count };

    // Linha que sai: teste da razão mínima (desempate pelo menor índice).
    let r = -1;
    let bestRatio = Infinity;
    for (let i = 0; i < T.length; i++) {
      const aik = T[i][k];
      if (aik <= EPS) continue;
      const ratio = T[i][nCols] / aik;
      if (
        ratio < bestRatio - EPS ||
        (Math.abs(ratio - bestRatio) <= EPS && basis[i] < basis[r])
      ) {
        bestRatio = ratio;
        r = i;
      }
    }
    if (r < 0) return { status: 'unbounded', iterations: count };

    degenerateStreak = bestRatio <= EPS ? degenerateStreak + 1 : 0;
    const leaving = basis[r];
    pivot(T, obj, basis, r, k);
    count++;
    trace?.push({ phase, entering: k, leaving, objective: obj[nCols] });
  }
}

function pivot(T: number[][], obj: number[], basis: number[], r: number, k: number): void {
  const pr = T[r];
  const p = pr[k];
  for (let j = 0; j < pr.length; j++) pr[j] /= p;
  const eliminate = (row: number[]) => {
    const f = row[k];
    if (f === 0) return;
    for (let j = 0; j < row.length; j++) row[j] -= f * pr[j];
    row[k] = 0;
  };
  T.forEach((row, i) => i !== r && eliminate(row));
  eliminate(obj);
  basis[r] = k;
}

function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

/** Remove ruído numérico (ex.: 1.9999999999 -> 2; -0 -> 0). */
export function clean(v: number): number {
  const r = Math.round(v * 1e9) / 1e9;
  return Math.abs(r) < EPS ? 0 : r;
}
