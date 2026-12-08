/**
 * Base de conhecimento do assistente gratuito (sem IA generativa).
 * Respostas revisáveis pela equipe do PFC. Cada item tem palavras-chave
 * (sem acento, minúsculas) usadas na busca.
 */
import type { LinkProps } from '@tanstack/react-router';

export type Topic = 'uso' | 'gestao' | 'conceitos' | 'sobre';

export interface KnowledgeItem {
  id: string;
  topic: Topic;
  question: string;
  keywords: string[];
  answer: string;
  link?: { to: NonNullable<LinkProps['to']>; label: string };
}

export const TOPIC_LABEL: Record<Topic, string> = {
  uso: 'Usar a OPTIMA',
  gestao: 'Gestão do negócio',
  conceitos: 'Conceitos do método',
  sobre: 'Sobre o assistente',
};

export const KNOWLEDGE: KnowledgeItem[] = [
  // --- Uso ---------------------------------------------------------------
  {
    id: 'comecar',
    topic: 'uso',
    question: 'Por onde eu começo?',
    keywords: ['comecar', 'inicio', 'primeiro passo', 'como usar', 'como funciona a optima', 'passo a passo'],
    answer:
      'Vá em Planejar e responda aos 6 passos: período, recursos (ingredientes, embalagens, horas), produtos com receita e custo, vendas, objetivo e revisão. No fim, clique em “Calcular minha produção”. Se quiser só conhecer, carregue o exemplo com dados fictícios.',
    link: { to: '/planejar', label: 'Ir para o planejamento' },
  },
  {
    id: 'recurso',
    topic: 'uso',
    question: 'O que é um recurso?',
    keywords: ['recurso', 'recursos', 'ingrediente', 'estoque', 'insumo', 'materia prima', 'limite'],
    answer:
      'Recurso é tudo o que você usa para produzir e que tem uma quantidade limitada no período: ingredientes, embalagens, horas de trabalho e horas de equipamentos como o forno. A OPTIMA nunca recomenda usar mais do que você informou como disponível.',
    link: { to: '/planejar/recursos', label: 'Cadastrar recursos' },
  },
  {
    id: 'periodo',
    topic: 'uso',
    question: 'Por que todos os dados precisam ser do mesmo período?',
    keywords: ['periodo', 'semana', 'mes', 'dia', 'intervalo', 'mesmo periodo'],
    answer:
      'Porque a conta compara quantidades: se o chocolate é “por semana”, as horas, as vendas máximas e as encomendas também precisam ser por semana. Misturar períodos (estoque do mês com vendas da semana) gera uma recomendação errada.',
    link: { to: '/planejar/negocio', label: 'Ver o período escolhido' },
  },
  {
    id: 'receita',
    topic: 'uso',
    question: 'Como descubro quanto de cada ingrediente vai em uma unidade?',
    keywords: ['receita', 'quantidade por unidade', 'gramas', 'medir', 'rende', 'rendimento', 'quanto vai'],
    answer:
      'Pegue a receita inteira e divida pelo número de unidades que ela rende. Exemplo: se a receita usa 400 g de chocolate e rende 10 bolos de pote, cada bolo usa 40 g. Para o tempo, cronometre uma fornada e divida pelas unidades.',
    link: { to: '/planejar/produtos', label: 'Editar receitas' },
  },
  {
    id: 'custo-modo',
    topic: 'uso',
    question: 'Devo informar o custo ou deixar a OPTIMA calcular?',
    keywords: ['calcular custo', 'informar custo', 'custo calculado', 'custo por unidade', 'quanto custa produzir'],
    answer:
      'Se você já sabe o custo por unidade, informe. Se não, escolha “Calcular para mim”: a OPTIMA multiplica a quantidade de cada ingrediente da receita pelo preço de compra e soma “outros custos” (gás, energia). Para isso, informe o preço de compra dos ingredientes no passo Recursos.',
  },
  {
    id: 'vendas',
    topic: 'uso',
    question: 'O que são venda máxima e encomendas?',
    keywords: ['venda maxima', 'demanda', 'encomenda', 'encomendas', 'pedido', 'minimo', 'quanto vendo'],
    answer:
      'Venda máxima é o máximo que você consegue vender de um produto no período: evita recomendar produzir o que não sai. Encomendas são pedidos já confirmados: a OPTIMA garante produzir pelo menos essa quantidade.',
    link: { to: '/planejar/vendas', label: 'Informar vendas' },
  },
  {
    id: 'inteiras',
    topic: 'uso',
    question: 'O que significa “vendido só em unidades inteiras”?',
    keywords: ['unidade inteira', 'unidades inteiras', 'fracao', 'metade', 'decimal', 'numero quebrado'],
    answer:
      'Marque para produtos que não se vendem pela metade, como bolo ou pote. Assim, além do resultado do Simplex (que pode ter frações), a OPTIMA calcula a melhor combinação em números inteiros.',
  },
  {
    id: 'dados',
    topic: 'uso',
    question: 'Onde meus dados ficam salvos?',
    keywords: ['salvo', 'salvar', 'dados', 'backup', 'perder', 'nuvem', 'celular', 'computador', 'exportar', 'importar'],
    answer:
      'Só neste navegador, neste aparelho. Não há conta nem nuvem: se limpar os dados do navegador, as informações somem. Em “Meus dados” você exporta um arquivo de backup e importa em outro aparelho.',
    link: { to: '/meus-dados', label: 'Abrir Meus dados' },
  },
  {
    id: 'cenarios',
    topic: 'uso',
    question: 'Como testar “e se eu tiver mais chocolate”?',
    keywords: ['cenario', 'cenarios', 'simular', 'simulacao', 'e se', 'testar', 'aumentar', 'mais'],
    answer:
      'Depois de calcular, abra “Simular cenários”. Escolha uma sugestão ou monte uma mudança (quantidade de um recurso, preço, custo, vendas ou encomendas). A OPTIMA recalcula e mostra o antes e o depois lado a lado, sem mexer no seu cadastro.',
    link: { to: '/cenarios', label: 'Simular cenários' },
  },
  {
    id: 'sem-solucao',
    topic: 'uso',
    question: 'Apareceu “não existe um plano possível”. O que faço?',
    keywords: ['sem solucao', 'inviavel', 'nao existe', 'impossivel', 'erro', 'nao calcula', 'nao funciona'],
    answer:
      'Isso quer dizer que os limites informados se contradizem, normalmente porque as encomendas exigem mais ingredientes, horas ou dinheiro do que você tem. Confira as encomendas e as quantidades disponíveis. A tela de revisão aponta muitos desses casos antes do cálculo.',
    link: { to: '/planejar/revisao', label: 'Abrir a revisão' },
  },

  // --- Gestão --------------------------------------------------------------
  {
    id: 'custo-variavel',
    topic: 'gestao',
    question: 'O que é custo variável e custo fixo?',
    keywords: ['custo variavel', 'custo fixo', 'custos fixos', 'aluguel', 'das', 'diferenca custo'],
    answer:
      'Custo variável muda conforme a quantidade produzida: ingredientes, embalagens, gás usado na produção. Custo fixo existe mesmo sem produzir: aluguel, internet, o DAS mensal do MEI. A OPTIMA usa só o custo variável para decidir o que produzir; os fixos você paga de qualquer forma.',
  },
  {
    id: 'margem',
    topic: 'gestao',
    question: 'O que é margem de contribuição?',
    keywords: ['margem', 'margem de contribuicao', 'lucro por unidade', 'quanto ganho por unidade'],
    answer:
      'É o preço de venda menos o custo variável de uma unidade. Ela “contribui” para pagar os custos fixos e, depois, vira lucro. É o número que a OPTIMA chama de lucro por unidade.',
  },
  {
    id: 'equilibrio',
    topic: 'gestao',
    question: 'Como calculo o ponto de equilíbrio?',
    keywords: ['ponto de equilibrio', 'equilibrio', 'empatar', 'pagar as contas', 'quanto preciso vender'],
    answer:
      'Divida os custos fixos do período pela margem de contribuição por unidade. Exemplo: custos fixos de R$ 600 por mês e margem de R$ 6 por unidade → 600 ÷ 6 = 100 unidades por mês só para empatar. Com vários produtos, use a margem média da sua combinação de vendas.',
  },
  {
    id: 'preco',
    topic: 'gestao',
    question: 'Como definir o preço de venda?',
    keywords: ['preco de venda', 'formar preco', 'precificar', 'precificacao', 'quanto cobrar', 'aumentar preco'],
    answer:
      'Comece pelo custo variável por unidade, some uma parte dos custos fixos e a margem de lucro que você deseja, e compare com o preço da concorrência e com o que seu cliente aceita pagar. Depois, use “Simular cenários” para ver o efeito de um novo preço na produção e no lucro.',
  },
  {
    id: 'gargalo-gestao',
    topic: 'gestao',
    question: 'O que é gargalo de produção?',
    keywords: ['gargalo', 'limita', 'limitando', 'capacidade', 'restricao', 'falta'],
    answer:
      'É o recurso que acaba primeiro e impede de produzir mais, como o chocolate, o forno ou suas horas. Investir no gargalo costuma dar mais resultado do que investir em recursos que já sobram. Nos resultados, ele aparece como “Esgotado: limita a produção”.',
  },
  {
    id: 'lucro-fixo',
    topic: 'gestao',
    question: 'O lucro mostrado é o lucro final do negócio?',
    keywords: ['lucro final', 'lucro real', 'lucro liquido', 'lucro mostrado', 'descontar'],
    answer:
      'Não. É a soma das margens de contribuição (receita menos custos variáveis). Para chegar ao lucro final, desconte os custos fixos do período, como aluguel e o DAS do MEI.',
  },

  // --- Conceitos -----------------------------------------------------------
  {
    id: 'pl',
    topic: 'conceitos',
    question: 'O que é Programação Linear?',
    keywords: ['programacao linear', 'pesquisa operacional', 'modelo matematico', 'otimizacao', 'otimizar'],
    answer:
      'É uma técnica da Pesquisa Operacional para escolher a melhor decisão (maior lucro ou menor custo) respeitando limites. Na OPTIMA, as decisões são as quantidades de cada produto, o objetivo é o lucro ou o custo e os limites são seus recursos e suas vendas.',
  },
  {
    id: 'simplex',
    topic: 'conceitos',
    question: 'Como funciona o Método Simplex?',
    keywords: ['simplex', 'metodo simplex', 'algoritmo', 'como calcula', 'iteracao'],
    answer:
      'O Simplex parte de um plano possível e, a cada passo (iteração), troca para um plano vizinho melhor, andando pelos “cantos” da região de planos possíveis, até que nenhuma troca melhore o resultado. A OPTIMA usa a versão em duas fases, que também detecta quando não há solução ou quando o lucro não teria limite.',
  },
  {
    id: 'preco-sombra',
    topic: 'conceitos',
    question: 'O que é preço-sombra?',
    keywords: ['preco sombra', 'preco-sombra', 'valor do recurso', 'quanto vale', 'a mais', 'dual'],
    answer:
      'É quanto o resultado melhora com uma unidade a mais de um recurso esgotado, por exemplo “cada kg de chocolate a mais renderia até R$ X”. Vale para aumentos pequenos: depois de certo ponto, outro recurso passa a limitar. Recursos que sobram têm preço-sombra zero.',
  },
  {
    id: 'custo-reduzido',
    topic: 'conceitos',
    question: 'Por que um produto lucrativo ficou de fora?',
    keywords: ['ficou de fora', 'nao entrou', 'custo reduzido', 'nao produzir', 'zero unidades'],
    answer:
      'Porque ele usa recursos escassos que rendem mais em outros produtos. O “custo reduzido” diz quanto ele precisaria lucrar a mais por unidade para entrar no plano. Pergunte “por que não produzir” seguido do nome do produto para ver o número do seu cálculo.',
  },
  {
    id: 'inteiro',
    topic: 'conceitos',
    question: 'Qual a diferença entre o resultado contínuo e o inteiro?',
    keywords: ['inteiro', 'continuo', 'arredondar', 'arredondamento', 'branch and bound', 'programacao linear inteira'],
    answer:
      'O Simplex trata as quantidades como se pudessem ser fracionadas (12,5 bolos) e dá o melhor resultado teórico. Para produtos vendidos por unidade, a OPTIMA usa Programação Linear Inteira pelo método Branch and Bound, que resolve vários problemas com o Simplex até achar a melhor combinação inteira. Só arredondar pode ultrapassar um limite ou dar um resultado pior.',
  },
  {
    id: 'folga',
    topic: 'conceitos',
    question: 'O que é folga?',
    keywords: ['folga', 'sobra', 'sobrou', 'sobram', 'nao usado'],
    answer:
      'Folga é o quanto sobra de um recurso depois da produção recomendada. Um recurso com folga não limita a produção agora: ter mais dele não aumenta o lucro, e você pode até comprar menos.',
  },
  {
    id: 'multiplas',
    topic: 'conceitos',
    question: 'O que quer dizer “mais de um plano igualmente bom”?',
    keywords: ['multiplas solucoes', 'mais de um plano', 'igualmente bom', 'empate', 'alternativa'],
    answer:
      'Às vezes duas combinações diferentes dão exatamente o mesmo resultado. A OPTIMA mostra uma delas e avisa; você pode escolher a mais prática para sua rotina sem perder lucro.',
  },
  {
    id: 'hipoteses',
    topic: 'conceitos',
    question: 'Quais são os limites da Programação Linear?',
    keywords: ['hipotese', 'hipoteses', 'limitacao', 'limitacoes', 'limites da programacao linear', 'limites do modelo', 'limites da recomendacao', 'confiavel', 'precisao', 'certeza'],
    answer:
      'O modelo supõe que lucro e uso de recursos crescem na mesma proporção da quantidade (proporcionalidade e aditividade) e que os dados são conhecidos com certeza no período. Na prática, preços e vendas variam: use o resultado como apoio, teste cenários e revise os dados com frequência.',
  },

  // --- Sobre ---------------------------------------------------------------
  {
    id: 'ia',
    topic: 'sobre',
    question: 'Este assistente usa inteligência artificial?',
    keywords: ['ia', 'inteligencia artificial', 'chatgpt', 'robo', 'quem responde', 'gpt'],
    answer:
      'Não. É um assistente gratuito que funciona no seu navegador, com respostas preparadas para a OPTIMA e com os números do seu último cálculo. Ele não gera textos novos e não envia suas perguntas para nenhum servidor. Uma versão com IA está prevista como possível serviço futuro e ainda não existe.',
  },
  {
    id: 'gratis',
    topic: 'sobre',
    question: 'A OPTIMA é gratuita?',
    keywords: ['gratis', 'gratuito', 'gratuita', 'pagar', 'preco da optima', 'assinatura', 'premium'],
    answer:
      'Sim. Todas as funções desta versão são gratuitas e funcionam sem cadastro. Serviços pagos, como a integração com IA, aparecem no projeto apenas como possibilidade futura.',
  },
];
