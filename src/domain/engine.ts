/**
 * Ponto de entrada do cálculo: revisa os dados, constrói o modelo, resolve
 * pelo Simplex (e, se houver produtos vendidos por unidade, também por
 * Branch and Bound) e devolve o resultado interpretado.
 */
import { solveInteger, type IntegerSolution } from '@/optimization/branchAndBound';
import { solveLP } from '@/optimization/simplex';
import type { LPStatus } from '@/optimization/types';
import { analyze, type PlanResult } from './analysis';
import { buildModel, type BuiltModel } from './model';
import type { Plan } from './types';
import { hasBlockingIssues, validatePlan, type Issue } from './validation';

export type RunOutcome =
  | { kind: 'invalid'; issues: Issue[] }
  | { kind: 'no-solution'; status: Exclude<LPStatus, 'optimal'>; issues: Issue[]; model: BuiltModel }
  | { kind: 'ok'; result: PlanResult; issues: Issue[]; model: BuiltModel };

export function runPlan(plan: Plan): RunOutcome {
  const issues = validatePlan(plan);
  if (hasBlockingIssues(issues)) return { kind: 'invalid', issues };

  const model = buildModel(plan);
  const lp = solveLP(model.lp);
  if (lp.status !== 'optimal') return { kind: 'no-solution', status: lp.status, issues, model };

  let integer: IntegerSolution | null = null;
  if (model.lp.variables.some((v) => v.integer)) integer = solveInteger(model.lp);

  return { kind: 'ok', result: analyze(plan, model, lp, integer), issues, model };
}
