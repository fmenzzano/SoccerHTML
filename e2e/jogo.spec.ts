import { expect, test, type Page } from '@playwright/test';
import { LEVE, arrastar, fase } from './apoio';

/* eslint-disable @typescript-eslint/no-explicit-any */
const J = (p: Page, f: string) => p.evaluate(`(() => { const { palco, loja } = window.__jogo; const s = loja.useLoja.getState(); return ${f}; })()`) as Promise<any>;
const abrir = async (page: Page) => {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await page.goto(`./?teste=1${LEVE}`);
  return erros;
};

test('primeiro acesso: chuta em segundos, vê o resultado e chega ao menu', async ({ page, context }, info) => {
  const cdp = await context.newCDPSession(page);
  const foto = (n: string) => page.screenshot({ path: `.shots/${info.project.name}-${n}.png`, scale: 'css' });
  const erros = await abrir(page);
  await fase(page, 'mira');
  await expect(page.getByText('Põe o dedo na bola')).toBeVisible();
  await foto('1-primeiro');

  // Arraste curto cancela sem gastar o lance.
  await arrastar(page, cdp, { x: 0.5, y: 0.77 }, 100);
  await expect(page.getByText('Arraste da bola até o gol')).toBeVisible();
  expect(await J(page, 's.resultado')).toBeNull();

  await arrastar(page, cdp, { x: 0.24, y: 0.35 }, 170);
  await fase(page, 'fim');
  await foto('2-resultado');
  await page.getByRole('button', { name: 'Ir para o menu' }).click();
  await expect(page.getByRole('heading', { name: 'Camisa 10' })).toBeVisible();
  await page.waitForTimeout(400);
  await foto('3-menu');
  await page.getByRole('button', { name: 'Opções' }).click();
  await page.getByRole('switch', { name: /Som/ }).click();
  await foto('4-opcoes');
  await page.getByRole('button', { name: 'Pronto' }).click();
  await expect(page.getByRole('button', { name: 'Ligar som' })).toBeVisible();
  for (const t of ['Bola rolando', 'Falta']) {
    await page.getByRole('button', { name: t }).click();
    await fase(page, 'mira');
    await foto(`5-${t}`);
    await page.getByRole('button', { name: 'Voltar ao menu' }).click();
  }
  expect(erros).toEqual([]);
});

test('o gesto acerta onde o dedo termina', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await abrir(page);
  await fase(page, 'mira');
  const { height: h, width: w } = page.viewportSize()!;
  for (const [x, y] of [[-3, 2], [3, 2], [2.6, 0.5], [-2, 0.4], [0, 3.6]] as const) {
    await page.evaluate('window.__jogo.loja.primeiroChute()');
    await fase(page, 'mira');
    const p = await J(page, `palco.telaDe(${x}, ${y}, 0)`);
    await arrastar(page, cdp, { x: p.x / w, y: p.y / h }, 200);
    const c = await J(page, 'palco.resultado.comando');
    expect(Math.abs(c.alvoX - x)).toBeLessThan(0.15);
    expect(Math.abs(c.alvoY - y)).toBeLessThan(0.15);
    expect(c.forca).toBeGreaterThan(0.3);
  }
});

test('desafio completo, com página fechada no meio', async ({ page, context }, info) => {
  test.setTimeout(240_000);
  const cdp = await context.newCDPSession(page);
  const erros = await abrir(page);
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.loja.comecarDesafio()');

  for (let i = 0; i < 10; i++) {
    await fase(page, 'mira');
    await arrastar(page, cdp, { x: i % 2 ? 0.28 : 0.72, y: 0.34 }, 180, i % 3 === 2 ? 0.1 : 0);
    expect((await J(page, 's.marcas')).length).toBe(i + 1);
    if (i === 3) {
      // Fecha logo depois do toque: o resultado já tem de estar salvo.
      const antes = await J(page, 's.marcas');
      await page.waitForTimeout(150);
      await page.reload();
      await page.getByRole('button', { name: 'Continuar no chute 5' }).click();
      expect(await J(page, 's.marcas')).toEqual(antes);
      continue;
    }
    // Rebote: bate de novo se sobrar.
    for (;;) {
      await fase(page, 'festa', 'mira', 'fim');
      if ((await J(page, 'palco.faseAtual')) !== 'mira') break;
      await arrastar(page, cdp, { x: 0.3, y: 0.38 }, 180);
    }
    if (i === 4) await page.screenshot({ path: `.shots/${info.project.name}-6-desafio.png`, scale: 'css' });
    await page.evaluate('window.__jogo.palco.encerrar()');
    await page.getByRole('button', { name: i === 9 ? 'Ver resultado' : 'Próximo chute' }).click();
  }
  await expect(page.getByRole('button', { name: 'Jogar de novo' })).toBeVisible();
  await page.screenshot({ path: `.shots/${info.project.name}-7-placar.png`, scale: 'css' });
  expect((await J(page, 's.marcas')).length).toBe(10);
  expect(await J(page, 's.salvo.desafio')).toBeNull();
  // Primeiro desafio: qualquer pontuação é recorde, mesmo com rebote no último chute.
  expect(await J(page, 's.bateuRecorde')).toBe((await J(page, 's.salvo.recorde')) > 0);
  expect(erros).toEqual([]);
});

test('amostra do boneco novo: baixa, joga os dois lances e troca de corpo no mesmo lance', async ({ page, context }, info) => {
  const cdp = await context.newCDPSession(page), pedidos: string[] = [];
  page.on('request', (r) => { if (r.url().includes('atleta.bin')) pedidos.push(r.url()); });
  // Internet lenta de propósito.
  await page.route('**/atleta.bin', async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
  const erros = await abrir(page);
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.loja.salvar({ tutorial: true })');
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')");
  // Quem não abre a amostra não paga o download.
  expect(pedidos).toEqual([]);
  await page.locator('.amostra').getByRole('button', { name: /^Chute/ }).click();
  // O lance anterior também está em 'mira': só vale depois que o boneco baixou e montou.
  await expect(page.getByText('Baixando o boneco novo')).toBeVisible();
  await page.waitForFunction('window.__jogo.palco.modelo !== null', null, { timeout: 45_000 });
  await fase(page, 'mira');
  expect(pedidos).toHaveLength(1);
  await page.screenshot({ path: `.shots/${info.project.name}-amostra.png`, scale: 'css' });
  await arrastar(page, cdp, { x: 0.62, y: 0.36 }, 180);
  await fase(page, 'festa', 'fim');
  await page.evaluate('window.__jogo.palco.encerrar()');
  const bola = await J(page, 's.sit.bola');
  await page.getByRole('button', { name: 'Mesmo lance com o boneco atual' }).click();
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo')).toBeNull();
  expect(await J(page, 's.sit.bola')).toEqual(bola);
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')");
  await page.locator('.amostra').getByRole('button', { name: /^Drible/ }).click();
  await page.waitForFunction('window.__jogo.palco.emBote', null, { timeout: 45_000 });
  await page.evaluate('(() => { const q = window.__jogo.palco; q.fintar(-q.sit.bote.lado); })()');
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo !== null')).toBe(true);
  // Fora da amostra vale o boneco de sempre.
  await page.evaluate("window.__jogo.pratica.praticar('falta')");
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo')).toBeNull();
  expect(erros).toEqual([]);
});
