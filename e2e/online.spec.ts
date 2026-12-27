import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { LEVE, arrastar, fase } from './apoio';

/** Dois celulares de verdade para o navegador; o recado passa por aqui em vez da internet. */
class Rua {
  private canais: { page: Page; id: number; nome: string; marca: unknown }[] = [];
  /** Celulares sem sinal. */ mudos = new Set<Page>();
  async ligar(page: Page): Promise<void> {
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

interface Online { online: { useOnline: { getState(): { vez: { bato: boolean; i: number } | null; vistas: number; mirado: unknown; feito: { chutes: boolean[]; jogo: number }; ele: { feito: { chutes: boolean[] } } | null; etapa: string } } } }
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
  await page.getByLabel('Seu apelido').fill(nome);
  await page.getByRole('button', { name: /^Entrar/ }).click();
}
/** Computador ocupado não pode perder a vez: o relógio de verdade é conferido no teste do desafio. */
const semPressa = async (p: Page) => { await p.waitForFunction(() => '__jogo' in window); await p.evaluate(() => Object.assign((window as never as { __jogo: { T: { duelo: object } } }).__jogo.T.duelo, { mirar: 120, defender: 120 })); };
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
  await a.getByRole('button', { name: /Convidar um amigo/ }).click();
  const zap = await a.getByRole('link', { name: 'Convidar pelo WhatsApp' }).getAttribute('href');
  const sala = /sala%3D([a-z0-9]{8})/.exec(zap!)![1]!;
  await a.screenshot({ path: `.shots/${n}-online-sala.png` });
  await entrar(b, `&sala=${sala}`, 'Caio');
  await expect(b.getByRole('heading', { name: 'Tudo certo para começar' })).toBeVisible();
  await expect(a.getByText('Caio')).toBeVisible();
  await semPressa(a); await semPressa(b);
  await b.getByLabel('Seu time').selectOption('ESP.RMA');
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
  const chamar = () => a.getByRole('listitem').filter({ hasText: 'Caio' }).getByRole('button', { name: 'Desafiar' }).click();
  await chamar();
  await expect(b.getByRole('heading', { name: 'Beto te desafiou nos pênaltis' })).toBeVisible();
  await b.waitForTimeout(600);
  await b.screenshot({ path: `.shots/${info.project.name}-online-desafio.png` });
  await b.getByRole('button', { name: 'Agora não' }).click();
  await expect(a.getByText('Caio não pode jogar agora.')).toBeVisible();
  await chamar();
  await b.getByRole('button', { name: 'Aceitar' }).click();
  await expect(a.getByRole('heading', { name: 'Tudo certo para começar' })).toBeVisible();
  const sala = await a.evaluate(() => new URLSearchParams(location.search).get('sala'));
  const { page: c, ctx: cc } = await celular(browser, rua, info);
  await entrar(c, `&sala=${sala}`, 'Dudu');
  await expect(c.getByRole('heading', { name: 'Essa sala já está cheia' })).toBeVisible();
  await cc.close();
  await a.getByRole('button', { name: 'Pronto', exact: true }).click();
  await b.getByRole('button', { name: 'Pronto', exact: true }).click();
  // Ninguém mexe: o tempo acaba, sai um chute fraco no meio e o jogo anda.
  await expect.poll(async () => (await estado(a)).vistas, { timeout: 60_000 }).toBe(1);
  await expect.poll(async () => (await estado(b)).vistas, { timeout: 60_000 }).toBe(1);
  await ca.close(); await cb.close();
});
