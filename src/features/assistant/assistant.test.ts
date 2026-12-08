import { describe, expect, it } from 'vitest';
import { runPlan } from '@/domain/engine';
import { examplePlan } from '@/domain/example';
import { KNOWLEDGE } from './knowledge';
import { localProvider, normalize, searchKnowledge } from './assistant';

const noCtx = { result: null, isExample: false };
const exampleCtx = () => {
  const out = runPlan(examplePlan());
  if (out.kind !== 'ok') throw new Error('esperava ok');
  return { result: out.result, isExample: true };
};

describe('assistente local', () => {
  it('normaliza acentos, maiúsculas e pontuação', () => {
    expect(normalize('O que é PREÇO-SOMBRA?')).toBe('o que e preco sombra');
  });

  it('não depende de acentos nem de maiúsculas', () => {
    expect(searchKnowledge('o que e preco sombra')[0].item.id).toBe('preco-sombra');
    expect(searchKnowledge('O QUE É PREÇO-SOMBRA?')[0].item.id).toBe('preco-sombra');
  });

  it.each([
    ['Como funciona o simplex?', 'simplex'],
    ['qual a diferença entre custo fixo e variavel', 'custo-variavel'],
    ['como calcular o ponto de equilíbrio', 'equilibrio'],
    ['meus dados ficam salvos na nuvem?', 'dados'],
    ['isso é inteligência artificial?', 'ia'],
    ['por que não posso só arredondar?', 'inteiro'],
    ['quanto devo cobrar? como precificar', 'preco'],
  ])('“%s” → %s', (q, id) => {
    expect(searchKnowledge(q)[0].item.id).toBe(id);
  });

  it('cada pergunta da base encontra a si mesma', () => {
    for (const k of KNOWLEDGE) expect(searchKnowledge(k.question)[0].item.id, k.question).toBe(k.id);
  });

  it('responde que não encontrou, sem inventar, quando não há correspondência', async () => {
    const a = await localProvider.answer('qual a previsão do tempo amanhã', noCtx);
    expect(a.source).toBe('nao-encontrado');
    expect(a.suggestions?.length).toBeGreaterThan(0);
  });

  it('declara que não é IA generativa', () => {
    expect(localProvider.generative).toBe(false);
  });
});

describe('assistente com os números do cálculo', () => {
  it('explica o gargalo com valores reais do resultado', async () => {
    const a = await localProvider.answer('O que está limitando minha produção?', exampleCtx());
    expect(a.source).toBe('resultado');
    expect(a.text).toContain('Chocolate');
    expect(a.text).toContain('(Exemplo com dados fictícios)');
  });

  it('explica por que um produto específico ficou de fora', async () => {
    const a = await localProvider.answer('por que nao produzir brownie?', exampleCtx());
    expect(a.source).toBe('resultado');
    expect(a.text).toMatch(/Brownie/);
  });

  it('informa a quantidade recomendada de um produto', async () => {
    const a = await localProvider.answer('quantos brigadeiros produzir', exampleCtx());
    expect(a.text).toContain('245 unidades de Brigadeiro gourmet');
  });

  it('sem cálculo, usa a base geral', async () => {
    const a = await localProvider.answer('O que está limitando minha produção?', noCtx);
    expect(a.source).toBe('base');
  });
});
