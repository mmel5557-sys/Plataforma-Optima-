# OPTIMA

Plataforma gratuita de apoio à decisão para microempreendedores individuais (MEIs) do setor
alimentício. A partir dos produtos, custos e recursos do negócio, a OPTIMA monta um modelo de
**Programação Linear** e o resolve pelo **Método Simplex**, apresentando a recomendação de
produção em linguagem simples.

Projeto Final de Curso de Administração.

> **Status:** em desenvolvimento. Veja o andamento em [`docs/PLANEJAMENTO.md`](docs/PLANEJAMENTO.md).

## Tecnologias

TypeScript 6 · React 19 · Tailwind CSS 4 · Vite 8 · TanStack Start (modo SPA, páginas
pré-renderizadas) · Vitest 4 · GitHub Pages.

Tudo roda no navegador do usuário: não há servidor nem banco de dados. Os dados ficam no
armazenamento local do navegador.

## Executar no seu computador

Requisitos: [Node.js](https://nodejs.org) 22 ou mais recente e **npm 11**.

```bash
npm install -g npm@11
```

```bash
npm install
```

```bash
npm run dev
```

Abra http://localhost:3000.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (atualiza a página ao salvar) |
| `npm test` | Executa os testes automatizados |
| `npm run e2e` | Teste de ponta a ponta em 3 tamanhos de tela (requer `npm run preview` rodando e Playwright instalado) |
| `npm run typecheck` | Verifica os tipos do TypeScript |
| `npm run build` | Gera o site final em `dist/client` |
| `npm run preview` | Serve o site final localmente, como no GitHub Pages |

Para conferir o site final exatamente como ficará no GitHub Pages (no subcaminho `/Plataforma-Optima-/`):

```bash
BASE_PATH=/Plataforma-Optima-/ npm run build
```

```bash
BASE_PATH=/Plataforma-Optima-/ npm run preview
```

## Publicar no GitHub Pages

A publicação é automática (arquivo `.github/workflows/deploy.yml`):

1. No GitHub, abra o repositório → **Settings → Pages** → em **Source**, escolha **GitHub Actions**.
2. Envie as alterações para a branch `main`. O GitHub executa os testes, gera o site e o publica.
3. O endereço fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

Se os testes falharem, o site **não** é publicado. A versão anterior continua no ar.

## Organização do código

```
src/
├── optimization/   Motor matemático: Simplex (duas fases) e Branch and Bound (PLI)
├── design-system/  Componentes visuais (botões, cards, campos guiados…)
├── content/        Textos do preenchimento guiado
├── features/       Funcionalidades (assistente, resultados, cenários…)
├── routes/         Páginas (cada arquivo é um endereço do site)
├── app/            Estrutura geral (menu, rodapé)
├── lib/            Utilidades (formatação em reais, leitura de números)
└── styles.css      Tokens da identidade visual
```
