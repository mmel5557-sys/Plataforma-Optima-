/**
 * Formatação e leitura de números no padrão brasileiro.
 * O empreendedor digita "4,50" ou "1.250,75"; o sistema guarda 4.5 e 1250.75.
 */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatBRL(value: number): string {
  return brl.format(value);
}

export function formatNumber(value: number, maxDecimals = 2): string {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: maxDecimals }).format(value);
}

/**
 * Converte texto digitado em número. Aceita "4,5", "4.5", "1.250,75",
 * "R$ 12,00" e "  3 ". Retorna null se não for um número válido.
 */
export function parseNumberBR(input: string): number | null {
  let s = input.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (s === '') return null;
  const hasComma = s.includes(',');
  const dots = (s.match(/\./g) ?? []).length;
  if (hasComma) {
    // "1.250,75": pontos são separadores de milhar, vírgula é decimal
    if ((s.match(/,/g) ?? []).length > 1) return null;
    if (dots > 0 && !/^-?\d{1,3}(\.\d{3})+,\d*$/.test(s)) return null;
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (dots > 1) {
    // "1.250.000": apenas separadores de milhar
    if (!/^-?\d{1,3}(\.\d{3})+$/.test(s)) return null;
    s = s.replace(/\./g, '');
  }
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
