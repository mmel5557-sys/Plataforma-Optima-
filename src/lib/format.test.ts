import { describe, expect, it } from 'vitest';
import { formatBRL, parseNumberBR } from './format';

describe('parseNumberBR', () => {
  it.each([
    ['4,50', 4.5],
    ['4.5', 4.5],
    ['1.250,75', 1250.75],
    ['1.250.000', 1250000],
    ['R$ 12,00', 12],
    ['  3 ', 3],
    ['0,25', 0.25],
    ['-2,5', -2.5],
    [',5', 0.5],
  ])('"%s" → %d', (input, expected) => {
    expect(parseNumberBR(input)).toBe(expected);
  });

  it.each(['', 'abc', '1,2,3', '12a', '1.25,5', '--3'])('"%s" é inválido', (input) => {
    expect(parseNumberBR(input)).toBeNull();
  });
});

describe('formatBRL', () => {
  it('formata em reais', () => {
    expect(formatBRL(1250.5).replace(/\s/g, ' ')).toBe('R$ 1.250,50');
  });
});
