import { expect, test, type Page } from '@playwright/test';
import { criarSituacao } from '../src/core/cenarios';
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
    await page.getByRole('button', { name: 'Treino livre e desafio' }).click();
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

test('o corpo dos jogadores baixa uma vez só e vale em todos os lances', async ({ page, context }, info) => {
  const cdp = await context.newCDPSession(page), pedidos: string[] = [];
  page.on('request', (r) => { if (/atleta.*\.bin/.test(r.url())) pedidos.push(r.url()); });
  // Internet lenta de propósito: a abertura espera, sem trocar de boneco no meio do lance.
  await page.route(/atleta.*\.bin/, async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
  const erros = await abrir(page);
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo !== null')).toBe(true);
  await page.evaluate('window.__jogo.loja.salvar({ tutorial: true })');
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')");
  await page.evaluate("window.__jogo.pratica.praticar('falta')");
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo !== null')).toBe(true);
  await page.screenshot({ path: `.shots/${info.project.name}-corpo-falta.png`, scale: 'css' });
  await arrastar(page, cdp, { x: 0.62, y: 0.36 }, 180);
  await fase(page, 'festa', 'fim');
  await page.evaluate("window.__jogo.pratica.praticar('drible')");
  await page.waitForFunction('window.__jogo.palco.emBote', null, { timeout: 45_000 });
  await page.evaluate('(() => { const q = window.__jogo.palco; q.fintar(-q.sit.bote.lado); })()');
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo !== null')).toBe(true);
  expect(pedidos).toHaveLength(1);
  expect(erros).toEqual([]);
});

test('sem o arquivo do corpo o jogo abre com o boneco simples e troca quando a internet volta', async ({ page, context }) => {
  const cdp = await context.newCDPSession(page);
  await page.route(/atleta.*\.bin/, (r) => r.abort());
  await abrir(page);
  await page.waitForFunction("['entrada', 'mira'].includes(window.__jogo?.palco.faseAtual)", null, { timeout: 45_000 });
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo')).toBeNull();
  await arrastar(page, cdp, { x: 0.62, y: 0.36 }, 180);
  await fase(page, 'festa', 'fim');
  await page.unroute(/atleta.*\.bin/);
  await page.waitForFunction('window.__jogo.palco.pacote !== null', null, { timeout: 45_000 });
  await page.evaluate("window.__jogo.pratica.praticar('falta')");
  await fase(page, 'mira');
  expect(await J(page, 'palco.modelo !== null')).toBe(true);
});

test('drible: toda puxada mexe o jogador na hora, com o dedo longe da bola, na diagonal e antes do bote', async ({ page, context }, info) => {
  const cdp = await context.newCDPSession(page), erros = await abrir(page), toque = (type: string, touchPoints: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints });
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.loja.salvar({ tutorial: true })');
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')");
  for (const [nivel, puxa, espera] of [[50, 'livre', true], [50, 'diagonal', true], [50, 'cima', true], [50, 'cedo', null], [65, 'cedo', null], [50, 'errado', false]] as const) {
    await page.evaluate("window.__jogo.pratica.praticar('drible')");
    await page.waitForFunction("window.__jogo.palco.tipoAtual === 'drible' && ['entrada', 'mira'].includes(window.__jogo.palco.faseAtual) && !window.__jogo.palco.finta", null, { timeout: 45_000 });
    await page.evaluate(`(() => { const q = window.__jogo.palco; q.folgaTempo = 40; q.atr = { ...q.atr, drible: ${nivel}, repertorio: ${nivel} }; if ('${puxa}' === 'cedo') q.sit.bote.quando = 99;
      // Guarda a resposta: em máquina lenta a finta acaba antes de o teste olhar.
      delete q.puxar; q.visto = null; const puxar = q.puxar; q.puxar = (x) => { puxar.call(q, x); q.visto ??= q.finta; }; })()`);
    if (puxa !== 'cedo') await page.waitForFunction('window.__jogo.palco.emBote', null, { timeout: 45_000 });
    if (puxa === 'livre') await page.screenshot({ path: `.shots/${info.project.name}-drible-setas.png`, scale: 'css' });
    const lado = Number(await J(page, 'palco.sit.bote.lado')), l = puxa === 'errado' ? lado : -lado, [dx, dy] = puxa === 'cima' ? [2, -50] : puxa === 'diagonal' ? [l * 34, -42] : [l * 40, 3];
    await toque('touchStart', [{ x: 190, y: 620 }]);
    for (let i = 1; i <= 4; i++) await toque('touchMove', [{ x: 190 + (dx * i) / 4, y: 620 + (dy * i) / 4 }]);
    // Ainda com o dedo na tela, a resposta já saiu.
    const f = await J(page, 'palco.visto');
    await toque('touchEnd', []);
    expect(f).not.toBeNull();
    if (espera !== null) expect(f.ok).toBe(espera);
    if (puxa !== 'cima') expect(f.sai).toBe(l);
    if (!f.ok) await fase(page, 'festa', 'fim'); else await page.waitForFunction("window.__jogo.palco.tipoAtual === 'rolando'", null, { timeout: 45_000 });
  }
  await page.evaluate('window.__jogo.palco.folgaTempo = 1');
  expect(erros).toEqual([]);
});

test('fila de marcadores: passa por um, vem o outro; arrastar em cima de Chutar dribla, tocar chuta', async ({ page, context }, info) => {
  const cdp = await context.newCDPSession(page), erros = await abrir(page), toque = (type: string, touchPoints: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints });
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.loja.salvar({ tutorial: true })');
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')");
  const passa = async () => { await page.waitForFunction('window.__jogo.palco.emBote', null, { timeout: 45_000 }); await page.evaluate('(() => { const q = window.__jogo.palco; q.fintar(-q.sit.bote.lado); })()'); };
  const botao = page.getByRole('button', { name: 'Chutar' });
  for (const modo of ['arrasta', 'toca'] as const) {
    await page.evaluate("window.__jogo.pratica.praticar('fila')");
    await page.waitForFunction("window.__jogo.palco.fila?.vez === 0 && window.__jogo.palco.faseAtual === 'mira'", null, { timeout: 45_000 });
    await page.evaluate('window.__jogo.palco.folgaTempo = 40');
    await expect(botao).toHaveCount(0);
    await passa();
    await page.waitForFunction('window.__jogo.palco.fila?.vez === 1', null, { timeout: 45_000 });
    await expect(botao).toBeVisible();
    await page.screenshot({ path: `.shots/${info.project.name}-fila-${modo}.png`, scale: 'css' });
    if (modo === 'toca') { await page.evaluate('window.__jogo.palco.sit.bote.quando = 99'); await botao.tap(); }
    else {
      await page.waitForFunction('window.__jogo.palco.emBote', null, { timeout: 45_000 });
      const c = (await botao.boundingBox())!, x = c.x + c.width / 2, y = c.y + c.height / 2, l = -Number(await J(page, 'palco.sit.bote.lado'));
      await toque('touchStart', [{ x, y }]);
      for (let i = 1; i <= 4; i++) await toque('touchMove', [{ x: x + l * i * 9, y }]);
      await toque('touchEnd', []);
      expect(await J(page, "palco.finta !== null || palco.fila?.vez === 2 || palco.tipoAtual === 'rolando'")).toBe(true);
      await page.waitForFunction("window.__jogo.palco.fila?.vez === 2 || window.__jogo.palco.tipoAtual === 'rolando'", null, { timeout: 45_000 });
      if (await J(page, 'palco.fila?.vez === 2')) await passa();
    }
    await page.waitForFunction("window.__jogo.palco.tipoAtual === 'rolando' && window.__jogo.palco.fila === null", null, { timeout: 45_000 });
    await expect(botao).toHaveCount(0);
  }
  await page.evaluate('window.__jogo.palco.folgaTempo = 1');
  expect(erros).toEqual([]);
});

test('carretilha: dois toques na tela; um toque só não gasta o lance, e o nível escolhe a versão', async ({ page, context }, info) => {
  const cdp = await context.newCDPSession(page), erros = await abrir(page);
  const toca = async (x: number) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: 600 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.loja.salvar({ tutorial: true })');
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')");
  for (const [id, qual] of [['drible', null], ['carretilha', 'carretilha'], ['carretilha2', 'carretilha2']] as const) {
    await page.evaluate(`window.__jogo.pratica.praticar('${id}')`);
    await page.waitForFunction("window.__jogo.palco.tipoAtual === 'drible' && window.__jogo.palco.faseAtual === 'mira' && !window.__jogo.palco.finta", null, { timeout: 45_000 });
    await page.evaluate(`(() => { const q = window.__jogo.palco; q.folgaTempo = 40; if ('${id}' === 'drible') q.atr = { ...q.atr, drible: 60, repertorio: 60 }; delete q.puxar; q.visto = null; const puxar = q.puxar; q.puxar = (x) => { puxar.call(q, x); q.visto ??= q.finta; }; })()`);
    await page.waitForFunction('window.__jogo.palco.emBote', null, { timeout: 45_000 });
    await toca(200); expect(await J(page, 'palco.visto')).toBeNull();
    await page.waitForTimeout(600);
    await toca(200); await toca(206);
    const f = await J(page, 'palco.visto');
    if (!qual) { expect(f).toBeNull(); continue; }
    expect(f).toMatchObject({ ok: true, qual });
    await page.screenshot({ path: `.shots/${info.project.name}-${id}.png`, scale: 'css' });
    await page.waitForFunction("window.__jogo.palco.tipoAtual === 'rolando'", null, { timeout: 45_000 });
  }
  await page.evaluate('window.__jogo.palco.folgaTempo = 1');
  expect(erros).toEqual([]);
});

test('câmera do chute fica parada, e a bola não sai da tela no voo nem no replay', async ({ page }) => {
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  const casos = Array.from({ length: 8 }, (_, i) => ({ s: criarSituacao(i % 2 ? 'falta' : 'parada', 100 + i, 60), x: (i % 4) * 1.6 - 2.4 }));
  const r = await page.evaluate(`(() => {
    const q = window.__jogo.palco, v = q.cam.position.clone(), a = {}; cancelAnimationFrame(q.raf); q.r.render = () => {};
    for (const n of ['finalizacao', 'forca', 'efeito', 'passe', 'drible', 'velocidade', 'mentalidade']) a[n] = 75;
    return ${JSON.stringify(casos)}.map((k) => {
      q.montar(k.s, a); q.mudar('mira'); q.tempoJogo = 0; q.posicionarCamera(0);
      q.chutar({ alvoX: k.x, alvoY: 1.9, forca: 0.7, efeito: 0.2, contato: 'perfeito', atrasoContato: 0, cavadinha: false, tempoJogo: 0 });
      const p = q.cam.position.clone(), bate = q.grav.eventos.find((e) => ['bloqueio', 'corpo', 'espalmada', 'trave'].includes(e.tipo)); let andou = 0, fora = 0, voo = 0;
      for (let n = 0; n < 500 && q.fase !== 'fim'; n++) {
        q.passo(1 / 60); v.copy(q.bola.position).project(q.cam); const some = v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1;
        if (q.fase === 'replay' && some) fora++;
        if (q.fase === 'voo' && (!bate || q.tVoo < bate.t)) { voo++; andou = Math.max(andou, q.cam.position.distanceTo(p)); if (some) fora++; }
      }
      return { andou, fora, voo };
    });
  })()`) as { andou: number; fora: number; voo: number }[];
  for (const x of r) { expect(x.voo).toBeGreaterThan(5); expect(x.andou).toBeLessThan(0.05); expect(x.fora).toBe(0); }
});

test('vento da falta fica na tela da mira até a batida', async ({ page }) => {
  await page.goto('./?teste=1'); await fase(page, 'mira');
  const vento = page.locator('.vento');
  await expect(async () => { await page.evaluate("window.__jogo.pratica.praticar('falta')"); await expect(vento).toBeVisible({ timeout: 800 }); }).toPass();
  await fase(page, 'mira'); await page.waitForTimeout(2500);
  await expect(vento).toContainText(/Vento (fraco|médio|forte)/); await expect(vento).toContainText(/Leva a bola para a (direita|esquerda)/);
  const { width: w, height: h } = page.viewportSize()!;
  await page.mouse.move(w / 2, h * 0.8); await page.mouse.down();
  for (let i = 1; i < 8; i++) await page.mouse.move(w / 2 + i * 3, h * 0.8 - i * 42);
  await expect(vento).toBeVisible(); await page.mouse.up();
  await fase(page, 'voo'); await expect(vento).toBeVisible();
});

test('falta: uma linha só na mira, e uma arrastadinha no ar define a curva mesmo depois de soltar', async ({ page, context }, info) => {
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate('window.__jogo.loja.salvar({ tutorial: true })');
  await page.evaluate("window.__jogo.pratica.abrirSituacoes('menu')"); await page.evaluate("window.__jogo.pratica.praticar('falta')"); await fase(page, 'mira');
  const cdp = await context.newCDPSession(page), { width: w, height: h } = page.viewportSize()!;
  const dedo = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const [b, f] = await page.evaluate('[window.__jogo.palco.bolaNaTela(), window.__jogo.palco.telaDe(0, 1.8, 0)]') as { x: number; y: number }[];
  // Traço curvo: a bola sai com curva.
  await dedo('touchStart', b!.x, b!.y); for (let i = 1; i <= 10; i++) await dedo('touchMove', b!.x + ((f!.x - b!.x) * i) / 10 + Math.sin((Math.PI * i) / 10) * 45, b!.y + ((f!.y - b!.y) * i) / 10);
  await page.waitForFunction('window.__jogo.palco.miraFina.malha.visible && !window.__jogo.palco.previa.malha.visible');
  await expect(page.locator('.riscos')).toHaveCount(0);
  await page.screenshot({ path: `.shots/${info.project.name}-falta-mira.png`, scale: 'css' });
  await dedo('touchEnd'); await page.waitForFunction("['golpe', 'voo'].includes(window.__jogo.palco.faseAtual)");
  expect(Math.abs(await page.evaluate('window.__jogo.palco.res.comando.efeito') as number)).toBeGreaterThan(0.2);
  await expect(page.locator('.curvar')).toBeVisible();
  // Curta e rápida: o dedo sai logo e a curva continua.
  await dedo('touchStart', w / 2, h * 0.7); await dedo('touchMove', w / 2 - 12, h * 0.7); await dedo('touchMove', w / 2 - 30, h * 0.7); await dedo('touchEnd');
  const r = await page.evaluate('({ u: window.__jogo.palco.res.comando.puxoes.at(-1).u, trava: !window.__jogo.palco.podePuxar })') as { u: number; trava: boolean };
  expect(r.u).toBeLessThan(-0.55); expect(r.trava).toBe(true);
  await expect(page.locator('.curvar')).toHaveAttribute('data-lado', 'esq');
});

test('falta com curva no ar: o resultado salvo é o da curva, e o outro lado ou depois não vale mais', async ({ page }) => {
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  const s = { ...criarSituacao('falta', 41, 50), vento: 0 };
  const r = await page.evaluate(`(() => {
    const q = window.__jogo.palco, a = {}, ouviu = []; cancelAnimationFrame(q.raf); q.r.render = () => {};
    for (const n of ['finalizacao', 'forca', 'efeito', 'passe', 'drible', 'velocidade', 'mentalidade']) a[n] = 75;
    const antes = q.escuta.decidiu; q.escuta.decidiu = (res, parcial) => ouviu.push({ parcial, x: res.chegada?.x ?? null, d: res.desfecho });
    q.montar(${JSON.stringify(s)}, a); q.mudar('mira'); q.tempoJogo = 0;
    q.chutar({ alvoX: 0, alvoY: 1.9, forca: 0.45, efeito: 0, contato: 'perfeito', atrasoContato: 0, cavadinha: false, tempoJogo: 0 });
    let travou = -1;
    for (let n = 0; n < 600 && q.fase !== 'festa' && q.fase !== 'fim'; n++) { q.passo(1 / 60); if (n === 16) { q.puxarNoAr(1); q.puxarNoAr(-1); } if (travou < 0 && !q.podePuxar) { travou = q.bola.position.z; q.puxarNoAr(-1); } }
    q.escuta.decidiu = antes;
    return { ouviu, travou, final: q.res.desfecho, puxoes: q.res.comando.puxoes };
  })()`) as { ouviu: { parcial: boolean; d: string }[]; travou: number; final: string; puxoes: { u: number }[] };
  expect(r.ouviu.map((o) => o.parcial)).toEqual([true, false]);
  expect(r.ouviu[1]!.d).toBe(r.final); expect(r.puxoes).toHaveLength(1); expect(r.puxoes[0]!.u).toBe(1); expect(r.travou).toBeGreaterThan(1);
});

test('chute: a linha segue o dedo, sem mostrar para onde a bola vai', async ({ page, context }, info) => {
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  const cdp = await context.newCDPSession(page), dedo = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const b = await page.evaluate('window.__jogo.palco.bolaNaTela()') as { x: number; y: number };
  await dedo('touchStart', b.x, b.y); for (let i = 1; i <= 10; i++) await dedo('touchMove', b.x + i * 7, b.y - i * 24);
  await page.waitForFunction('window.__jogo.palco.traco.malha.visible && !window.__jogo.palco.previa.malha.visible && !window.__jogo.palco.miraFina.malha.visible');
  // A ponta da linha está debaixo do dedo.
  await expect.poll(async () => { const p = await page.evaluate('window.__jogo.palco.telaDe(...window.__jogo.palco.ptsPrevia.slice(0, 3))') as { x: number; y: number }; return Math.hypot(p.x - b.x - 70, p.y - b.y + 240); }).toBeLessThan(3);
  await page.screenshot({ path: `.shots/${info.project.name}-chute-traco.png`, scale: 'css' });
  await dedo('touchEnd'); await page.waitForFunction('!window.__jogo.palco.traco.malha.visible');
});

