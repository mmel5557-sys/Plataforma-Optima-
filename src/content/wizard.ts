/**
 * Conteúdo do preenchimento guiado.
 *
 * Os textos ficam separados dos componentes para que possam ser revisados
 * pela equipe do PFC sem mexer em código de interface, e reutilizados pelo
 * assistente de dúvidas.
 */
import type { LinkProps } from '@tanstack/react-router';

export type StepPath = NonNullable<LinkProps['to']>;

export interface FieldGuide {
  question: string;
  explanation: string;
  howToFind?: string;
  example: string;
  prefix?: string;
  unit?: string;
  optional?: boolean;
}

export interface WizardStep {
  path: StepPath;
  short: string;
  title: string;
  intro: string;
  checklist: string[];
  preview: FieldGuide[];
  tip?: string;
}

export const WIZARD_STEPS: WizardStep[] = [
  {
    path: '/planejar/negocio',
    short: 'Negócio',
    title: 'Vamos começar pelo seu negócio',
    intro:
      'Primeiro, defina o período que você quer planejar. Todas as informações seguintes (estoque, horas de trabalho, vendas) vão considerar esse mesmo período.',
    checklist: ['O nome do seu negócio (opcional)', 'O período que você quer planejar: um dia, uma semana ou um mês'],
    preview: [
      {
        question: 'Qual período você quer planejar?',
        explanation:
          'Escolha o intervalo que combina com a sua rotina de compras e produção. Se você compra ingredientes toda semana, planeje uma semana.',
        example: '1 semana',
      },
    ],
    tip: 'Use sempre o mesmo período em tudo. Se o período é uma semana, informe o chocolate que você tem para a semana e quantos produtos consegue vender na semana.',
  },
  {
    path: '/planejar/recursos',
    short: 'Recursos',
    title: 'O que você tem para produzir?',
    intro:
      'Liste os ingredientes, embalagens e o tempo de trabalho disponíveis no período. São esses limites que a OPTIMA vai respeitar ao montar sua recomendação.',
    checklist: [
      'Ingredientes principais e quanto você tem de cada um',
      'Embalagens disponíveis',
      'Horas de trabalho que você consegue dedicar à produção',
      'Capacidade de equipamentos (ex.: horas de forno), se for um limite',
      'Quanto dinheiro você pode gastar com produção (opcional)',
    ],
    preview: [
      {
        question: 'Quanto você tem de chocolate para o período?',
        explanation: 'Considere o que já está no estoque e o que você vai comprar para usar nesse período.',
        howToFind:
          'Olhe o estoque e as notas de compra. Se você compra 2 pacotes de 1 kg por semana, informe 2 kg.',
        example: '2 kg',
        unit: 'kg',
      },
      {
        question: 'Quantas horas você tem para produzir?',
        explanation: 'Conte só o tempo de produção, sem atendimento, entregas ou compras.',
        howToFind: 'Se você produz 4 horas por dia, 5 dias por semana, são 20 horas por semana.',
        example: '20 horas',
        unit: 'horas',
      },
    ],
    tip: 'Não precisa listar tudo. Comece pelos ingredientes que costumam acabar primeiro: são eles que mais limitam a produção.',
  },
  {
    path: '/planejar/produtos',
    short: 'Produtos',
    title: 'O que você vende?',
    intro:
      'Cadastre cada produto com o preço, o custo para produzir uma unidade e quanto ele usa de cada recurso.',
    checklist: [
      'Nome e preço de venda de cada produto',
      'Quanto custa produzir uma unidade (ingredientes, embalagem e outros gastos)',
      'Receita: quanto de cada ingrediente vai em uma unidade',
      'Tempo de produção por unidade',
    ],
    preview: [
      {
        question: 'Por quanto você vende uma unidade?',
        explanation: 'Use o preço que o cliente paga hoje.',
        example: 'R$ 12,00 por bolo de pote',
        prefix: 'R$',
        unit: 'por unidade',
      },
      {
        question: 'Quanto você gasta para produzir uma unidade?',
        explanation:
          'Some os ingredientes, a embalagem e outros gastos que aumentam conforme você produz mais. Não inclua aluguel ou o DAS do MEI: esses gastos são fixos e não mudam com a quantidade.',
        howToFind:
          'Divida o preço de cada ingrediente pela quantidade usada. Se 1 kg de chocolate custa R$ 50 e um bolo usa 40 g, o chocolate custa R$ 2,00 por bolo. Na próxima versão, a OPTIMA poderá fazer essa conta para você.',
        example: 'R$ 4,50 por unidade',
        prefix: 'R$',
        unit: 'por unidade',
      },
    ],
  },
  {
    path: '/planejar/vendas',
    short: 'Vendas',
    title: 'Quanto você consegue vender?',
    intro:
      'Informe o máximo que você consegue vender de cada produto no período e as encomendas que já estão fechadas. Assim a recomendação não sugere produzir mais do que o mercado compra.',
    checklist: [
      'Quantidade máxima que você vende de cada produto no período',
      'Encomendas já confirmadas (quantidade mínima a produzir)',
      'Quanto você produz hoje (opcional, para comparar com a recomendação)',
    ],
    preview: [
      {
        question: 'Quantos bolos de pote você consegue vender por semana, no máximo?',
        explanation: 'Pense numa semana boa, mas realista. Se você não sabe, use a média das últimas semanas.',
        example: '60 unidades',
        unit: 'unidades',
      },
    ],
  },
  {
    path: '/planejar/objetivo',
    short: 'Objetivo',
    title: 'O que você quer alcançar?',
    intro: 'Escolha o que é mais importante para você neste período.',
    checklist: [
      'Ganhar o máximo possível com os recursos que você tem, ou',
      'Atender às encomendas gastando o mínimo possível',
    ],
    preview: [],
  },
  {
    path: '/planejar/revisao',
    short: 'Revisão',
    title: 'Confira antes de calcular',
    intro:
      'Veja o resumo do que você informou. A OPTIMA aponta dados faltando ou que não combinam entre si antes de fazer as contas.',
    checklist: ['Resumo de recursos, produtos e vendas', 'Avisos de dados ausentes ou inconsistentes', 'Botão para calcular'],
    preview: [],
  },
];

export const OBJECTIVES = [
  {
    id: 'max-lucro' as const,
    title: 'Ganhar o máximo possível',
    description:
      'A OPTIMA procura a combinação de produtos que dá o maior lucro, sem ultrapassar seus ingredientes, seu tempo e o que você consegue vender.',
    when: 'Indicado quando você quer saber o que vale mais a pena produzir.',
  },
  {
    id: 'min-custo' as const,
    title: 'Gastar o mínimo possível',
    description:
      'A OPTIMA procura a forma mais barata de produzir as quantidades que você precisa entregar, como encomendas já fechadas.',
    when: 'Indicado quando a produção já está definida e você quer economizar. Exige informar quantidades mínimas.',
  },
];
