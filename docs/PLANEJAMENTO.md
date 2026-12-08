# OPTIMA — Planejamento Técnico (Etapa 1)

> Status: **Etapa 1 concluída, exceto a leitura do PFC**: o documento ainda não foi enviado ao projeto.
> Já implementado e testado: **motor Simplex + Branch and Bound** (prova de conceito da parte mais arriscada).
> Ainda **não** implementado: interface, cadastros, assistente, simulações, armazenamento.

---

## 1. Situação encontrada

- A pasta do projeto estava **vazia**: nenhum código existente e **nenhum documento do PFC**.
- Por isso, este planejamento se baseia apenas no briefing. Quando o PFC for adicionado
  (sugestão: `docs/pfc/`), vou confrontar este plano com a metodologia, o estudo de caso e os
  requisitos do documento e apontar qualquer divergência antes de implementar.

## 2. Requisitos identificados

| # | Módulo | Requisito principal |
|---|--------|--------------------|
| R1 | Apresentação | Página inicial acolhedora, explica a finalidade, convida a começar |
| R2 | Negócio | Período de planejamento (dia/semana/mês) e dados gerais |
| R3 | Produtos | CRUD de produtos: preço, custo, receita (insumos por unidade), tempo, demanda mín./máx. |
| R4 | Recursos | CRUD de recursos com unidade e disponibilidade (insumos, embalagens, horas, equipamentos, orçamento) |
| R5 | Objetivo | Maximizar lucro **ou** minimizar custo (com exigência de produção mínima) |
| R6 | Revisão | Resumo + detecção de dados ausentes, inconsistentes ou incompatíveis |
| R7 | Motor | Modelo de PL construído dinamicamente, Simplex, detecção de inviável/ilimitado |
| R8 | Inteiros | Tratamento honesto de unidades inteiras (PLI), sem arredondar às cegas |
| R9 | Resultados | Painel com quantidades, receita, custo, lucro, uso de recursos, gargalos, comparação com situação atual |
| R10 | Interpretação | Textos gerados **a partir do resultado real** (não genéricos) |
| R11 | Cenários | "E se…?" sem refazer cadastro; comparação original × novo |
| R12 | Assistente | Gratuito, offline, modular (pronto para IA no futuro) |
| R13 | Dados | Persistência local, aviso claro de que não há nuvem, exportar/importar backup |
| R14 | Demonstração | Exemplo com dados **fictícios claramente identificados** |
| R15 | Qualidade | Testes unitários, de integração e de responsividade |
| R16 | Publicação | Hospedagem estática gratuita (GitHub Pages) |

## 3. Tecnologias escolhidas (e por quê)

| Tecnologia | Uso | Motivo |
|---|---|---|
| **React + TypeScript** | Interface | Componentes reutilizáveis; TypeScript evita erros de tipo (ex.: somar texto com número), que é crítico num sistema de cálculo |
| **Vite** | Build/servidor local | Rápido, configuração mínima, gera site estático para o GitHub Pages |
| **Tailwind CSS** | Estilo | Os tokens da identidade visual (cores, tipografia, espaçamentos) ficam centralizados; nada de CSS solto e inconsistente |
| **React Router (HashRouter)** | Navegação | O GitHub Pages não reescreve URLs; com `#/rota`, recarregar a página nunca dá erro 404 |
| **Zustand + persist** | Estado e `localStorage` | Muito mais simples que Redux; o "persist" salva automaticamente no navegador |
| **Zod** | Validação | Uma única definição das regras de dados serve para formulários, importação de backup e migração de versões |
| **Recharts** | Gráficos | Gratuito, baseado em SVG (nítido em qualquer tela), API em React |
| **lucide-react** | Ícones | Conjunto único, traço consistente, leve |
| **Simplex próprio em TypeScript** | Motor matemático | Ver seção 5 |
| **Vitest** | Testes unitários | Integrado ao Vite, rápido |
| **Playwright** | Testes de ponta a ponta e responsividade | Simula celular, tablet e computador num navegador real |
| **GitHub Actions + Pages** | Publicação | Gratuito; cada atualização no GitHub publica o site sozinha |

Descartados: back-end/banco de dados (custo e manutenção; o cálculo roda no navegador),
bibliotecas de formulário pesadas (o assistente guiado tem passos pequenos),
Chart.js (API imperativa, integra pior com React).

## 4. Arquitetura

A regra principal é **separar o negócio da matemática**:

```
 Interface (React)  ──►  Domínio do negócio  ──►  Construtor do modelo  ──►  Simplex
  formulários guiados     produtos, recursos,      transforma o negócio      resolve o PL
  painéis, gráficos       receitas, validações     em max/min c·x, Ax≤b
        ▲                                                                      │
        └──────────────  Interpretação gerencial  ◄────────────────────────────┘
                         (textos, gargalos, preços-sombra em linguagem simples)
```

Cada camada é testável sozinha. O Simplex não sabe o que é "brigadeiro", então pode ser
validado com problemas clássicos dos livros de Pesquisa Operacional.

### Estrutura de pastas

```
optima/
├── docs/                     planejamento, decisões, guia de publicação, PFC
├── src/
│   ├── app/                  rotas, layout, provedores
│   ├── design-system/        tokens + componentes (Button, Card, Field, Stepper, Table…)
│   ├── domain/               tipos do negócio, esquemas Zod, cálculos (custo, margem)
│   ├── optimization/         ✅ motor matemático (genérico)
│   │   ├── types.ts          ✅ modelo de PL
│   │   ├── simplex.ts        ✅ Simplex duas fases + duais + custos reduzidos
│   │   ├── branchAndBound.ts ✅ PLI (unidades inteiras)
│   │   ├── modelBuilder.ts   ⏳ negócio → modelo de PL
│   │   └── analysis.ts       ⏳ gargalos, sensibilidade, geração de textos
│   ├── features/
│   │   ├── landing/          ⏳ página inicial
│   │   ├── wizard/           ⏳ preenchimento guiado (etapas)
│   │   ├── products/         ⏳
│   │   ├── resources/        ⏳
│   │   ├── objective/        ⏳
│   │   ├── review/           ⏳
│   │   ├── results/          ⏳
│   │   ├── scenarios/        ⏳
│   │   └── assistant/        ⏳ (interface `AssistantProvider` plugável)
│   ├── storage/              ⏳ persistência, versão do esquema, exportar/importar
│   ├── content/              ⏳ textos de ajuda, glossário, base do assistente, exemplo demo
│   └── lib/                  ⏳ formatação pt-BR (R$, kg, h), utilidades
└── tests/e2e/                ⏳ Playwright
```

## 5. O motor matemático (já implementado)

**Por que implementação própria?** O PFC propõe o Simplex. Com o algoritmo dentro do projeto:
(a) o método é auditável e pode registrar cada pivoteamento num futuro "modo didático";
(b) obtemos **preços-sombra** e **custos reduzidos**, a base das explicações gerenciais;
(c) não há dependência externa. Os problemas de um MEI são pequenos, então o tableau denso é
instantâneo.

**Características**
- Simplex em **duas fases**: a Fase 1 encontra uma produção viável e, se não existir, informa
  **problema inviável**. A Fase 2 otimiza.
- Aceita `<=`, `>=`, `=`, lado direito negativo, maximização e minimização.
- Detecta **ilimitado** (ex.: lucro sem nenhum recurso limitando).
- Regra de Dantzig com troca para a **regra de Bland** em degeneração, o que impede a ciclagem
  (testado com o exemplo de Beale).
- Retorna, por restrição: uso, folga, se é gargalo e **preço-sombra**. Por produto: **custo reduzido**.

**Testes (212 aprovados)**
- Problemas clássicos com resposta conhecida: Wyndor Glass (Hillier & Lieberman), com
  solução (2, 6), lucro 36 e preços-sombra (0; 1,5; 1). Também minimização com `>=`,
  igualdades, restrições redundantes e o exemplo de ciclagem de Beale.
- Inviável, ilimitado e modelos malformados.
- **200 problemas aleatórios**. Quando há ótimo, o teste verifica um **certificado de dualidade**
  (viabilidade primal + viabilidade dual + `c·x = b·y`). Esse certificado é uma *prova*
  matemática de otimalidade; não depende de "comparar com outro programa".
- Branch and Bound conferido contra **enumeração exaustiva** em 60 problemas inteiros aleatórios.

## 6. Modelagem proposta (a validar com o PFC)

Variáveis de decisão: `x_j` = unidades do produto *j* no período.

**Maximizar lucro**
```
max  Σ (preço_j − custo_variável_j) · x_j
s.a. Σ consumo_ij · x_j ≤ disponível_i       (cada insumo, embalagem, horas, equipamento)
     Σ custo_variável_j · x_j ≤ orçamento    (se informado)
     x_j ≤ demanda_máx_j                     (se informada)
     x_j ≥ pedidos_mín_j                     (encomendas já fechadas, se houver)
     x_j ≥ 0
```

**Minimizar custo**: mesmas restrições de recursos, `min Σ custo_variável_j · x_j`, e a
revisão **exige** pelo menos uma quantidade mínima (por produto ou total). Sem isso a
resposta seria "não produza nada". O sistema bloqueia o cálculo e explica o motivo.

**Unidades inteiras**: o Simplex é sempre executado (resultado contínuo + preços-sombra).
Para produtos vendidos por unidade, o sistema também resolve a versão inteira por
**Branch and Bound**, que usa o Simplex em cada subproblema mas **é outro método (PLI)**.
O painel mostra os dois resultados, identificados com essa diferença.
Exemplo dos testes: o Simplex indica (2,25; 3,75) com lucro 41,25. Arredondar para (2; 4)
estoura um recurso. O ótimo inteiro verdadeiro é (0; 5), com lucro 40.

## 7. Preenchimento guiado (desenho)

Assistente em 6 passos com barra de progresso, salvamento automático e possibilidade de
voltar a qualquer passo:

1. **Seu negócio**: nome e período de planejamento ("Vamos planejar uma semana?")
2. **O que você usa para produzir**: recursos com unidade, quantidade e preço de compra (opcional)
3. **O que você vende**: produtos, preço e receita ("Para fazer 1 bolo você usa quanto de farinha?")
4. **Quanto consegue vender**: demanda máxima e encomendas fechadas
5. **Seu objetivo**: lucro máximo ou custo mínimo, com explicação de cada um
6. **Revisão**: resumo, alertas e "Calcular"

Cada campo terá: pergunta simples, explicação de onde achar a informação, exemplo,
unidade visível e validação imediata. Exemplo de alerta: *"O bolo usa 300 g de chocolate,
mas você só tem 200 g. Não dá para fazer nem 1 unidade."*

**Conversão de unidades**: o recurso fica em kg e a receita pode estar em g. O sistema
converte dentro de cada família (g/kg, ml/L, min/h, unidades), o que evita um dos erros de
preenchimento mais comuns.

## 8. Interpretação dos resultados (como os textos serão gerados)

Textos montados por regras a partir dos números reais do modelo, sem frases prontas:
- **Gargalos**: restrições com folga zero. *"O chocolate acabou: ele limitou a produção."*
- **Preço-sombra**: *"Cada 1 kg a mais de chocolate aumentaria o lucro em até R$ 18,40."*
  (com a ressalva de que vale dentro de uma faixa).
- **Custo reduzido**: *"A torta não entrou no plano. Ela passaria a valer a pena se o lucro
  por unidade subisse R$ 2,10."*
- **Sobras**: *"Sobram 3,2 kg de farinha e 6 horas de trabalho."*
- **Comparação com a situação atual**, se o usuário informar quanto produz hoje.

## 9. Assistente de dúvidas (gratuito e offline)

- Base de conhecimento local (FAQ + glossário) com busca por palavras-chave, tolerante a
  acentos e erros de digitação.
- **Respostas contextuais**: perguntas como "por que não devo fazer torta?" consultam o
  resultado calculado.
- Interface `AssistantProvider`: no futuro, um provedor de IA generativa pode ser plugado
  sem mexer no resto. A interface **não** sugerirá que existe IA generativa ilimitada e gratuita.

## 10. Armazenamento

- `localStorage` com **versão de esquema** e migrações, para que dados antigos continuem
  funcionando após atualizações.
- Aviso visível: *"Seus dados ficam apenas neste navegador, neste aparelho. Não há cópia na
  nuvem."*
- **Exportar/Importar** arquivo `.json` como backup manual e forma de trocar de aparelho.
- O exemplo demonstrativo é carregado à parte e marcado com selo **"Dados fictícios"**.

## 11. Riscos e dificuldades técnicas

| Risco | Mitigação |
|---|---|
| Erros numéricos de ponto flutuante | Tolerâncias, limpeza de resíduos, testes com certificado de dualidade ✅ |
| Usuário mistura unidades (g × kg) | Conversão por família de unidade e exibição explícita |
| Dupla contagem de custo (ingredientes + custo informado) | Decisão D2 abaixo |
| Preço-sombra mal interpretado | Sempre com ressalva "dentro de certa faixa"; análise de faixa em fase posterior |
| Branch and Bound lento em casos grandes | Limite de nós + aviso; casos de MEI são pequenos |
| Perda de dados ao limpar o navegador | Aviso + exportação de backup |
| Ambiente de desenvolvimento temporário | Código precisa estar num repositório GitHub (decisão D5) |

## 12. Decisões que preciso de você

- **D1 — Documento do PFC**: envie o arquivo para eu alinhar modelagem, termos e estudo de caso.
- **D2 — Custo variável**: recomendo **calcular automaticamente** a partir do preço de compra dos
  insumos × receita, mais um campo "outros custos por unidade" (gás, energia…), com opção de
  informar o total diretamente. Assim o MEI aprende de onde vem o custo e não há dupla contagem.
- **D3 — Período padrão**: recomendo **semana** (o usuário pode trocar).
- **D4 — Unidades inteiras**: recomendo exibir os dois resultados (Simplex contínuo + inteiro por
  Branch and Bound, claramente identificados) e usar o inteiro como recomendação prática.
  Se o PFC exigir apenas o Simplex, o inteiro vira opcional.
- **D5 — Repositório**: este ambiente é temporário. Para não perder o trabalho, é preciso
  conectar um repositório GitHub (que também será usado para publicar no GitHub Pages).

## 13. Próximas etapas

| Etapa | Entregas | Como valido |
|---|---|---|
| 2 — Identidade e estrutura | Tokens (roxo/vinho equilibrados), tipografia, componentes, navegação, telas vazias navegáveis | Revisão visual por screenshots em 3 tamanhos de tela |
| 3a — Domínio + modelo | Tipos, validações, conversão de unidades, `modelBuilder`, exemplo demo | Testes unitários |
| 3b — Assistente de preenchimento | 6 passos guiados + persistência | Testes + E2E |
| 3c — Resultados | Painel, gráficos, textos gerenciais | Testes com resultados conhecidos |
| 3d — Cenários | "E se…?" com comparação | Testes |
| 3e — Assistente de dúvidas | Base local + respostas contextuais | Testes de busca |
| 4 — Testes e ajustes | E2E, responsividade, revisão matemática | Relatório de testes |
| 5 — Publicação | GitHub Actions + Pages, README de execução e atualização | Site no ar |
