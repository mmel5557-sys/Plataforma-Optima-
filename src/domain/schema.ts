/**
 * Validação estrutural dos dados com Zod. Usada ao IMPORTAR um backup e ao
 * carregar dados salvos, para que um arquivo corrompido ou de outra versão
 * nunca quebre a plataforma.
 */
import { z } from 'zod';
import type { Plan } from './types';

const num = z.number().finite();
const unit = z.enum(['kg', 'g', 'L', 'ml', 'un', 'h', 'min']);

export const planSchema = z.object({
  version: z.literal(1),
  businessName: z.string().max(120),
  period: z.enum(['dia', 'semana', 'quinzena', 'mes']),
  resources: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().max(120),
      kind: z.enum(['ingrediente', 'embalagem', 'trabalho', 'equipamento', 'outro']),
      unit,
      available: num.nullable(),
      price: num.nullable(),
      priceQuantity: num,
    }),
  ),
  products: z.array(
    z.object({
      id: z.string().min(1),
      name: z.string().max(120),
      description: z.string().max(500),
      price: num.nullable(),
      costMode: z.enum(['informado', 'calculado']),
      unitCost: num.nullable(),
      otherCosts: num,
      recipe: z.array(z.object({ resourceId: z.string(), quantity: num, unit })),
      maxSales: num.nullable(),
      minOrders: num.nullable(),
      currentProduction: num.nullable(),
      wholeUnits: z.boolean(),
    }),
  ),
  budget: num.nullable(),
  objective: z.enum(['max-lucro', 'min-custo']),
  isExample: z.boolean(),
}) satisfies z.ZodType<Plan>;

export interface BackupFile {
  app: 'OPTIMA';
  exportedAt: string;
  plan: Plan;
}

export function parseBackup(text: string): { ok: true; plan: Plan } | { ok: false; error: string } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'O arquivo não é um backup válido da OPTIMA (formato não reconhecido).' };
  }
  const wrapper = z.object({ app: z.literal('OPTIMA'), plan: z.unknown() }).safeParse(data);
  if (!wrapper.success) return { ok: false, error: 'Este arquivo não foi gerado pela OPTIMA.' };
  const parsed = planSchema.safeParse(wrapper.data.plan);
  if (!parsed.success) return { ok: false, error: 'O arquivo está incompleto ou foi alterado e não pode ser importado.' };
  return { ok: true, plan: parsed.data };
}

export function makeBackup(plan: Plan): string {
  const file: BackupFile = { app: 'OPTIMA', exportedAt: new Date().toISOString(), plan };
  return JSON.stringify(file, null, 2);
}
