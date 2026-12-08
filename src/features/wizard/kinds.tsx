import { Clock, Egg, Flame, Package, Shapes } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ResourceKind, UnitCode } from '@/domain/types';

export const KIND_INFO: Record<ResourceKind, { label: string; icon: ReactNode; suggestions: string[]; defaultUnit: UnitCode; nameExample: string }> = {
  ingrediente: { label: 'Ingrediente', icon: <Egg />, suggestions: ['Chocolate', 'Farinha de trigo', 'Açúcar', 'Leite condensado', 'Manteiga', 'Ovos', 'Leite', 'Creme de leite'], defaultUnit: 'kg', nameExample: 'Chocolate' },
  embalagem: { label: 'Embalagem', icon: <Package />, suggestions: ['Embalagens', 'Potes', 'Caixas', 'Forminhas'], defaultUnit: 'un', nameExample: 'Potes de 250 ml' },
  trabalho: { label: 'Tempo de trabalho', icon: <Clock />, suggestions: ['Horas de trabalho'], defaultUnit: 'h', nameExample: 'Horas de trabalho' },
  equipamento: { label: 'Equipamento', icon: <Flame />, suggestions: ['Forno', 'Batedeira', 'Fritadeira'], defaultUnit: 'h', nameExample: 'Forno' },
  outro: { label: 'Outro', icon: <Shapes />, suggestions: [], defaultUnit: 'un', nameExample: 'Gás' },
};

export const UNIT_NAMES: Record<UnitCode, string> = {
  kg: 'kg (quilos)',
  g: 'g (gramas)',
  L: 'L (litros)',
  ml: 'ml (mililitros)',
  un: 'unidades',
  h: 'horas',
  min: 'minutos',
};

export const UNIT_SHORT: Record<UnitCode, string> = { kg: 'kg', g: 'g', L: 'L', ml: 'ml', un: 'un.', h: 'h', min: 'min' };
