import type { PeriodId, ResourceKind, UnitCode } from './types';

export type UnitFamily = 'massa' | 'volume' | 'unidade' | 'tempo';

/** Fator para converter cada unidade na unidade-base da família. */
const UNITS: Record<UnitCode, { family: UnitFamily; toBase: number; label: string; plural: string }> = {
  kg: { family: 'massa', toBase: 1000, label: 'kg', plural: 'kg' },
  g: { family: 'massa', toBase: 1, label: 'g', plural: 'g' },
  L: { family: 'volume', toBase: 1000, label: 'L', plural: 'L' },
  ml: { family: 'volume', toBase: 1, label: 'ml', plural: 'ml' },
  un: { family: 'unidade', toBase: 1, label: 'unidade', plural: 'unidades' },
  h: { family: 'tempo', toBase: 60, label: 'hora', plural: 'horas' },
  min: { family: 'tempo', toBase: 1, label: 'minuto', plural: 'minutos' },
};

export function unitFamily(u: UnitCode): UnitFamily {
  return UNITS[u].family;
}

export function compatibleUnits(u: UnitCode): UnitCode[] {
  const f = unitFamily(u);
  return (Object.keys(UNITS) as UnitCode[]).filter((k) => UNITS[k].family === f);
}

/** Converte `value` de `from` para `to`. Lança erro se as famílias diferem. */
export function convert(value: number, from: UnitCode, to: UnitCode): number {
  if (UNITS[from].family !== UNITS[to].family) {
    throw new Error(`Não é possível converter ${from} em ${to}.`);
  }
  return (value * UNITS[from].toBase) / UNITS[to].toBase;
}

export function unitLabel(u: UnitCode, amount = 2): string {
  return Math.abs(amount) === 1 ? UNITS[u].label : UNITS[u].plural;
}

/** Unidades sugeridas para cada tipo de recurso. */
export const UNITS_BY_KIND: Record<ResourceKind, UnitCode[]> = {
  ingrediente: ['kg', 'g', 'L', 'ml', 'un'],
  embalagem: ['un'],
  trabalho: ['h', 'min'],
  equipamento: ['h', 'min'],
  outro: ['un', 'kg', 'g', 'L', 'ml', 'h', 'min'],
};

export const PERIODS: Record<PeriodId, { label: string; per: string; in: string }> = {
  dia: { label: '1 dia', per: 'por dia', in: 'no dia' },
  semana: { label: '1 semana', per: 'por semana', in: 'na semana' },
  quinzena: { label: '15 dias', per: 'por quinzena', in: 'na quinzena' },
  mes: { label: '1 mês', per: 'por mês', in: 'no mês' },
};
