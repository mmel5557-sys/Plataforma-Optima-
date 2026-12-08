# OPTIMA — Identidade visual

A referência visual completa, com todos os componentes, está na própria plataforma em
**/guia-visual** (link no rodapé). Os valores ficam em `src/styles.css`.

## Conceito
Tecnologia e confiança sem parecer um sistema empresarial complicado: fundo claro, cards bem
definidos, muito espaço em branco e animações discretas.

**Símbolo:** um polígono, a "região viável" da Programação Linear (todas as produções que cabem
nos recursos), com um ponto destacado num vértice: a solução ótima, que é onde o Simplex a encontra.

## Cores
| Papel | Cor | Uso |
|---|---|---|
| Roxo 700 `#56318f` | Ação | Botões principais, navegação ativa, foco |
| Vinho 600 `#8f2f4c` | Resultado | Números-chave, ação "Calcular", destaques |
| Grafite 50 `#f7f6f9` | Fundo | Fundo das páginas |
| Grafite 800 `#2c2833` | Texto | Texto principal |

Roxo e vinho dividem o protagonismo: o roxo conduz e o vinho destaca. Nenhuma das duas é usada
como fundo dominante.

**Estados** (sempre com ícone + texto): sucesso `#1f7a50`, atenção `#94600f`, erro `#b42b2b`, info `#2b5f9e`.

**Gráficos:** roxo `#6b3fb3` → vinho `#b0476a` → verde-água `#2bb3a0` → âmbar `#c98a12`, nessa ordem
fixa. A paleta foi validada por script para os três tipos de daltonismo (separação ΔE ≥ 13,8 entre
qualquer par) e para a diferença para visão normal (ΔE ≥ 18,5). Limite de 4 séries por gráfico.
Verde-água e âmbar têm contraste abaixo de 3:1 sobre o branco, por isso os gráficos sempre trazem
rótulos visíveis ou uma tabela.

## Tipografia
**Plus Jakarta Sans** (variável), servida pelo próprio site, sem Google Fonts e sem rastreamento.
Números com algarismos tabulares para alinhar valores.

## Componentes
Botão (primário roxo, destaque vinho, secundário, fantasma), card, campo guiado (pergunta,
explicação, "como encontrar", exemplo, unidade, erro), progresso do preenchimento, indicador (KPI),
selo, mensagem, tabela, estado vazio.

## Acessibilidade
Foco visível, link "pular para o conteúdo", cor nunca como única informação, contraste de texto
adequado, respeito a "reduzir movimento" do sistema e navegação por teclado.
