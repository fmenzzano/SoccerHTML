import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { LEVE, arrastar, fase } from './apoio';

/** Dois celulares de verdade para o navegador; o recado passa por aqui em vez da internet. */
class Rua {
  private canais: { page: Page; id: number; nome: string; marca: unknown }[] = [];
  /** Celulares sem sinal. */ mudos = new Set<Page>();
  /** Nomes já reservados e o segredo do dono. */ private nomes = new Map<string, string>();
  async ligar(page: Page): Promise<void> {
    await page.route('**/rest/v1/rpc/reservar_nome', async (r) => {
      const cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (r.request().method() === 'OPTIONS') { await r.fulfill({ status: 204, headers: cab }); return; }
      const { p_nome: nome, p_segredo: eu } = r.request().postDataJSON() as { p_nome: string; p_segredo: string }, k = nome.toLowerCase(), dono = this.nomes.get(k);
      if (!dono) this.nomes.set(k, eu);
      await r.fulfill({ status: 200, headers: cab, contentType: 'application/json', body: JSON.stringify(dono && dono !== eu ? 'ocupado' : 'ok') });
    });
    await page.exposeFunction('__daRua', async (id: number, nome: string, op: string, evento: string, dados: unknown) => {
      if (op === 'abrir') this.canais.push({ page, id, nome, marca: null });
      const eu = this.canais.find((c) => c.page === page && c.id === id);
      if (op === 'fechar') this.canais = this.canais.filter((c) => c !== eu);
      if (op === 'marcar' && eu) eu.marca = dados;
      if (this.mudos.has(page)) return;
      const todos = this.canais.filter((c) => c.nome === nome && !this.mudos.has(c.page)), lista = todos.map((c) => c.marca).filter(Boolean);
      for (const c of todos) {
        if (op === 'enviar') { if (c !== eu) await this.entregar(c, evento, dados); } else await this.entregar(c, 'presentes', lista);
      }
    });
    await page.addInitScript(() => {
      type Ouvinte = { receber(e: string, d: unknown): void; presentes?(l: unknown[]): void; estado(l: boolean): void };
      const w = window as never as { __ponte: unknown; __entrega: unknown; __daRua(id: number, nome: string, op: string, e: string, d: unknown): Promise<void> };
      const abertos = new Map<number, Ouvinte>();
      w.__entrega = (id: number, e: string, d: unknown) => { const o = abertos.get(id); if (e === 'presentes') o?.presentes?.(d as unknown[]); else o?.receber(e, d); };
      w.__ponte = (nome: string, o: Ouvinte) => {
        const id = performance.timeOrigin + abertos.size; abertos.set(id, o);
        void w.__daRua(id, nome, 'abrir', '', null).then(() => o.estado(true));
        return { enviar: (e: string, d: unknown) => void w.__daRua(id, nome, 'enviar', e, d), marcar: (d: unknown) => void w.__daRua(id, nome, 'marcar', '', d), fechar: () => { abertos.set(id, { receber: () => undefined, estado: () => undefined }); void w.__daRua(id, nome, 'fechar', '', null); } };
      };
    });
  }
  private async entregar(c: { page: Page; id: number }, e: string, d: unknown): Promise<void> {
    await c.page.evaluate(([id, ev, dados]) => (window as never as { __entrega(i: unknown, e: unknown, d: unknown): void }).__entrega(id, ev, dados), [c.id, e, d] as const).catch(() => undefined);
  }
}

interface Online { online: { useOnline: { getState(): { vez: { bato: boolean; i: number } | null; vistas: number; mirado: unknown; feito: { chutes: boolean[]; jogo: number }; ele: { feito: { chutes: boolean[] } } | null; etapa: string; min: number } } } }
const estado = (p: Page) => p.evaluate(() => { const s = (window as never as { __jogo: Online }).__jogo.online.useOnline.getState(); return { bato: s.vez?.bato, i: s.vez?.i, vistas: s.vistas, meus: s.feito.chutes, jogo: s.feito.jogo, dele: s.ele?.feito.chutes ?? [], etapa: s.etapa }; });
const pula = (p: Page) => p.evaluate(() => (window as never as { __jogo: { palco: { encerrar(): void } } }).__jogo.palco.encerrar());

async function celular(browser: Browser, rua: Rua, info: { project: { use: object } }): Promise<{ page: Page; ctx: BrowserContext }> {
  const ctx = await browser.newContext({ ...info.project.use }), page = await ctx.newPage();
  await rua.ligar(page);
  return { page, ctx };
}
async function entrar(page: Page, busca: string, nome: string): Promise<void> {
  await page.goto(`./?teste=1${LEVE}${busca}`);
  if (!busca) { await page.waitForFunction(() => (window as never as { __jogo?: { loja: { ler(): { sit: unknown } } } }).__jogo?.loja.ler().sit); await page.evaluate(() => (window as never as { __jogo: { loja: { irParaMenu(): void } } }).__jogo.loja.irParaMenu()); await page.getByRole('button', { name: 'Jogar online' }).click(); }
  await page.getByLabel('Seu nome de usuário').fill(nome);
  await page.getByRole('button', { name: /^Entrar/ }).click();
}
/** Computador ocupado não pode perder a vez: o relógio de verdade é conferido no teste do desafio. */
const semPressa = async (p: Page) => { await p.waitForFunction(() => '__jogo' in window); await p.evaluate(() => Object.assign((window as never as { __jogo: { T: { duelo: object } } }).__jogo.T.duelo, { mirar: 120, defender: 120 })); await p.evaluate(() => Object.assign((window as never as { __jogo: { T: { amistoso: object } } }).__jogo.T.amistoso, { jogar: 120, escolher: 120 })); };
const ficar = async (...ps: Page[]) => { for (const p of ps) { await expect(p.getByRole('heading', { name: 'Escolha seu time' })).toBeVisible(); await p.getByRole('button', { name: /^Ficar com/ }).click(); } };
/** A escolha abre sozinha quando os dois estão na sala. */
async function trocarTime(p: Page, pais: string, time: string, foto = ''): Promise<void> {
  await expect(p.getByRole('heading', { name: 'Escolha seu time' })).toBeVisible();
  await p.getByRole('button', { name: pais }).click();
  if (foto) await p.screenshot({ path: `.shots/${foto}.png` });
  await p.locator('.times .mercado button').filter({ hasText: time }).first().click();
}
/** Uma cobrança inteira: um arrasta, o outro escolhe o canto. */
async function cobrar(a: Page, b: Page, foto = ''): Promise<void> {
  const ea = await estado(a), [bate, pega] = ea.bato ? [a, b] : [b, a];
  // `a` chuta no canto vazio e `b` manda por cima: acaba em seis cobranças.
  const alvo = ea.bato ? { x: 0.7, y: 0.37 } : { x: 0.5, y: 0.08 }, canto = ea.bato ? 0 : 4;
  await Promise.all([fase(bate, 'mira'), fase(pega, 'mira')]);
  if (foto) { await bate.screenshot({ path: `.shots/${foto}-bate.png` }); await pega.screenshot({ path: `.shots/${foto}-defende.png` }); }
  await arrastar(bate, await bate.context().newCDPSession(bate), alvo);
  await expect(bate.getByText('escolher o canto')).toBeVisible();
  await pega.locator(`[data-canto="${canto}"]`).click();
  await Promise.all([fase(bate, 'festa', 'fim', 'replay'), fase(pega, 'festa', 'fim', 'replay')]);
  if (foto) await pega.screenshot({ path: `.shots/${foto}-depois.png` });
  await expect.poll(async () => (await estado(bate)).vistas).toBe(ea.i! + 1);
  await expect.poll(async () => (await estado(pega)).vistas).toBe(ea.i! + 1);
  const [x, y] = [await estado(bate), await estado(pega)];
  expect(x.meus).toEqual(y.dele);
  await Promise.all([pula(bate), pula(pega)]);
  await expect.poll(async () => { const e = await estado(a); return e.etapa === 'fim' || (e.i ?? 0) > ea.i!; }).toBe(true);
  await expect.poll(async () => { const e = await estado(b); return e.etapa === 'fim' || (e.i ?? 0) > ea.i!; }).toBe(true);
}

test('convite, disputa inteira, recarga no meio e revanche', async ({ browser }, info) => {
  test.setTimeout(300_000);
  const n = info.project.name, rua = new Rua(), { page: a, ctx: ca } = await celular(browser, rua, info), { page: b, ctx: cb } = await celular(browser, rua, info);
  await entrar(a, '', 'Beto');
  await a.screenshot({ path: `.shots/${n}-online-saguao.png` });
  await a.getByRole('button', { name: /^Pênaltis/ }).click();
  await a.getByRole('button', { name: /Convidar um amigo/ }).click();
  const zap = await a.getByRole('link', { name: 'Convidar pelo WhatsApp' }).getAttribute('href');
  const sala = /sala%3D([a-z0-9]{8})/.exec(zap!)![1]!;
  await a.screenshot({ path: `.shots/${n}-online-sala.png` });
  await entrar(b, `&sala=${sala}`, 'Caio');
  await expect(a.getByText('Contra Caio')).toBeVisible();
  await semPressa(a); await semPressa(b);
  await ficar(a);
  await trocarTime(b, 'Espanha', 'Real Madrid', `${n}-online-times`);
  await expect(b.getByRole('heading', { name: 'Tudo certo para começar' })).toBeVisible();
  await a.getByRole('button', { name: 'Pronto', exact: true }).click();
  await expect(b.locator('em.ok')).toHaveCount(1);
  await b.screenshot({ path: `.shots/${n}-online-pronto.png` });
  await b.getByRole('button', { name: 'Pronto', exact: true }).click();
  await expect.poll(async () => (await estado(a)).i).toBe(0);
  await expect.poll(async () => (await estado(b)).i).toBe(0);
  expect((await estado(a)).bato).toBe(!(await estado(b)).bato);

  for (let i = 0; i < 10 && (await estado(a)).etapa !== 'fim'; i++) {
    await cobrar(a, b, i < 2 ? `${n}-online-${i}` : '');
    if (i === 2) {
      // Recarregou a página no meio: volta para a mesma cobrança, com o placar certo.
      const antes = await estado(b);
      await b.reload(); await semPressa(b);
      await expect.poll(async () => (await estado(b)).i, { timeout: 30_000 }).toBe(antes.i);
      const agora = await estado(b);
      expect(agora.meus).toEqual(antes.meus); expect(agora.dele).toEqual(antes.dele);
    }
  }
  await expect(a.getByRole('heading', { name: 'Você venceu!' })).toBeVisible();
  await expect(b.getByRole('heading', { name: 'Beto venceu' })).toBeVisible();
  await expect(a.getByText('Entre vocês dois')).toBeVisible();
  // Na vitória o placar é amarelo; o overall não pode sumir no fundo dele.
  expect(await a.locator('.time-over strong').first().evaluate((e) => { const c = getComputedStyle(e); return c.color === c.backgroundColor; })).toBe(false);
  await a.screenshot({ path: `.shots/${n}-online-fim.png` });

  const quem = (await estado(a)).bato;
  await a.getByRole('button', { name: 'Revanche' }).click();
  await expect(b.getByText('Beto quer revanche!')).toBeVisible();
  await b.getByRole('button', { name: 'Revanche' }).click();
  await expect.poll(async () => (await estado(a)).jogo).toBe(2);
  await expect.poll(async () => (await estado(b)).jogo).toBe(2);
  expect(quem).toBeUndefined();

  // Um deles fica sem sinal, volta, e depois sai de vez.
  rua.mudos.add(b);
  await expect(a.getByRole('heading', { name: 'Caio caiu' })).toBeVisible({ timeout: 20_000 });
  await a.screenshot({ path: `.shots/${n}-online-caiu.png` });
  rua.mudos.delete(b);
  await expect(a.getByRole('heading', { name: 'Caio caiu' })).toBeHidden();
  await b.evaluate(() => (window as never as { __jogo: { online: { sairDaSala(): void } } }).__jogo.online.sairDaSala());
  await expect(a.getByRole('heading', { name: 'Caio saiu' })).toBeVisible();
  await a.getByRole('button', { name: 'Voltar' }).click();
  await expect(a.getByRole('heading', { name: 'Quem está online' })).toBeVisible();
  await ca.close(); await cb.close();
});

test('desafio pela lista: recusar, aceitar, sala cheia e tempo esgotado', async ({ browser }, info) => {
  test.setTimeout(200_000);
  const rua = new Rua(), { page: a, ctx: ca } = await celular(browser, rua, info), { page: b, ctx: cb } = await celular(browser, rua, info);
  await entrar(a, '', 'Beto'); await entrar(b, '', 'Caio');
  await a.getByRole('button', { name: /^Pênaltis/ }).click();
  const chamar = () => a.getByRole('listitem').filter({ hasText: 'Caio' }).getByRole('button', { name: 'Desafiar' }).click();
  await chamar();
  await expect(b.getByRole('heading', { name: 'Beto te desafiou nos pênaltis' })).toBeVisible();
  await b.waitForTimeout(600);
  await b.screenshot({ path: `.shots/${info.project.name}-online-desafio.png` });
  await b.getByRole('button', { name: 'Agora não' }).click();
  await expect(a.getByText('Caio não pode jogar agora.')).toBeVisible();
  await chamar();
  await b.getByRole('button', { name: 'Aceitar' }).click();
  await ficar(a, b);
  await expect(a.getByRole('heading', { name: 'Tudo certo para começar' })).toBeVisible();
  const sala = await a.evaluate(() => new URLSearchParams(location.search).get('sala'));
  const { page: c, ctx: cc } = await celular(browser, rua, info);
  // Nome repetido não entra.
  await entrar(c, `&sala=${sala}`, 'beto');
  await expect(c.getByText('Esse nome já tem dono. Tente outro.')).toBeVisible();
  await c.screenshot({ path: `.shots/${info.project.name}-online-nome.png` });
  await c.getByLabel('Seu nome de usuário').fill('Dudu'); await c.getByRole('button', { name: /^Entrar/ }).click();
  await expect(c.getByRole('heading', { name: 'Essa sala já está cheia' })).toBeVisible();
  await cc.close();
  await a.getByRole('button', { name: 'Pronto', exact: true }).click();
  await b.getByRole('button', { name: 'Pronto', exact: true }).click();
  // Ninguém mexe: o tempo acaba, sai um chute fraco no meio e o jogo anda.
  await expect.poll(async () => (await estado(a)).vistas, { timeout: 60_000 }).toBe(1);
  await expect.poll(async () => (await estado(b)).vistas, { timeout: 60_000 }).toBe(1);
  await ca.close(); await cb.close();
});

interface Jogo { loja: { ler(): { tela: string; modo: string; fase: string; sit: { tipo: string } | null } }; online: { useOnline: { setState(x: object): void } } }
const cena3d = (p: Page) => p.evaluate(() => { const l = (window as never as { __jogo: Jogo }).__jogo.loja.ler(); return { aberta: l.tela === 'jogo' && l.modo === 'amistoso', fase: l.fase, tipo: l.sit?.tipo ?? '' }; });
/** Acaba com o tempo do lance, só se ele ainda estiver aberto: fora dele, esgotaria a escolha da tática. */
const esgotar = (p: Page) => p.evaluate(() => { const j = (window as never as { __jogo: Jogo }).__jogo, l = j.loja.ler(); if (l.tela === 'jogo' && l.modo === 'amistoso' && l.fase === 'mira') j.online.useOnline.setState({ prazo: 0 }); });
const placar = (p: Page) => p.locator('.placar-tv strong').allTextContents();

/** Joga até a partida sair do campo. `chuta`: chutes de verdade; o resto deixa o tempo acabar. */
async function jogarTempo(a: Page, b: Page, chuta: { n: number }, foto = ''): Promise<void> {
  const fotos = new Set<string>(), tirar = async (p: Page, nome: string) => { if (foto && !fotos.has(nome)) { fotos.add(nome); await p.screenshot({ path: `.shots/${foto}-${nome}.png` }); } };
  for (let k = 0; k < 2500; k++) {
    const [ea, eb] = [await estado(a), await estado(b)];
    if (ea.etapa !== 'campo' && eb.etapa !== 'campo') return;
    for (const [p, outro] of [[a, b], [b, a]] as const) {
      const c = await cena3d(p);
      if (!c.aberta || c.fase !== 'mira') continue;
      await tirar(p, 'lance');
      if (await outro.locator('.vez-dele').isVisible()) await tirar(outro, 'espera');
      if (c.tipo === 'rolando' && p === a && chuta.n > 0) {
        chuta.n--;
        await arrastar(p, await p.context().newCDPSession(p), { x: 0.7, y: 0.37 });
        await expect.poll(async () => (await cena3d(p)).aberta, { timeout: 40_000 }).toBe(false);
      } else {
        await esgotar(p);
        await expect.poll(async () => (await cena3d(p)).aberta).toBe(false);
      }
    }
    if (await b.locator('.gol-tv').isVisible()) await tirar(b, 'gol');
    await a.waitForTimeout(150);
  }
  throw new Error('a partida não andou');
}

test('amistoso: times parelhos, táticas, recarga, intervalo e empate nos pênaltis', async ({ browser }, info) => {
  test.setTimeout(700_000);
  const n = info.project.name, rua = new Rua(), { page: a, ctx: ca } = await celular(browser, rua, info), { page: b, ctx: cb } = await celular(browser, rua, info);
  await entrar(a, '', 'Beto');
  await a.getByRole('button', { name: /Convidar um amigo/ }).click();
  const sala = await a.evaluate(() => new URLSearchParams(location.search).get('sala'));
  await b.goto(`./?teste=1${LEVE}&sala=${sala}`);
  await expect(b.getByText('Você foi convidado para um amistoso')).toBeVisible();
  await b.getByLabel('Seu nome de usuário').fill('Caio'); await b.getByRole('button', { name: /^Entrar/ }).click();
  await expect(a.getByText('Contra Caio')).toBeVisible();
  await semPressa(a); await semPressa(b);
  await trocarTime(b, 'Espanha', 'Real Madrid');
  await b.getByRole('button', { name: 'Pronto', exact: true }).click();
  // O outro só vê times de força parecida.
  await expect(a.getByText(/Caio vai de Real Madrid/)).toBeVisible();
  await a.waitForTimeout(700); await a.screenshot({ path: `.shots/${n}-amistoso-times.png` });
  await a.locator('.times .mercado button').first().click();
  await a.waitForTimeout(700); await a.screenshot({ path: `.shots/${n}-amistoso-sala.png` });
  await a.getByRole('button', { name: 'Pronto', exact: true }).click();

  await expect(a.getByRole('heading', { name: 'Como seu time joga?' })).toBeVisible();
  await expect(b.getByRole('heading', { name: 'Como seu time joga?' })).toBeVisible();
  await a.waitForTimeout(700); await a.screenshot({ path: `.shots/${n}-amistoso-tatica.png` });
  await a.getByRole('button', { name: /^Ataque/ }).click();
  await expect(b.getByText('Beto já escolheu.')).toBeVisible();
  await expect(b.getByText('Beto: Ataque')).toHaveCount(0);
  await b.getByRole('button', { name: /^Meio/ }).click();
  const chuta = { n: 2 };
  await jogarTempo(a, b, chuta, `${n}-amistoso`);
  await expect(a.getByRole('heading', { name: 'Intervalo' })).toBeVisible();
  await expect(b.getByRole('heading', { name: 'Intervalo' })).toBeVisible();
  await a.waitForTimeout(700); await a.screenshot({ path: `.shots/${n}-amistoso-intervalo.png` });
  await a.getByRole('button', { name: /^Defesa/ }).click();
  await b.getByRole('button', { name: /^Ataque/ }).click();
  await expect.poll(async () => (await estado(b)).etapa).toBe('campo');
  const antes = await placar(b);
  await b.reload(); await semPressa(b);
  await expect.poll(async () => (await estado(b)).etapa, { timeout: 30_000 }).toBe('campo');
  expect(await placar(b)).toEqual(antes);
  await jogarTempo(a, b, chuta);
  const fim = [(await estado(a)).etapa, (await estado(b)).etapa];
  expect(fim[0]).toBe(fim[1]);
  for (let i = 0; i < 12 && (await estado(a)).etapa !== 'fim'; i++) await cobrar(a, b);
  await expect(a.getByRole('heading', { name: 'Você venceu!' })).toBeVisible();
  await expect(b.getByRole('heading', { name: 'Beto venceu' })).toBeVisible();
  await a.waitForTimeout(700); await a.screenshot({ path: `.shots/${n}-amistoso-fim.png` });

  // Revanche em que ninguém marca: 0 x 0 vai para os pênaltis.
  await a.getByRole('button', { name: 'Revanche' }).click(); await b.getByRole('button', { name: 'Revanche' }).click();
  await expect(b.getByRole('heading', { name: 'Como seu time joga?' })).toBeVisible();
  for (const tempo of [1, 2]) {
    for (const p of [a, b]) await p.getByRole('button', { name: /^Defesa/ }).click();
    await expect.poll(async () => (await estado(b)).etapa).toBe('campo');
    await jogarTempo(a, b, { n: 0 });
    if (tempo === 1) for (const p of [a, b]) await expect(p.getByRole('heading', { name: 'Intervalo' })).toBeVisible();
  }
  await expect.poll(async () => (await estado(a)).etapa).toBe('cobranca');
  for (let i = 0; i < 12 && (await estado(a)).etapa !== 'fim'; i++) await cobrar(a, b);
  await expect(a.getByText('nos pênaltis').first()).toBeVisible();
  await expect(a.locator('.jogos-online li')).toHaveCount(2);
  await a.waitForTimeout(700); await a.screenshot({ path: `.shots/${n}-amistoso-penaltis.png` });
  await ca.close(); await cb.close();
});

test('amistoso contra a máquina: sem nome e sem internet, do time ao fim', async ({ page }, info) => {
  test.setTimeout(700_000);
  const n = info.project.name;
  await page.route('**/*supabase.co/**', (r) => r.abort());
  await page.goto(`./?teste=1${LEVE}`);
  await page.waitForFunction(() => (window as never as { __jogo?: { loja: { ler(): { sit: unknown } } } }).__jogo?.loja.ler().sit);
  await page.evaluate(() => (window as never as { __jogo: { loja: { irParaMenu(): void } } }).__jogo.loja.irParaMenu());
  await page.getByRole('button', { name: 'Jogar online' }).click();
  await page.waitForTimeout(700); await page.screenshot({ path: `.shots/${n}-maquina-nome.png` });
  await page.getByRole('button', { name: 'Jogar contra a máquina' }).click();
  await semPressa(page);
  await trocarTime(page, 'Espanha', 'Barcelona');
  await expect(page.getByRole('heading', { name: 'Você contra a máquina' })).toBeVisible();
  await page.getByRole('button', { name: 'Difícil' }).click();
  await page.waitForTimeout(900); await page.screenshot({ path: `.shots/${n}-maquina-sala.png` });
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  const lances = () => page.evaluate(() => { const s = (window as never as { __jogo: Online }).__jogo.online.useOnline.getState() as never as { feito: { lances: number[] }; ele: { feito: { lances: number[] } } }; return [s.feito.lances.length, s.ele.feito.lances.length]; });
  for (const titulo of ['Como seu time joga?', 'Intervalo']) {
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: /^Defesa/ }).click();
    await expect.poll(async () => (await estado(page)).etapa).toBe('campo');
    for (let k = 0; k < 2000 && (await estado(page)).etapa === 'campo'; k++) {
      const c = await cena3d(page);
      if (c.aberta && c.fase === 'mira') { await esgotar(page); await expect.poll(async () => (await cena3d(page)).aberta).toBe(false); }
      if (await page.locator('.gol-tv').isVisible()) await page.screenshot({ path: `.shots/${n}-maquina-gol.png` });
      await page.waitForTimeout(120);
    }
    expect((await estado(page)).etapa, `parou em ${JSON.stringify({ ...(await estado(page)), ...(await cena3d(page)) })}`).not.toBe('campo');
    const [eu, ela] = await lances();
    expect(eu).toBe(ela);
  }
  // Se a máquina não marcou, a decisão é nos pênaltis: uma cobrança de cada lado basta para ver que ela joga.
  if ((await estado(page)).etapa === 'cobranca') {
    for (let i = 0; i < 2; i++) {
      await fase(page, 'mira');
      const e = await estado(page);
      if (e.bato) await arrastar(page, await page.context().newCDPSession(page), { x: 0.7, y: 0.37 }); else await page.locator('[data-canto="0"]').click();
      await expect.poll(async () => (await estado(page)).vistas, { timeout: 30_000 }).toBe(e.i! + 1);
      await pula(page);
    }
  } else {
    await expect(page.getByRole('heading', { name: 'Máquina venceu' })).toBeVisible();
    await page.waitForTimeout(700); await page.screenshot({ path: `.shots/${n}-maquina-fim.png` });
    await page.getByRole('button', { name: 'Trocar de time' }).click();
    await expect(page.getByRole('heading', { name: 'Escolha seu time' })).toBeVisible();
    await page.getByRole('button', { name: /^Ficar com/ }).click();
    await page.getByRole('button', { name: 'Jogar', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Como seu time joga?' })).toBeVisible({ timeout: 20_000 });
  }
});
