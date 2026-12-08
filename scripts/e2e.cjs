/**
 * Teste de ponta a ponta do fluxo completo (cadastro do zero → cálculo →
 * cenários → assistente) em 3 tamanhos de tela, no build de produção.
 * Uso: BASE_PATH=/Plataforma-Optima-/ npm run build && npm run preview  (outro terminal)
 *      npm run e2e
 * Requer Playwright com Chromium instalado.
 * Valores conferíveis à mão: a trufa rende mais por grama de chocolate e por
 * minuto, então o ótimo é 100 trufas (limite de venda), 0 bolos, lucro R$ 280.
 */
const { chromium, devices } = require('playwright');
const BASE = (process.env.E2E_URL || 'http://localhost:4173/Plataforma-Optima-').replace(/\/$/, '');
const OUT = process.env.E2E_OUT || 'e2e-screenshots';
require('node:fs').mkdirSync(OUT, { recursive: true });
const D = OUT + '/';
const sizes = [['desktop', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['tablet', devices['iPad (gen 7)']], ['celular', devices['iPhone 13']]];
const ok = (c, m) => { if (!c) throw new Error('FALHOU: ' + m); };
(async () => {
  const b = await chromium.launch();
  for (const [name, opts] of sizes) {
    const ctx = await b.newContext(opts); const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => m.type() === 'error' && errs.push(m.text()));
    pg.on('dialog', d => d.accept());
    const shot = (s) => pg.screenshot({ path: `${D}${name}-${s}.png`, fullPage: true });
    const widthOk = async (where) => { const w = await pg.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('body *')].filter(e => !e.closest('[class*=overflow-x-auto],[class*=overflow-hidden],pre,.sr-only')).map(e => Math.ceil(e.getBoundingClientRect().right))) - window.innerWidth); ok(w <= 0, `${where}: rolagem horizontal ${w}px`); };
    try {
      await pg.goto(BASE + '/planejar'); await pg.waitForTimeout(800);
      await pg.getByRole('button', { name: 'Começar' }).click(); await pg.waitForURL(/negocio/);
      await pg.getByLabel('Qual é o nome do seu negócio?').fill('Doces Teste');
      await pg.getByRole('link', { name: /Continuar: Recursos/ }).click(); await pg.waitForURL(/recursos/); await pg.waitForTimeout(300);
      await pg.getByLabel('Qual é o nome?').fill('Chocolate');
      await pg.getByLabel(/Quanto você tem disponível/).fill('2');
      await pg.getByLabel('Preço pago (R$)').fill('50');
      await pg.getByRole('button', { name: 'Adicionar', exact: true }).click();
      await pg.getByRole('button', { name: 'Adicionar horas de trabalho' }).click();
      await pg.getByLabel(/Quantas horas/).fill('10');
      await pg.getByRole('button', { name: 'Adicionar', exact: true }).click();
      await widthOk('recursos'); await shot('1-recursos');
      await pg.getByRole('link', { name: /Continuar: Produtos/ }).click(); await pg.waitForURL(/produtos/); await pg.waitForTimeout(300);
      const product = async (n, price, choc, min, cost) => {
        await pg.getByLabel('Qual é o nome do produto?').fill(n);
        await pg.getByLabel('Por quanto você vende uma unidade?').fill(price);
        await pg.getByLabel('Quantidade de Chocolate por unidade').fill(choc);
        await pg.getByLabel('Quantidade de Horas de trabalho por unidade').fill(min);
        if (cost) await pg.getByLabel('Custo por unidade').fill(cost);
        else await pg.getByText('Calcular para mim').click();
      };
      await product('Bolo', '15', '100', '20', null);
      ok(await pg.getByText('Cada unidade vendida deixa R$ 10,00').isVisible(), 'margem do bolo calculada (15 − 0,1 kg × 50)');
      await shot('2-produto');
      await pg.getByRole('button', { name: 'Adicionar produto' }).last().click();
      await pg.getByRole('button', { name: 'Adicionar produto' }).click();
      await product('Trufa', '4', '20', '3', '1,20');
      await pg.getByRole('button', { name: 'Adicionar produto' }).last().click();
      await widthOk('produtos');
      await pg.getByRole('link', { name: /Continuar: Vendas/ }).click(); await pg.waitForURL(/vendas/); await pg.waitForTimeout(300);
      const max = pg.getByLabel(/consegue vender .*no máximo/);
      await max.nth(0).fill('30'); await max.nth(1).fill('100');
      await pg.getByRole('link', { name: /Continuar: Objetivo/ }).click(); await pg.waitForURL(/objetivo/);
      await pg.getByRole('link', { name: /Continuar: Revisão/ }).click(); await pg.waitForURL(/revisao/); await pg.waitForTimeout(300);
      ok(await pg.getByText('Tudo certo para calcular').isVisible(), 'revisão sem problemas');
      await widthOk('revisão'); await shot('3-revisao');
      await pg.getByRole('button', { name: 'Calcular minha produção' }).click(); await pg.waitForURL(/resultados/); await pg.waitForTimeout(800);
      const body = (await pg.locator('body').innerText()).replace(/\u00a0/g, ' ');
      ok(body.includes('100 un. de Trufa'), 'recomenda 100 trufas');
      ok(body.includes('R$ 280,00'), 'lucro R$ 280,00');
      ok(body.includes('Bolo não entrou no plano'), 'explica o bolo fora');
      await widthOk('resultados'); await shot('4-resultados');
      await pg.reload(); await pg.waitForTimeout(800);
      ok((await pg.locator('body').innerText()).replace(/\u00a0/g, ' ').includes('R$ 280,00'), 'resultado persiste após recarregar');
      await pg.getByRole('link', { name: 'Simular cenários' }).first().click(); await pg.waitForURL(/cenarios/); await pg.waitForTimeout(500);
      await pg.locator('button.rounded-full').first().click(); await pg.waitForTimeout(400);
      ok((await pg.locator('body').innerText()).includes('Lado a lado'), 'cenário comparado');
      await widthOk('cenários'); await shot('5-cenarios');
      await pg.goto(BASE + '/ajuda'); await pg.waitForTimeout(600);
      await pg.getByLabel('Sua pergunta').fill('por que nao produzir bolo?'); await pg.getByRole('button', { name: 'Enviar pergunta' }).click(); await pg.waitForTimeout(300);
      ok((await pg.locator('body').innerText()).includes('Resposta montada com os números do seu cálculo'), 'assistente contextual');
      await widthOk('ajuda'); await shot('6-ajuda');
      await pg.goto(BASE + '/meus-dados'); await pg.waitForTimeout(500); await widthOk('meus dados');
      console.log(name, 'OK', errs.length ? errs : '(sem erros no console)');
    } catch (e) { console.log(name, e.message.split('\n')[0]); process.exitCode = 1; await shot('falha'); }
    await ctx.close();
  }
  await b.close();
})();
