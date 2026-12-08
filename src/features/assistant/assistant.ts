/**
 * Assistente de dúvidas.
 *
 * `AssistantProvider` é o ponto de extensão: hoje existe só o provedor local
 * (gratuito, sem IA generativa, roda no navegador). Uma futura versão com IA
 * pode implementar a mesma interface sem mudar a tela.
 */
import type { PlanResult } from '@/domain/analysis';
import { formatBRL, formatNumber } from '@/lib/format';
import { KNOWLEDGE, type KnowledgeItem } from './knowledge';

export interface AssistantContext {
  /** Resultado do último cálculo (null se ainda não calculou). */
  result: PlanResult | null;
  isExample: boolean;
}

export interface AssistantAnswer {
  text: string;
  /** De onde veio a resposta: base fixa, números do cálculo ou nada encontrado. */
  source: 'base' | 'resultado' | 'nao-encontrado';
  link?: KnowledgeItem['link'];
  suggestions?: string[];
}

export interface AssistantProvider {
  id: string;
  name: string;
  /** Deixa explícito para a interface se o provedor usa IA generativa. */
  generative: boolean;
  answer(question: string, ctx: AssistantContext): Promise<AssistantAnswer>;
}

// ---------------------------------------------------------------------------
// Texto

/** Minúsculas, sem acentos e sem pontuação. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP = new Set(
  'a o as os de da do das dos e em no na nos nas um uma uns umas para por que qual quais como eu meu minha meus minhas se e é ao aos com sem mais ou isso esse essa este esta o que oque pra pro me voce vc ser sao tem ter'.split(
    ' ',
  ),
);

const stem = (w: string) => (w.length > 4 ? w.replace(/(oes|aes|es|s)$/, '') : w);
const tokens = (s: string) => normalize(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);

/** Pontua um item: frases-chave inteiras valem mais que palavras soltas. */
export function score(question: string, item: KnowledgeItem): number {
  const q = ` ${normalize(question)} `;
  const qTokens = new Set(tokens(question));
  let s = 0;
  for (const kw of item.keywords) {
    const k = normalize(kw);
    if (q.includes(` ${k} `)) s += k.includes(' ') ? 4 : 2.5;
    else {
      const kt = tokens(kw);
      const hit = kt.filter((t) => qTokens.has(t)).length;
      if (kt.length > 0 && hit === kt.length) s += 2;
      else if (hit > 0) s += hit * 0.6;
    }
  }
  for (const t of tokens(item.question)) if (qTokens.has(t)) s += 0.4;
  return s;
}

export function searchKnowledge(question: string): { item: KnowledgeItem; score: number }[] {
  return KNOWLEDGE.map((item) => ({ item, score: score(question, item) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

// ---------------------------------------------------------------------------
// Respostas com os números do cálculo

function contextual(question: string, ctx: AssistantContext): AssistantAnswer | null {
  const r = ctx.result;
  if (!r) return null;
  const q = ` ${normalize(question)} `;
  const main = r.integer ?? r.continuous;
  const prefix = ctx.isExample ? '(Exemplo com dados fictícios) ' : '';
  const ins = (kind: string) => r.insights.filter((i) => i.kind === kind);
  const say = (text: string): AssistantAnswer => ({ text: prefix + text, source: 'resultado', link: { to: '/resultados', label: 'Ver resultados' } });

  // Pergunta sobre um produto específico
  const qTokens = new Set(tokens(question));
  const product = main.products.find((p) => tokens(p.name).some((w) => w.length > 3 && qTokens.has(w)));
  if (product && /\b(por que|porque|pq|nao|vale|produzir|quanto|quantos|quantas)\b/.test(q)) {
    const out = r.insights.find((i) => i.kind === 'fora' && i.title.startsWith(product.name));
    if (out && /\b(por que|porque|pq|nao|vale)\b/.test(q)) return say(out.text);
    if (product.quantity > 1e-9) {
      return say(
        `A recomendação é produzir ${formatNumber(product.quantity, 2)} unidades de ${product.name} ${r.periodLabel}, com lucro de ${formatBRL(product.unitMargin)} por unidade (${formatBRL(product.profit)} no total).`,
      );
    }
    if (out) return say(out.text);
  }

  if (/\b(limita|limitando|gargalo|acaba|acabou|esgot|falta|faltando)/.test(q)) {
    const g = ins('gargalo');
    return say(g.length ? g.map((i) => `${i.title}. ${i.text}`).join('\n\n') : 'No seu cálculo, nenhum recurso chegou ao limite: o que segura a produção são as vendas máximas informadas.');
  }
  if (/\b(sobra|sobrou|sobram|folga|desperdic)/.test(q)) {
    const f = ins('folga');
    return say(f.length ? f[0].text : 'No seu cálculo, todos os recursos limitados foram usados por completo.');
  }
  if (/\b(arredond|inteir|continuo|fracao|quebrad)/.test(q) && ins('atencao').length) return say(ins('atencao')[0].text);
  if (/\b(hoje|atual|atualmente|comparad)/.test(q) && ins('atual').length) return say(ins('atual')[0].text);
  if (/\b(meu lucro|lucro estimado|quanto (vou )?(ganh|lucr)|resultado|recomenda|o que produzir|quanto produzir)/.test(q)) {
    const p = ins('principal')[0];
    const why = ins('porque')[0];
    return say([p?.text, why?.text].filter(Boolean).join('\n\n'));
  }
  return null;
}

// ---------------------------------------------------------------------------

export const SUGGESTED = [
  'O que está limitando minha produção?',
  'Por que um produto ficou de fora?',
  'O que é preço-sombra?',
  'Qual a diferença entre o resultado contínuo e o inteiro?',
  'O que é custo variável e custo fixo?',
  'Como calculo o ponto de equilíbrio?',
];

export const localProvider: AssistantProvider = {
  id: 'local',
  name: 'Assistente OPTIMA (gratuito, sem IA)',
  generative: false,
  async answer(question, ctx) {
    if (!normalize(question)) return { text: 'Escreva sua dúvida, por exemplo: “o que é preço-sombra?”.', source: 'nao-encontrado', suggestions: SUGGESTED.slice(0, 3) };
    const fromResult = contextual(question, ctx);
    if (fromResult) return fromResult;
    const found = searchKnowledge(question);
    if (found.length && found[0].score >= 2) {
      const [best, ...rest] = found;
      return {
        text: best.item.answer,
        source: 'base',
        link: best.item.link,
        suggestions: rest.filter((x) => x.score >= 2).slice(0, 2).map((x) => x.item.question),
      };
    }
    return {
      text: 'Não encontrei uma resposta para essa pergunta na base do assistente. Tente com outras palavras ou escolha um dos temas abaixo.',
      source: 'nao-encontrado',
      suggestions: found.length ? found.slice(0, 3).map((x) => x.item.question) : SUGGESTED.slice(0, 3),
    };
  },
};
