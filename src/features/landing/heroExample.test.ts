import { expect, it } from 'vitest';
import { solveHeroExample } from './heroExample';

/*
 * Conferência manual: lucro por kg de chocolate (o recurso que acaba):
 * brigadeiro 2,10/0,012 = 175; bolo 6,80/0,04 = 170; cookie 3,40/0,03 ≈ 113.
 * O chocolate vai primeiro para o brigadeiro (até 200 vendas = 2,4 kg) e os
 * 0,6 kg restantes para o bolo (15 unidades). Lucro = 420 + 102 = 522.
 */
it('exemplo da página inicial confere com o cálculo manual', () => {
  const sol = solveHeroExample();
  expect(sol.status).toBe('optimal');
  expect(sol.values).toEqual([200, 15, 0]);
  expect(sol.objectiveValue).toBe(522);
  const choc = sol.constraints.find((c) => c.id === 'chocolate')!;
  expect(choc.binding).toBe(true);
  expect(choc.shadowPrice).toBe(170); // cada kg extra vale R$ 170 (no bolo)
});
