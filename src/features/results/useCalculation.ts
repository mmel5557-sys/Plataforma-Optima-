import { useMemo } from 'react';
import { runPlan, type RunOutcome } from '@/domain/engine';
import { isStale, useOptima, type Calculation } from '@/storage/store';

/**
 * O último cálculo salvo, já resolvido. Os resultados são SEMPRE refeitos a
 * partir dos dados salvos no momento do cálculo (nada é inventado ou guardado
 * pronto), e o aviso de "dados alterados" compara com o cadastro atual.
 */
export function useCalculation(): { calculated: Calculation | null; outcome: RunOutcome | null; stale: boolean } {
  const plan = useOptima((s) => s.plan);
  const calculated = useOptima((s) => s.calculated);
  const outcome = useMemo(() => (calculated ? runPlan(calculated.plan) : null), [calculated]);
  return { calculated, outcome, stale: isStale(plan, calculated) };
}
