import { expect, test, type Page } from '@playwright/test';
import { LEVE, arrastar, fase } from './apoio';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { APP } from '../src/config/app';
import { ORDEM_PELES } from '../src/data/aparencia';
import { abrirTorneio } from '../src/core/selecao';
import * as K from '../src/core/carreira';
import { aplicarLance, avancar } from '../src/core/partida';

/* eslint-disable @typescript-eslint/no-explicit-any */
const J = (p: Page, f: string) => p.evaluate(`(() => { const { palco, loja, carreira } = window.__jogo; const s = loja.useLoja.getState(); const c = s.salvo.carreira; return ${f}; })()`) as Promise<any>;
const vigiar = (page: Page) => { const e: string[] = []; page.on('pageerror', (x) => e.push(x.message)); page.on('console', (m) => { if (m.type() === 'error') e.push(m.text()); }); return e; };
/** Vai a uma tela que mora em "Mais". */
const ir = async (page: Page, nome: string) => { await page.locator('nav').getByRole('button', { name: 'Mais' }).click(); await page.locator('.mais-tela').getByRole('button', { name: new RegExp(`^${nome}`) }).click(); };
const nova = () => K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 8, acertos: 2 });
const criar = async (page: Page) => {
  await page.goto(`./?teste=1${LEVE}`);
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.carreira.abrirCriacao()');
  await page.getByRole('button', { name: 'Já sei jogar' }).click();
  await expect(page.getByRole('button', { name: 'Fazer o teste no clube' })).toBeDisabled();
  await page.getByLabel('Nome na camisa').fill('Tião');
};

test('cria o jogador, escolhe clube e joga uma partida inteira', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const erros = vigiar(page), cdp = await context.newCDPSession(page), vp = page.viewportSize()!;
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await expect(page.locator('.linha-clube')).toHaveCount(3);
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.getByRole('button', { name: 'Próximo jogo' }).click();
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();

  for (let lances = 0; ; lances++) {
    // Adianta o relógio sem esperar a narração.
    await page.evaluate(`(() => { const { loja, carreira } = window.__jogo; for (;;) { const p = loja.useLoja.getState().salvo.carreira.partida; if (p.fim || p.aberta !== null) return; carreira.minuto(); } })()`);
    if (await J(page, 'c.partida.fim')) { expect(lances).toBeGreaterThan(2); break; }
    await page.waitForFunction(`window.__jogo.loja.useLoja.getState().tela === 'jogo'`);
    await fase(page, 'mira');
    const tipo = await J(page, 's.sit.tipo');
    if (tipo === 'drible') await page.evaluate(`window.__jogo.palco.fintar(1)`);
    else {
      const q = await J(page, tipo === 'passe' || tipo === 'lancamento' ? 'palco.telaDe(s.sit.companheiros[0].x, 0, s.sit.companheiros[0].z)' : 'palco.telaDe(2.4, 0.8, 0)');
      await arrastar(page, cdp, { x: q.x / vp.width, y: q.y / vp.height }, 200);
    }
    expect(await J(page, 'c.partida.aberta')).toBeNull();
    if (lances === 1) {
      // Fecha no meio da animação: o lance já conta e não volta.
      const antes = await J(page, 'JSON.stringify(c.partida.eu)');
      await page.waitForTimeout(150);
      await page.reload();
      await page.getByRole('button', { name: /Continuar com Tião/ }).click();
      expect(await J(page, 'JSON.stringify(c.partida.eu)')).toBe(antes);
      continue;
    }
    await expect.poll(async () => { await page.evaluate(`(() => { const { palco, loja } = window.__jogo; const s = loja.useLoja.getState(); if (['festa', 'replay'].includes(palco.faseAtual)) palco.encerrar(); else if (palco.faseAtual === 'mira' && s.sit.tipo === 'rebote') palco.desarme(); else if (palco.faseAtual === 'fim' && s.tela === 'jogo') loja.proximo(); })()`); return J(page, 's.tela'); }, { timeout: 40_000 }).toBe('partida');
  }
  await page.getByRole('button', { name: 'Ver resultado' }).click();
  await page.screenshot({ path: `.shots/${info.project.name}-8-posjogo.png`, scale: 'css' });
  // Resultado, barras e, se houver, a conquista de posição.
  while (await J(page, 's.tela') === 'posjogo') await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Próximo jogo' }).click();
  await expect(page.getByText('rodada 2 de 19')).toBeVisible();
  expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, pontos: 3 } }); })()`);
  const pontos = 3;
  await page.locator('nav').getByRole('button', { name: 'Evoluir' }).click();
  await page.getByRole('button', { name: /Subir Curva/ }).click();
  expect(await J(page, 'c.pontos')).toBe(pontos - 1);
  await expect(page.locator('nav button')).toHaveCount(5);
  for (const a of ['Carreira', 'Mais', 'Tabela', 'Troféus', 'Lances', 'Sua semana', 'Loja', 'Minha vida', 'Início']) {
    if (['Carreira', 'Mais', 'Tabela', 'Início'].includes(a)) await page.locator('nav').getByRole('button', { name: a }).click(); else await ir(page, a);
    // Nada pode vazar para os lados.
    expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  }
  expect(erros).toEqual([]);
});

test('tutorial ensina, deixa pular, e as situações abrem todas', async ({ page, context }) => {
  test.setTimeout(150_000);
  const erros = vigiar(page), cdp = await context.newCDPSession(page), vp = page.viewportSize()!;
  await page.goto(`./?teste=1${LEVE}`);
  await fase(page, 'mira');
  await page.evaluate('window.__jogo.carreira.abrirCriacao()');
  await page.getByRole('button', { name: 'Aprender em 2 minutos' }).click();
  await fase(page, 'mira');
  await expect(page.locator('.guia')).toBeVisible();
  const q = await J(page, 'palco.telaDe(-2.7, 0.9, 0)');
  await arrastar(page, cdp, { x: q.x / vp.width, y: q.y / vp.height }, 170);
  await fase(page, 'festa', 'replay', 'fim');
  await page.evaluate('window.__jogo.palco.encerrar()');
  await page.getByRole('button', { name: /Próximo: Bola rolando|Tentar de novo/ }).click();
  await page.getByRole('button', { name: 'Pular' }).click();
  await expect(page.getByLabel('Nome na camisa')).toBeVisible();

  await page.evaluate('window.__jogo.loja.irParaMenu()');
  await page.getByRole('button', { name: 'Treino livre e desafio' }).click();
  await page.getByRole('button', { name: 'Situações de jogo' }).click();
  // A disputa abre no campinho e tem teste próprio.
  const lances = page.locator('.pratica').filter({ hasNotText: 'Disputa de pênaltis' }), n = await lances.count();
  expect(n).toBeGreaterThan(10);
  for (let i = 0; i < n; i++) {
    await lances.nth(i).click();
    await fase(page, 'mira');
    await page.getByRole('button', { name: 'Voltar às situações' }).click();
  }
  // Capitão: tocar no companheiro faz ele arrancar.
  await page.getByRole('button', { name: /Capitão: mandar correr/ }).click();
  await fase(page, 'mira');
  const m = await J(page, 'palco.telaDe(s.sit.companheiros[0].x, 0.9, s.sit.companheiros[0].z)');
  await page.touchscreen.tap(m.x, m.y);
  expect(await J(page, 'palco.corredor')).toBeGreaterThanOrEqual(0);
  expect(erros).toEqual([]);
});

test('semana, moradia e troféus', async ({ page }) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, energia: 60, dinheiro: 20000, marcas: { ...c.marcas, jogos: 5 } } }); })()`);
  await ir(page, 'Sua semana');
  const moral = await J(page, 'c.moral'), elenco = await J(page, 'c.elenco');
  await page.getByRole('button', { name: /Conversar com o técnico/ }).click();
  await page.getByRole('button', { name: 'Agora não' }).click();
  expect(await J(page, 'c.semana.feitas.length')).toBe(0);
  const responde = async (certa: boolean) => {
    const t = await page.evaluate(`window.__jogo.carreira.useCarreira.getState().atividade.questao.pergunta.opcoes`) as string[];
    await page.getByRole('button', { name: t[certa ? 0 : 1]!, exact: true }).click();
    await expect(page.locator('.opcoes-quiz .certa')).toHaveText(t[0]!);
    await semVazar();
    await page.getByRole('button', { name: 'Continuar' }).click();
  };
  await page.getByRole('button', { name: /Conversar com o técnico/ }).click();
  await responde(true);
  await page.getByRole('button', { name: /Churrasco/ }).click();
  await responde(false);
  expect(await J(page, 'c.moral')).toBeGreaterThan(moral); expect(await J(page, 'c.elenco')).toBeLessThan(elenco);
  expect(await J(page, 'c.semana.feitas.join()')).toBe('tecnico,churrasco');
  await expect(page.getByRole('button', { name: /Evento com a torcida/ })).toBeDisabled();
  await page.getByRole('button', { name: /Isotônico/ }).click();
  expect(await J(page, 'c.energia')).toBe(64);
  await semVazar();
  await ir(page, 'Loja');
  await page.getByRole('button', { name: 'Moradia' }).click();
  await semVazar();
  await page.getByRole('button', { name: 'R$ 12.000' }).click();
  // Pergunta antes de cobrar: desistir não gasta nada, e a conta do que sobra aparece.
  const caixa = page.getByRole('dialog', { name: /Comprar/ });
  await expect(caixa).toContainText('R$ 7.500'); await expect(caixa).toContainText('a cada jogo');
  await caixa.getByRole('button', { name: 'Agora não' }).click();
  expect(await J(page, 'c.casa')).toBe(0); expect(await J(page, 'c.dinheiro')).toBe(19500);
  await page.getByRole('button', { name: 'R$ 12.000' }).click();
  await page.getByRole('button', { name: 'Comprar por R$ 12.000' }).click();
  await expect(page.getByRole('dialog')).toContainText('Compra feita!');
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();
  expect(await J(page, 'c.dinheiro')).toBe(7500);
  expect(await J(page, 'c.casa')).toBe(1);
  await ir(page, 'Minha vida');
  await ir(page, 'Troféus');
  await page.getByRole('button', { name: 'Vida e dinheiro' }).click();
  // R$ 20 mil na conta e a casa comprada.
  expect(await J(page, 'c.conquistas.join()')).toBe('caixa10000,morar1');
  await expect(page.locator('.conquistas .ganha b')).toHaveText(['Chave na mão', 'Primeiro pé-de-meia']);
  await semVazar();
  expect(erros).toEqual([]);
});

test('treino com três tentativas, quiz da torcida, overall explicado e extrato do jogo', async ({ page, context }) => {
  test.setTimeout(120_000);
  const erros = vigiar(page), cdp = await context.newCDPSession(page), vp = page.viewportSize()!, semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.getByRole('button', { name: /^Overall/ }).click();
  // Vindo da carta, a explicação começa fechada; o botão abre e fecha.
  const explica = page.getByText('média dos seus sete atributos'), entenda = page.getByRole('button', { name: 'Entenda como funciona' });
  await expect(entenda).toBeVisible(); await expect(explica).toHaveCount(0);
  await entenda.click(); await expect(explica).toBeVisible(); await semVazar(); await entenda.click(); await expect(explica).toHaveCount(0);
  await expect(page.locator('.treinos li')).toHaveCount(7); await semVazar();
  const antes = await J(page, 'c.progresso.mentalidade + 100 * c.ficha.mentalidade');
  await page.getByRole('button', { name: 'Treinar Frieza' }).click();
  for (let i = 0; i < 3; i++) {
    await fase(page, 'mira');
    const q = await J(page, 'palco.telaDe(2.4, 0.8, 0)');
    await arrastar(page, cdp, { x: q.x / vp.width, y: q.y / vp.height }, 200);
    await expect.poll(async () => { await page.evaluate(`(() => { const { palco } = window.__jogo; if (['festa', 'replay'].includes(palco.faseAtual)) palco.encerrar(); })()`); return J(page, 'palco.faseAtual'); }, { timeout: 30_000 }).toBe('fim');
    await page.getByRole('button', { name: i < 2 ? 'Próxima tentativa' : 'Ver o que rendeu' }).click();
  }
  const certos = await page.locator('.marcas-treino .gol').count();
  // O fim do treino mostra também o efeito no overall.
  await expect(page.locator('.ovr-treino .gomos i')).toHaveCount(7); await expect(page.locator('nav [aria-current]')).toContainText('Evoluir');
  await expect(page.locator('.ovr-treino .ovr-num b')).toHaveText(String(await page.evaluate('Math.round(Object.values(window.__jogo.loja.useLoja.getState().salvo.carreira.ficha).reduce((s, v) => s + v, 0) / 7)')));
  await expect(page.locator('.marcas-treino li')).toHaveCount(3);
  expect(await J(page, 'c.progresso.mentalidade + 100 * c.ficha.mentalidade') - antes).toBe([0, 25, 55, 100][certos]);
  await semVazar(); await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('button', { name: 'Treinar Frieza' })).toBeDisabled(); await expect(page.getByRole('button', { name: 'Treinar Passe' })).toContainText('R$');
  await page.evaluate(`window.__jogo.carreira.irAba('semana')`);
  const torcida = await J(page, 'c.torcida');
  await page.getByRole('button', { name: /Evento com a torcida/ }).click();
  for (let i = 0; i < 3; i++) {
    const t = await page.evaluate(`(() => { const a = window.__jogo.carreira.useCarreira.getState().atividade; return a.quiz[a.vez].pergunta.opcoes[0]; })()`) as string;
    await page.getByRole('button', { name: t, exact: true }).click(); await semVazar();
    await page.getByRole('button', { name: i < 2 ? 'Próxima pergunta' : 'Continuar' }).click();
  }
  await expect(page.getByText('3 de 3 respostas certas')).toBeVisible(); expect(await J(page, 'c.torcida')).toBeGreaterThan(torcida);
  await page.evaluate(`window.__jogo.carreira.irAba('proximo')`);
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await page.locator('.abertura').click({ timeout: 2000 }).catch(() => undefined);
  await expect(page.getByText(/Um lance a cada 20 min/)).toBeVisible();
  for (const q of ['Recuado', 'Avançado', 'Meio']) { const b = page.getByRole('button', { name: new RegExp(`^${q}`) }); await b.click(); await expect(b).toHaveAttribute('aria-pressed', 'true'); }
  await page.getByRole('button', { name: /Dar tudo/ }).click(); await expect(page.getByText(/Um lance a cada 15 min/)).toBeVisible();
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, partida: { ...c.partida, aberta: null, min: 89, prox: 99, contra: false, nos: 3, eles: 0, eu: { ...c.partida.eu, gols: 2, assist: 1 } } } }); })()`);
  await page.getByRole('button', { name: 'Ver resultado' }).click({ timeout: 20_000 });
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('heading', { name: 'Seu dinheiro' })).toBeVisible(); await expect(page.locator('.extrato-jogo li').nth(1)).toContainText('Gols2 x R$');
  await expect(page.getByText('Melhorou em campo')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click(); await expect(page.getByRole('heading', { name: 'Depois do apito' })).toBeVisible();
  expect(erros).toEqual([]);
});

test('gol que vale conquista avisa durante o jogo', async ({ page, context }) => {
  test.setTimeout(150_000);
  const erros = vigiar(page), cdp = await context.newCDPSession(page), vp = page.viewportSize()!;
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.evaluate(`window.__jogo.carreira.irAba('proximo')`);
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  // Pênaltis até sair o terceiro gol: errar um não pode avisar nada.
  for (let i = 0; i < 8; i++) {
    await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, partida: { ...c.partida, min: 30, nos: 2, contra: false, eu: { ...c.partida.eu, gols: 2 }, aberta: 0, chances: [{ min: 30, tipo: 'penalti', seed: ${i + 5}, alivio: false }] } } }); })()`);
    await expect.poll(() => J(page, 's.tela'), { timeout: 15_000 }).toBe('jogo');
    await fase(page, 'mira');
    const q = await J(page, 'palco.telaDe(2.4, 0.8, 0)');
    await arrastar(page, cdp, { x: q.x / vp.width, y: q.y / vp.height }, 200);
    await expect.poll(async () => { await page.evaluate(`(() => { const { palco } = window.__jogo; if (['festa', 'replay'].includes(palco.faseAtual)) palco.encerrar(); })()`); return J(page, 'palco.faseAtual'); }, { timeout: 30_000 }).toBe('fim');
    const gols = await J(page, 'c.partida.eu.gols') as number, avisadas = await page.evaluate(`window.__jogo.carreira.useCarreira.getState().avisadas`) as string[];
    expect(avisadas.includes('triplo1')).toBe(gols === 3);
    if (gols === 3) { await expect(page.locator('.feito-agora')).toBeVisible(); break; }
    // Tocar adianta; sem tocar, volta sozinho.
    await page.getByRole('button', { name: 'Voltar ao jogo' }).click({ timeout: 1200 }).catch(() => undefined); await expect.poll(() => J(page, 's.tela')).toBe('partida');
    expect(i).toBeLessThan(7);
  }
  expect(erros).toEqual([]);
});

test('jornada: passos, pedido a um clube e recusa de proposta', async ({ page }) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.getByRole('button', { name: /Próximo passo/ }).click();
  await expect(page.locator('.da-vez')).toContainText('Vestir a camisa 10');
  await semVazar();
  await page.getByRole('button', { name: 'Clubes', exact: true }).click();
  await page.locator('.mercado .titular > button, .mercado .reserva > button').first().click();
  await page.getByRole('button', { name: 'Pedir para jogar aqui' }).click();
  expect(await J(page, 'typeof c.candidatura')).toBe('string');
  await expect(page.locator('.recado-pedido')).toBeVisible();
  await semVazar();
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, propostas: [{ clube: 'REM', salario: 900, validade: 9 }] } }); })()`);
  const torcida = await J(page, 'c.torcida');
  await page.getByRole('button', { name: 'Recusar' }).click();
  await expect(page.getByText('Você ficou!')).toBeVisible();
  expect(await J(page, 'c.torcida')).toBeGreaterThan(torcida);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.locator('nav').getByRole('button', { name: 'Carreira' }).click();
  await expect(page.getByText('Tião fica!')).toBeVisible();
  expect(erros).toEqual([]);
});

test('disputa de exemplo: cada cobrança é vista antes de contar, a terceira é sua e dá para repetir', async ({ page }, info) => {
  test.setTimeout(150_000);
  const erros = vigiar(page), feitas = `(() => { const d = window.__jogo.pratica.usePratica.getState().disputa.disputa; return d.nos.length + d.eles.length; })()`, bolas = page.locator('.penaltis .foi, .penaltis .perdeu');
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`window.__jogo.loja.salvar({ tutorial: true, jaJogou: true }); window.__jogo.pratica.abrirSituacoes('menu')`);
  const abrir = page.getByRole('button', { name: /Disputa de pênaltis/ }); await abrir.click();
  await expect(page.getByText(/Você bate daqui a [45] cobranças/)).toBeVisible();
  // Já está decidida, mas o placar espera a bola chegar.
  await page.waitForFunction(`${feitas} === 1`); expect(await bolas.count()).toBe(0);
  await expect(bolas).toHaveCount(1, { timeout: 15_000 }); await expect(page.locator('.diz-penal')).toBeVisible();
  await page.screenshot({ path: `.shots/${info.project.name}-disputa.png`, scale: 'css' });
  await page.getByRole('button', { name: '2x' }).click();
  await expect(page.getByText('É com você!')).toBeVisible({ timeout: 60_000 });
  await page.waitForFunction(`window.__jogo.loja.useLoja.getState().tela === 'jogo'`); await fase(page, 'mira');
  await page.evaluate(`(() => { const q = window.__jogo.palco; q.chutar({ alvoX: 3, alvoY: 1.7, forca: 0.7, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: q.tempoJogo }); })()`);
  await fase(page, 'festa', 'fim'); await page.evaluate('window.__jogo.palco.encerrar()');
  await page.getByRole('button', { name: 'Voltar à disputa' }).click();
  await expect(page.getByText(/Você já bateu/)).toBeVisible();
  await page.getByRole('button', { name: 'De novo' }).click({ timeout: 90_000 });
  await expect(page.getByText(/Você bate daqui a/)).toBeVisible(); expect(await bolas.count()).toBe(0);
  await page.getByRole('button', { name: 'Outras situações' }).click(); await expect(abrir).toBeVisible();
  expect(erros).toEqual([]);
});

test('Copa do Brasil: empate, disputa de pênaltis com a cobrança jogada e vaga decidida', async ({ page, context }) => {
  test.setTimeout(120_000);
  const erros = vigiar(page), cdp = await context.newCDPSession(page), vp = page.viewportSize()!, semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.locator('nav').getByRole('button', { name: 'Tabela' }).click();
  await page.getByRole('button', { name: 'Copa', exact: true }).click();
  await expect(page.getByText('daqui a 2 rodadas')).toBeVisible(); await expect(page.locator('.chaves').last().locator('li')).toHaveCount(32);
  await semVazar();
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, rodada: 2 } }); })()`);
  await page.locator('nav').getByRole('button', { name: 'Início' }).click();
  await page.getByRole('button', { name: 'Próximo jogo' }).click();
  await expect(page.getByText('Copa do Brasil, primeira fase')).toBeVisible(); await expect(page.getByText('Empate leva para os pênaltis')).toBeVisible();
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  // Leva ao minuto final empatado; se sair gol no último minuto, volta e tenta com outra semente.
  await page.evaluate(`(() => { const { loja, carreira } = window.__jogo; for (let s = 1; s < 50; s++) { const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, partida: { ...c.partida, seed: c.partida.seed + s, aberta: null, contra: false, fim: false, disputa: undefined, min: 89, prox: 99, nos: 1, eles: 1 } } }); carreira.minuto(); if (loja.useLoja.getState().salvo.carreira.partida.disputa) return; } })()`);
  await expect(page.locator('.penaltis')).toBeVisible();
  await page.evaluate(`(() => { const { loja, carreira } = window.__jogo; for (;;) { const p = loja.useLoja.getState().salvo.carreira.partida; if (p.fim || p.aberta !== null) return; carreira.minuto(); } })()`);
  await page.waitForFunction(`window.__jogo.loja.useLoja.getState().tela === 'jogo'`);
  await fase(page, 'mira');
  expect(await J(page, 's.sit.tipo')).toBe('penalti'); expect(await J(page, 'c.partida.disputa.nos.length')).toBe(2);
  const q = await J(page, 'palco.telaDe(2.4, 0.8, 0)');
  await arrastar(page, cdp, { x: q.x / vp.width, y: q.y / vp.height }, 200);
  expect(await J(page, 'c.partida.disputa.nos.length')).toBe(3); expect(await J(page, 'c.partida.eu.gols')).toBe(0);
  await expect.poll(async () => { await page.evaluate(`(() => { const { palco, loja } = window.__jogo; const s = loja.useLoja.getState(); if (['festa', 'replay'].includes(palco.faseAtual)) palco.encerrar(); else if (palco.faseAtual === 'fim' && s.tela === 'jogo') loja.proximo(); })()`); return J(page, 's.tela'); }, { timeout: 40_000 }).toBe('partida');
  // Da batida em diante, cada cobrança só conta depois de vista.
  // Se a terceira cobrança já decidiu, não há mais o que acelerar; o resultado abre sozinho.
  await page.getByRole('button', { name: '2x' }).click({ timeout: 2000 }).catch(() => undefined);
  await expect.poll(() => J(page, 's.tela'), { timeout: 60_000 }).toBe('posjogo');
  const passou = await J(page, 'c.posJogo.passou');
  await expect(page.getByRole('heading', { name: passou ? 'Classificados!' : 'Eliminados' })).toBeVisible(); await expect(page.getByText('Nos pênaltis:')).toBeVisible();
  while (await J(page, 's.tela') === 'posjogo') await page.getByRole('button', { name: 'Continuar' }).click();
  expect(await J(page, 'c.rodada')).toBe(2); expect(await J(page, 'c.copa.fase')).toBe(1);
  await page.locator('nav').getByRole('button', { name: 'Tabela' }).click();
  await page.getByRole('button', { name: 'Copa', exact: true }).click();
  await semVazar();
  expect(erros).toEqual([]);
});

test('Libertadores e Mundial: grupo, final, taça e fim do ano pelas telas', async ({ page }) => {
  test.setTimeout(120_000);
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  const muda = (s: string) => page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, propostas: [], ${s} } }); })()`);
  const america = async () => { await page.locator('nav').getByRole('button', { name: 'Tabela' }).click(); await page.getByRole('button', { name: 'América' }).click(); await semVazar(); };
  const ganhar = async (titulo: string) => {
    await page.evaluate(`window.__jogo.carreira.irAba('proximo')`); await semVazar();
    await page.getByRole('button', { name: 'Jogar', exact: true }).click();
    await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, partida: { ...c.partida, aberta: null, min: 89, prox: 99, contra: false, nos: 5, eles: 0 } } }); })()`);
    await page.getByRole('button', { name: 'Ver resultado' }).click({ timeout: 20_000 });
    // Taça ganha: a festa vem antes do resultado.
    if (titulo.startsWith('Campeões')) { await expect.poll(() => J(page, 's.tela')).toBe('taca'); await page.getByRole('button', { name: 'Pular' }).click(); await page.getByRole('button', { name: 'Continuar' }).click(); }
    await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
    while (await J(page, 's.tela') === 'posjogo') await page.getByRole('button', { name: 'Continuar' }).click();
    await muda('dilema: null');
  };
  await america(); await expect(page.getByText('Seu clube não está nela')).toBeVisible(); await expect(page.locator('.grupos li')).toHaveCount(8);
  await muda(`clube: 'SAN', rodada: 1`); await page.locator('nav').getByRole('button', { name: 'Início' }).click(); await america();
  await expect(page.locator('.meu-grupo')).toContainText('Santos');
  await page.evaluate(`window.__jogo.carreira.irAba('proximo')`); await expect(page.getByText('Libertadores, grupo, 1º jogo')).toBeVisible();
  await ganhar('Vitória!'); expect(await J(page, 'c.rodada')).toBe(1); expect(await J(page, 'c.liberta.fase')).toBe(1);
  await muda(`rodada: 18, liberta: { ...c.liberta, fase: 6, chaves: [['SAN', 'xRIV']], resultados: [...c.liberta.resultados, ...[1, 2, 3, 4, 5].map(() => c.liberta.resultados[0])] }`);
  await page.evaluate(`window.__jogo.carreira.irAba('proximo')`); await expect(page.getByText('campo neutro').first()).toBeVisible();
  await ganhar('Campeões da América!'); await ganhar('Vitória!');
  await america(); await expect(page.getByRole('heading', { name: 'Mundial', exact: true })).toBeVisible();
  await ganhar('Classificados!'); await ganhar('Campeões do mundo!');
  await expect(page.getByText('Campeões da América e do mundo')).toBeVisible(); expect(await J(page, 'c.ano')).toBe(2);
  expect(erros).toEqual([]);
});

test('nova carreira pede confirmação e só troca ao assinar', async ({ page }) => {
  const erros = vigiar(page);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  await page.evaluate('window.__jogo.loja.irParaMenu()');
  await page.getByRole('button', { name: 'Nova carreira' }).click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Nova carreira' }).click();
  await page.getByRole('button', { name: 'Começar do zero' }).click();
  await page.getByLabel('Nome na camisa').fill('Beto');
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('button', { name: /Continuar com Tião/ })).toBeVisible();
  await page.getByRole('button', { name: 'Nova carreira' }).click();
  await page.getByRole('button', { name: 'Começar do zero' }).click();
  await page.getByLabel('Nome na camisa').fill('Beto');
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').nth(1).click();
  expect(await J(page, 'c.nome')).toBe('Beto');
  expect(erros).toEqual([]);
});

test('login por código guarda e recupera a carreira', async ({ page }) => {
  const erros = vigiar(page);
  // Servidor de mentira com o contrato do Supabase; a conta real depende do projeto do autor.
  let salvo: any = null;
  await page.addInitScript(() => { (window as any).__nuvem = { url: 'https://nuvem.test', chave: 'publica' }; });
  await page.route('https://nuvem.test/**', async (r) => {
    const u = r.request().url(), cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cab });
    const json = (x: unknown) => r.fulfill({ status: 200, headers: cab, contentType: 'application/json', body: JSON.stringify(x) });
    if (u.includes('/otp')) return json({});
    if (u.includes('/rpc/vincular_nome')) return json('Zé Gol');
    if (u.includes('/verify')) return json({ access_token: 't', refresh_token: 'r', expires_in: 3600, user: { id: 'u1' } });
    if (r.request().method() === 'GET') return json(salvo ? [salvo] : []);
    salvo = r.request().postDataJSON();
    return r.fulfill({ status: 201, headers: cab });
  });
  const entrar = async () => {
    await page.evaluate('window.__jogo.loja.irParaMenu()');
    await page.getByRole('button', { name: 'Opções' }).click();
    await page.getByRole('button', { name: /Salvar ou abrir carreira/ }).click();
    await page.getByLabel('E-mail').fill('teste@exemplo.test');
    await page.getByRole('button', { name: 'Receber código' }).click();
    await page.getByLabel(/Código de 6 dígitos/).fill('123456');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText(/acompanha a sua conta/)).toBeVisible();
  };
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.locator('.linha-clube').first().click();
  await entrar();
  expect(salvo.carreira.nome).toBe('Tião');
  // Aparelho novo: sem nada local, a carreira volta da conta.
  await page.evaluate(`(async () => { localStorage.clear(); window.__jogo.loja.salvar({ carreira: null }); })()`);
  await page.waitForTimeout(200);
  await page.reload();
  await fase(page, 'mira');
  expect(await J(page, 'c')).toBeNull();
  await entrar();
  expect((await J(page, 'c')).nome).toBe('Tião');
  expect(erros).toEqual([]);
});

test('Europa: começar em Portugal, ver a Champions e voltar ao Brasil', async ({ page }) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  await criar(page);
  await page.getByRole('button', { name: 'Escolher um clube' }).click();
  await page.getByRole('button', { name: 'Portugal' }).click();
  await expect(page.locator('.linha-clube')).toHaveCount(3);
  await page.locator('.linha-clube').first().click();
  await page.getByRole('button', { name: 'Assinar contrato' }).click();
  expect(await J(page, 'c.clube.slice(0, 4)')).toBe('POR.');
  await semVazar();
  await page.locator('nav').getByRole('button', { name: 'Tabela' }).click();
  for (const [aba, texto] of [['1ª div.', 'Benfica'], ['Taça', 'Taça de Portugal'], ['Europa', 'Champions League']] as const) {
    await page.getByRole('button', { name: aba, exact: true }).click();
    await expect(page.locator('.casa main')).toContainText(texto); await semVazar();
  }
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, propostas: [{ clube: 'PON', salario: 900, validade: 3 }] } }); })()`);
  await page.locator('nav').getByRole('button', { name: 'Carreira' }).click();
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await expect(page.locator('.casa main')).toContainText('Você passa a jogar no Brasil.');
  await semVazar();
  await page.getByRole('button', { name: 'Assinar', exact: true }).click();
  expect(await J(page, 'c.clube')).toBe('PON'); expect(await J(page, 'c.passaporte.join()')).toBe('POR,BR');
  expect(erros).toEqual([]);
});

test('visual: muda o cabelo e a faixa, namora só adulto e compra um item de luxo', async ({ page }) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  const clica = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await criar(page);
  await clica('Escolher um clube'); await page.locator('.linha-clube').first().click(); await clica('Assinar contrato');
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, dinheiro: 20000, marcas: { ...c.marcas, jogos: 8 } } }); })()`);
  await ir(page, 'Minha vida');
  await semVazar(); await clica('Mudar visual');
  await clica('Dreads'); await clica('Platinado'); await semVazar();
  await clica('Rosto'); await clica('Tom 5'); await clica('Cavanhaque'); await semVazar(); expect(await J(page, 'c.pele')).toBe(ORDEM_PELES[4]);
  await clica('Grossa'); await clica('Olhos: Verde');
  await clica('Acessórios'); await semVazar();
  await clica('100% Jesus, R$ 400'); await clica('Comprar por R$ 400'); await clica('Fechar');
  await clica('Brilhante, R$ 3.000'); await clica('Agora não'); expect(await J(page, 'c.aparencia.brinco')).toBe('sem');
  await clica('Brilhante, R$ 3.000'); await clica('Comprar por R$ 3.000'); await clica('Fechar'); await expect(page.getByRole('button', { name: 'Brilhante', exact: true })).toBeVisible(); await clica('Azul neon'); await semVazar();
  await clica('Uniforme'); await clica('Para fora'); await clica('Comprida'); await semVazar();
  expect(await J(page, 'c.aparencia')).toEqual({ corte: 'dreads', cor: 4, barba: 'cavanhaque', cabeca: 'jesus', brinco: 'brilhante', metal: 'azul', camisa: 'fora', manga: 'comprida', companhia: 'ninguem', pulso: 'livre', olhos: 'verde', sobrancelha: 'grossa', tatuagem: 'limpa' });
  await clica('Vida'); await expect(page.locator('.casa main')).toContainText('a partir dos 18 anos'); await semVazar();
  await clica('Ver a loja'); await clica('Luxo'); await semVazar();
  await clica('R$ 2.500'); await clica('Comprar por R$ 2.500'); await clica('Fechar');
  expect(await J(page, '[c.dinheiro, c.usa.join()]')).toEqual([14100, 'oculos']);
  await clica('Guardar'); expect(await J(page, '[c.dinheiro, c.usa.length]')).toEqual([14100, 0]);
  expect(erros).toEqual([]);
});

test('aumento: o presidente responde na tela, e o salário novo é o que vale', async ({ page }) => {
  const erros = vigiar(page), clica = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await criar(page);
  await clica('Escolher um clube'); await page.locator('.linha-clube').first().click(); await clica('Assinar contrato');
  await page.locator('nav').getByRole('button', { name: 'Carreira' }).click(); await clica('Contrato');
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, rodada: 8, proxAumento: 0 } }); })()`);
  const antes = await J(page, 'c.salario'); await clica('Pedir aumento');
  await expect(page.getByRole('heading', { name: 'Você pediu aumento' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Aumento aceito!|Pedido negado/ })).toBeVisible({ timeout: 6000 });
  const sim = await page.getByRole('heading', { name: 'Aumento aceito!' }).isVisible(), depois = await J(page, 'c.salario');
  expect(depois > antes).toBe(sim); await clica(sim ? 'Assinar' : 'Entendi');
  await expect(page.locator('.reuniao')).toHaveCount(0); await expect(page.getByRole('button', { name: /converse daqui a/ })).toBeDisabled();
  expect(erros).toEqual([]);
});

test('gol do rival: o placar só vira quando a bola entra, e o fim de jogo segue sozinho', async ({ page }) => {
  const erros = vigiar(page), clica = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await criar(page);
  await clica('Escolher um clube'); await page.locator('.linha-clube').first().click(); await clica('Assinar contrato');
  await clica('Jogar'); await page.waitForTimeout(2600);
  await page.evaluate(`(() => { const { loja } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira, q = c.partida; loja.salvar({ carreira: { ...c, partida: { ...q, prox: 200, min: 89, nos: 0, eles: 1, linhas: [...q.linhas, { min: 89, quem: 'eles', tipo: 'golDeles', texto: 1, gol: true }] } } }); })()`);
  await expect(page.locator('.gol-tv')).toHaveCount(0); expect(await page.locator('.placar-tv strong').allTextContents()).toEqual(['0', '0']);
  await expect(page.locator('.gol-tv.deles')).toBeVisible({ timeout: 4000 }); expect((await page.locator('.placar-tv strong').allTextContents()).sort()).toEqual(['0', '1']);
  await expect(page.locator('.pos-jogo')).toBeVisible({ timeout: 25_000 });
  expect(erros).toEqual([]);
});

test('fim do ano: prêmios, janela de transferências e artilharia na tabela', async ({ page }) => {
  let c = K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 });
  for (let i = 0; i < 60 && !c.fimTemporada; i++) {
    c = K.comecarPartida(c); let p = c.partida!;
    while (!p.fim) { p = avancar(p); if (p.aberta !== null) p = aplicarLance(p, [{ tipo: 'chute', gol: true, destaques: [], quase: false }]); }
    c = K.encerrarPartida({ ...c, partida: p });
  }
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify({ ...c, posJogo: null, dilema: null })} }); g.carreira.abrir('inicio'); })()`);
  await expect(page.getByText('Você foi o artilheiro', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir janela' }).click();
  await expect(page.getByRole('heading', { name: 'Janela de transferências' })).toBeVisible();
  await page.getByRole('button', { name: 'Procurar clube' }).click();
  await page.getByRole('button', { name: 'Procurar', exact: true }).first().click();
  await expect(page.getByText('Você ainda pode falar com 2 clubes', { exact: false }).or(page.locator('.oferta:not(.fica)').first())).toBeVisible();
  const novo = c.janela!.renova;
  await page.locator('.fica').getByRole('button', { name: 'Renovar' }).click();
  expect(await page.evaluate('window.__jogo.loja.ler().salvo.carreira.salario')).toBe(novo);
  await page.locator('nav').getByRole('button', { name: 'Tabela' }).click();
  for (const aba of ['Gols', 'Notas']) { await page.getByRole('button', { name: aba }).click(); await expect(page.getByRole('button', { name: aba })).toHaveAttribute('aria-pressed', 'true'); }
});

test('arquivo da carreira: salva num aparelho e abre em outro vazio', async ({ page, browser }, info) => {
  const c = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), dinheiro: 4321 };
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, recorde: 777, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('perfil'); })()`);
  await page.evaluate('delete Navigator.prototype.canShare');
  await ir(page, 'Salvar');
  const [baixa] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Salvar arquivo' }).click()]);
  expect(baixa.suggestedFilename()).toBe('camisa10-tiao-ano-1-rodada-1.json');
  await page.screenshot({ path: `.shots/${info.project.name}-arquivo.png`, scale: 'css' });
  const outro = await (await browser.newContext({ viewport: page.viewportSize(), hasTouch: true, isMobile: true })).newPage();
  await outro.goto(new URL(`./?teste=1${LEVE}`, page.url()).href); await fase(outro, 'mira');
  await outro.evaluate('window.__jogo.loja.irParaMenu()');
  await outro.getByRole('button', { name: 'Já tenho uma carreira' }).click();
  await outro.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await expect(outro.getByText('Esse arquivo não é uma carreira do jogo.')).toBeVisible();
  const disco = join(tmpdir(), `${info.project.name}-${baixa.suggestedFilename()}`); await baixa.saveAs(disco);
  await outro.locator('input[type=file]').setInputFiles(disco); await expect(outro.getByRole('alertdialog')).toBeVisible();
  await outro.getByRole('button', { name: 'Abrir', exact: true }).click();
  await expect(outro.getByRole('button', { name: /Continuar com Tião/ })).toBeVisible();
  expect(await outro.evaluate('(() => { const s = window.__jogo.loja.ler().salvo; return [s.carreira.dinheiro, s.recorde, s.tutorial]; })()')).toEqual([4321, 777, true]);
  await outro.context().close();
});

test('dilema: escolhe, vê a consequência, fica fora do próximo jogo e o time joga sem você', async ({ page }) => {
  const erros = vigiar(page), c = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), dilema: { id: 'coxa' } };
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); })()`);
  const janela = page.getByRole('dialog', { name: 'Fisgada na coxa' });
  await expect(janela).toBeVisible();
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await expect(janela).toBeVisible();
  await janela.getByRole('button', { name: 'Aviso o departamento médico' }).click();
  await expect(janela.getByText('Fora do próximo jogo')).toBeVisible();
  await page.screenshot({ path: `.shots/dilema-${test.info().project.name}.png` });
  await janela.getByRole('button', { name: 'Seguir' }).click();
  await expect(page.getByRole('heading', { name: 'Machucado' })).toBeVisible();
  await page.getByRole('button', { name: 'Próximo jogo' }).click();
  await page.getByRole('button', { name: 'Ver o jogo' }).click();
  await page.getByRole('button', { name: 'Pular para o resultado' }).click();
  await expect(page.getByText('Você estava machucado e não jogou.')).toBeVisible();
  expect(await J(page, '[c.dilema, c.desfalque, c.temporada.jogos, c.rodada]')).toEqual([null, null, 0, 1]);
  expect(erros).toEqual([]);
});

test('patrimônio: compra negócio, vende, aplica, contrata, e o namoro ocupa um espaço da semana', async ({ page }) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  const c = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), idade: 20, dinheiro: 100_000, namoro: { quem: 'namorada', nome: 'Bia', afeto: 50, jogos: 3 }, marcas: { jogos: 12 } };
  c.aparencia = { ...c.aparencia, companhia: 'namorada' };
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); g.carreira.irAba('loja'); })()`);
  await page.getByRole('button', { name: 'Negócios' }).click(); await semVazar();
  await page.getByRole('button', { name: 'R$ 20.000' }).click();
  await page.getByRole('button', { name: 'Comprar por R$ 20.000' }).click();
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(page.getByText('Você tem 1 de 3').first()).toBeVisible();
  await page.getByRole('button', { name: 'Vender' }).click(); expect(await J(page, 'c.dinheiro')).toBe(80_000);
  await page.getByRole('button', { name: 'Confirmar: R$ 18.000' }).click(); expect(await J(page, 'c.dinheiro')).toBe(98_000);
  await page.getByRole('button', { name: 'Investir' }).click(); await semVazar();
  await page.getByRole('button', { name: 'Aplicar: Poupança' }).click(); await page.getByRole('button', { name: 'Metade' }).click(); await page.getByRole('button', { name: 'Aplicar R$ 49.000' }).click(); expect(await J(page, 'c.patrimonio.aplicado.poupanca')).toBe(49_000);
  // Resgata só uma parte, no botão de diminuir; depois, o resto.
  await page.getByRole('button', { name: 'Resgatar: Poupança' }).click(); await page.getByRole('button', { name: 'Diminuir' }).click(); await page.getByRole('button', { name: /^Resgatar R/ }).click();
  const ficou = await J(page, 'c.patrimonio.aplicado.poupanca'); expect(ficou).toBeGreaterThan(24_500); expect(ficou).toBeLessThan(30_000); expect(await J(page, 'c.dinheiro')).toBe(98_000 - ficou);
  await page.getByRole('button', { name: 'Resgatar: Poupança' }).click(); await page.getByRole('button', { name: 'Tudo' }).click(); await page.getByRole('button', { name: /^Resgatar R/ }).click(); expect(await J(page, 'c.dinheiro')).toBe(98_000);
  await page.getByRole('button', { name: 'Equipe' }).click(); await semVazar();
  await page.getByRole('button', { name: 'Contratar Nutricionista' }).click(); expect(await J(page, 'c.patrimonio.equipe')).toEqual(['nutri']);
  await page.getByRole('button', { name: 'Folga' }).click(); await semVazar();
  await page.evaluate(`window.__jogo.carreira.irAba('semana')`);
  await page.getByRole('button', { name: /Sair com Bia/ }).click(); await semVazar();
  await page.getByRole('button', { name: /Sair com Bia/ }).click();
  await expect(page.getByText('Noite boa com Bia.')).toBeVisible();
  expect(await J(page, '[c.namoro.afeto, c.semana.feitas.join()]')).toEqual([66, 'sair']);
  await expect(page.getByRole('button', { name: /Sair com Bia/ })).toBeDisabled();
  await page.getByRole('button', { name: 'Mudar o nome' }).click(); await page.getByLabel('Nome do par').fill('Ana Clara'); await semVazar();
  await page.getByRole('button', { name: 'Salvar' }).click(); await expect(page.getByRole('heading', { name: 'Com Ana Clara' })).toBeVisible();
  expect(erros).toEqual([]);
});

test('sem energia o jogo não começa: explica o banco, deixa recuperar ou ir assim mesmo', async ({ page }, info) => {
  const erros = vigiar(page), base = K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 });
  const c = { ...base, dinheiro: 5000, energia: 48, moral: 60, semana: { ...base.semana, feitas: ['tecnico', 'churrasco'] } };
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  const abre = () => page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); g.carreira.irAba('proximo'); })()`);
  await abre();
  const jogar = page.getByRole('button', { name: 'Jogar', exact: true }), janela = page.getByRole('dialog', { name: 'Sem perna para ser titular' });
  await jogar.click();
  await expect(janela).toContainText('50% de energia'); expect(await J(page, 'c.partida')).toBeNull();
  await page.waitForTimeout(300); await page.screenshot({ path: `.shots/${info.project.name}-sem-perna.png`, scale: 'css' });
  await janela.getByRole('button', { name: 'Voltar' }).click(); await expect(janela).toBeHidden();
  await jogar.click(); await janela.getByRole('button', { name: /Fisioterapia/ }).click();
  await page.getByRole('dialog', { name: 'Agora sim!' }).getByRole('button', { name: 'Jogar' }).click();
  expect(await J(page, 'c.partida.entra')).toBe(0);
  await abre(); await jogar.click(); await janela.getByRole('button', { name: 'Começar no banco mesmo assim' }).click();
  expect(await J(page, 'c.partida.entra')).toBe(55);
  await expect(page.getByText('Você entra aos 55 minutos')).toBeVisible();
  expect(erros).toEqual([]);
});

test('performance e ranking: item soma no overall, isotônico na loja, jogadores reais com filtro', async ({ page }, info) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  const c = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), dinheiro: 60_000, energia: 50 }, antes = K.maisOverall(c);
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); g.carreira.irAba('loja'); })()`);
  await page.getByRole('button', { name: 'Performance' }).click(); await semVazar();
  await page.getByRole('button', { name: /Isotônico/ }).click(); expect(await J(page, 'c.energia')).toBeGreaterThan(50);
  await page.getByRole('button', { name: 'R$ 5.000', exact: true }).click();
  await page.getByRole('button', { name: 'Comprar por R$ 5.000' }).click();
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Faltam 5' })).toBeDisabled();
  await page.screenshot({ path: `.shots/${info.project.name}-performance.png`, scale: 'css' });
  await page.locator('nav').getByRole('button', { name: 'Evoluir' }).click();
  await expect(page.locator('main sup', { hasText: `+${antes + 3}` }).first()).toBeVisible();
  await page.locator('nav').getByRole('button', { name: 'Tabela' }).click(); await page.getByRole('button', { name: 'Ranking', exact: true }).click(); await semVazar();
  await expect(page.getByText('Kylian Mbappé')).toBeVisible();
  await expect(page.locator('.ranking .eu')).toContainText('Tião');
  await page.getByLabel('Onde').selectOption('BR'); await semVazar();
  await expect(page.getByText('Neymar', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('Kylian Mbappé')).toHaveCount(0);
  await page.getByLabel('Posição').selectOption('G');
  await expect(page.locator('.ranking li').first()).toContainText('goleiro');
  await page.screenshot({ path: `.shots/${info.project.name}-ranking.png`, scale: 'css' });
  expect(erros).toEqual([]);
});

test('Início mostra carta, quatro medidores e energético; Evoluir tem o radar', async ({ page }, info) => {
  const erros = vigiar(page), semVazar = async () => expect(await page.evaluate(`document.querySelector('.casa main').scrollWidth - document.querySelector('.casa main').clientWidth`)).toBe(0);
  const c = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), dinheiro: 5000, energia: 55, moral: 61, elenco: 72, torcida: 33 };
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); })()`);
  await expect(page.locator('.medidores button')).toHaveCount(4); await semVazar();
  for (const [n, v] of [['Técnico', 61], ['Elenco', 72], ['Torcida', 33]] as const) await expect(page.getByRole('button', { name: `${n}: ${v}%` })).toBeVisible();
  await page.getByRole('button', { name: /Isotônico/ }).click(); expect(await J(page, 'c.energia')).toBe(65); expect(await J(page, 'c.dinheiro')).toBe(4700);
  await page.waitForTimeout(400); await page.screenshot({ path: `.shots/${info.project.name}-carta.png`, scale: 'css' });
  await page.getByRole('button', { name: /^Torcida/ }).click(); await expect(page.getByRole('heading', { name: 'Sua semana' })).toBeVisible();
  await page.locator('nav').getByRole('button', { name: 'Evoluir' }).click();
  await expect(page.getByRole('img', { name: /Seus atributos: Finalização/ })).toBeVisible(); await semVazar();
  // O overall aparece uma vez só, no número grande.
  await expect(page.locator('.ovr-num b')).toHaveText(String(K.media(c.ficha))); await expect(page.locator('main').getByText(/overall/i)).toHaveCount(1);
  await page.waitForTimeout(900); await page.screenshot({ path: `.shots/${info.project.name}-evoluir.png`, scale: 'css' });
  await page.locator('nav').getByRole('button', { name: 'Início' }).click(); await page.getByRole('button', { name: /^Minha vida: Vida simples/ }).click();
  await expect(page.getByText(/para “Vida confortável”/)).toBeVisible(); await semVazar();
  await page.locator('nav').getByRole('button', { name: 'Carreira' }).click(); await page.getByRole('button', { name: 'Números' }).click();
  await expect(page.getByRole('heading', { name: 'Na carreira' })).toBeVisible(); await semVazar();
  expect(erros).toEqual([]);
});

test('passe na partida: dá o retorno na hora e volta sozinho ao jogo', async ({ page, context }, info) => {
  const erros = vigiar(page), cdp = await context.newCDPSession(page), vp = page.viewportSize()!;
  const c = K.comecarPartida({ ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'garcom', seed: 11, acertos: 2 }), reserva: false, moral: 60 });
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo, c = ${JSON.stringify(c)}; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: { ...c, partida: { ...c.partida, min: 30, prox: 99, aberta: 0, chances: [{ min: 30, tipo: 'passeMeio', seed: 5, alivio: false }] } } }); g.carreira.abrir('inicio'); })()`);
  await expect.poll(() => J(page, 's.tela'), { timeout: 15_000 }).toBe('jogo'); await fase(page, 'mira');
  const q = await J(page, 'palco.telaDe(s.sit.companheiros[0].x, 0, s.sit.companheiros[0].z)');
  await arrastar(page, cdp, { x: q.x / vp.width, y: q.y / vp.height }, 200);
  await expect(page.locator('.manchete')).toBeVisible({ timeout: 20_000 }); await page.screenshot({ path: `.shots/${info.project.name}-passe.png`, scale: 'css' });
  // Sem tocar em nada.
  await expect.poll(() => J(page, 's.tela'), { timeout: 15_000 }).toBe('partida');
  expect(erros).toEqual([]);
});

test('convocação: a lista abre no Início, o jogo é do Brasil e a chave aparece na Carreira', async ({ page }, info) => {
  const erros = vigiar(page), c: K.Carreira = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), ano: 4, idade: 20, rodada: 12, ficha: Object.fromEntries(K.ATRIBUTOS.map((k) => [k, 80])) as K.Ficha };
  abrirTorneio(c);
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); })()`);
  await expect(page.getByRole('heading', { name: 'Você foi convocado!' })).toBeVisible(); await page.waitForTimeout(400); await page.screenshot({ path: `.shots/${info.project.name}-convocacao.png`, scale: 'css' });
  await page.getByRole('button', { name: 'Vamos', exact: true }).click(); await expect(page.locator('dialog')).toHaveCount(0);
  const cartao = page.getByRole('button', { name: /Próximo jogo, Copa do Mundo, grupo, 1º jogo: Brasil x/ }); await expect(cartao).toBeVisible(); await cartao.click();
  await page.getByRole('button', { name: 'Ver grupos e próximos jogos' }).click(); await expect(page.getByRole('button', { name: 'Copa do Mundo', exact: true })).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByRole('heading', { name: 'Caminho do Brasil' })).toBeVisible(); await expect(page.locator('.chaves').first().locator('li')).toHaveCount(3); await expect(page.locator('.grupos li')).toHaveCount(12);
  expect(await page.evaluate(`(() => { const m = document.querySelector('.casa main'); return m.scrollWidth - m.clientWidth; })()`)).toBe(0);
  await page.locator('nav').getByRole('button', { name: 'Início' }).click(); await page.getByRole('button', { name: 'Jogar', exact: true }).first().click();
  await expect.poll(() => J(page, 's.tela'), { timeout: 15_000 }).toBe('partida'); await expect(page.getByText('BRA', { exact: true }).first()).toBeVisible();
  await page.reload(); await fase(page, 'mira').catch(() => undefined); expect(await J(page, 'c.torneio.eu')).toBe('sBRA');
  expect(erros).toEqual([]);
});

test('metas da diretoria, melhor do mundo e fim de temporada cabem na tela', async ({ page }, info) => {
  const erros = vigiar(page), base = K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 });
  let c: K.Carreira = { ...base, rodada: 18, clubes: base.clubes.map((x) => ({ ...x, j: 18, v: x.id === base.clube ? 18 : 0 })), propostas: [{ clube: 'ING.TOT', salario: 24000, validade: 30, luvas: 192000 }] };
  const abrir = (x: K.Carreira) => page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(x)} }); g.carreira.abrir('inicio'); })()`);
  const sobra = () => page.evaluate(`(() => { const m = document.querySelector('.casa main, .folha'); return m.scrollWidth - m.clientWidth; })()`);
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira'); await abrir(c);
  await page.locator('nav').getByRole('button', { name: 'Carreira' }).click();
  await expect(page.getByRole('heading', { name: 'Metas da diretoria' })).toBeVisible(); await expect(page.locator('.metas .falta-item')).toHaveCount(3); await expect(page.getByText('Luvas na assinatura')).toBeVisible(); await expect(page.getByText(/Lá você evolui \d+% mais rápido/)).toBeVisible(); expect(await sobra()).toBe(0);
  await page.locator('nav').getByRole('button', { name: 'Tabela' }).click(); await page.getByRole('button', { name: 'Ranking', exact: true }).click(); await page.getByRole('button', { name: 'Melhor do mundo' }).click();
  await expect(page.locator('.ranking li')).toHaveCount(11); await expect(page.locator('.ranking .eu')).toContainText('Tião'); expect(await sobra()).toBe(0);
  c = K.comecarPartida({ ...c, propostas: [] }); c = K.encerrarPartida({ ...c, partida: { ...c.partida!, fim: true, min: 90, nos: 1 } });
  await abrir({ ...c, posJogo: null });
  await expect(page.getByText(/Metas da diretoria: \d de 3/)).toBeVisible(); await expect(page.locator('.pe-do-mundo li')).toHaveCount(3); expect(await page.evaluate(`(() => { const l = [...document.querySelectorAll('.pe-do-mundo li')].map((x) => x.getBoundingClientRect()); return l[1].top >= l[0].bottom && l[2].top >= l[1].bottom && l.every((r) => r.right <= innerWidth); })()`)).toBe(true); expect(await sobra()).toBe(0);
  await page.locator('.pe-do-mundo').scrollIntoViewIfNeeded(); await page.screenshot({ path: `.shots/${info.project.name}-fim-metas.png`, scale: 'css' });
  await page.getByRole('button', { name: 'Abrir janela' }).click(); await expect(page.getByRole('heading', { name: 'Janela de transferências' })).toBeVisible();
  expect(erros).toEqual([]);
});

test('festa do título: abre depois do apito, dá para pular e rever', async ({ page }, info) => {
  const erros = vigiar(page), base = K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 });
  const c = K.comecarPartida({ ...base, rodada: 18, clubes: base.clubes.map((x) => ({ ...x, j: 18, v: x.id === base.clube ? 9 : x.div === 'B' ? 8 : 0 })) });
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify({ ...c, partida: { ...c.partida!, fim: true, min: 90, nos: 3, eles: 0 } })} }); g.carreira.terminar(); })()`);
  await expect.poll(() => J(page, 's.tela')).toBe('taca'); expect(await J(page, 'c.posJogo.campeao.comp')).toBe('liga');
  await expect(page.getByText('É campeão!')).toBeVisible({ timeout: 20_000 }); await page.waitForTimeout(500); await page.screenshot({ path: `.shots/${info.project.name}-campeao.png`, scale: 'css' });
  await page.getByRole('button', { name: 'Pular' }).click(); await expect(page.getByText(/ campeão$/)).toBeVisible(); await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('heading', { name: 'Campeões!' })).toBeVisible(); await page.getByRole('button', { name: 'Rever a festa' }).click(); await expect.poll(() => J(page, 's.tela')).toBe('taca');
  await page.getByRole('button', { name: 'Pular' }).click(); await page.getByRole('button', { name: 'Continuar' }).click(); await expect(page.getByRole('heading', { name: 'Campeões!' })).toBeVisible();
  expect(erros).toEqual([]);
});

test('posição em campo: toque que sobra do lance não muda, e a escolha vale no próximo jogo', async ({ page }) => {
  const erros = vigiar(page), c = K.comecarPartida(K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }));
  expect(c.partida!.posicao).toBe('meio');
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`window.__jogo.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify({ ...c, partida: { ...c.partida!, min: 30, prox: 89, entra: 0 } })} })`);
  // Toca onde está o botão no instante em que a tela aparece, como quem tocou duas vezes em "Voltar ao jogo".
  const voltarTocando = (nome: string) => page.evaluate(`(async () => {
    const { loja } = window.__jogo; loja.por({ tela: 'jogo' }); await new Promise((r) => setTimeout(r, 50)); loja.por({ tela: 'partida' });
    let b; while (!(b = [...document.querySelectorAll('.partida footer button')].find((x) => x.textContent.startsWith('${nome}')))) await new Promise((r) => setTimeout(r, 0));
    const q = b.getBoundingClientRect(); document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2).click();
  })()`);
  await voltarTocando('Recuado'); expect(await J(page, 'c.partida.posicao')).toBe('meio');
  await page.getByRole('button', { name: /^Avançado/ }).click(); expect(await J(page, 'c.partida.posicao')).toBe('avancado');
  await voltarTocando('Recuado'); await voltarTocando('Poupar'); expect(await J(page, 'c.partida.posicao')).toBe('avancado'); expect(await J(page, 'c.partida.postura')).toBe('normal');
  await expect(page.getByRole('button', { name: /^Avançado/ })).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(`(() => { const { loja, carreira } = window.__jogo; const c = loja.useLoja.getState().salvo.carreira; loja.salvar({ carreira: { ...c, partida: { ...c.partida, aberta: null, fim: true, min: 90 } } }); carreira.terminar(); carreira.jogar(); })()`);
  expect(await J(page, 'c.partida.min')).toBeLessThan(5); expect(await J(page, 'c.partida.posicao')).toBe('avancado');
  expect(erros).toEqual([]);
});

test('trader: escolhe o valor, compra, vende, e a operação aberta não se perde ao fechar o jogo', async ({ page }, info) => {
  const erros = vigiar(page), c = { ...K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 }), idade: 20, dinheiro: 100_000, marcas: { jogos: 12 } };
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira');
  await page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(c)} }); g.carreira.abrir('inicio'); g.carreira.irAba('loja', 'investir'); })()`);
  await page.getByRole('button', { name: 'Abrir o Trader' }).click(); const mesa = page.getByRole('dialog');
  const cabe = async () => expect(await page.evaluate(`(() => { const d = document.querySelector('.trader'); return [d.scrollWidth - d.clientWidth, d.scrollHeight - d.clientHeight]; })()`)).toEqual([0, 0]);
  await mesa.getByRole('button', { name: /Bolacoin/ }).click(); await cabe();
  await mesa.getByRole('slider').fill('100'); await expect(mesa.getByRole('button', { name: 'Comprar R$ 100.000' })).toBeVisible();
  await mesa.getByRole('button', { name: 'Metade' }).click(); await mesa.getByRole('button', { name: 'Comprar R$ 50.000' }).click();
  expect(await J(page, 'c.dinheiro')).toBe(50_000); await expect(mesa.getByRole('button', { name: 'Fechar o Trader' })).toHaveCount(0);
  await page.keyboard.press('Escape'); await expect(mesa.getByRole('button', { name: 'Vender agora' })).toBeVisible(); await cabe();
  await mesa.getByRole('button', { name: 'Vender agora' }).click(); await expect(mesa.getByText('Colocou R$ 50.000 e voltou:')).toBeVisible(); await cabe();
  const o = await J(page, 'c.patrimonio.trader.ultimas[0]'); expect(o.saiu).toBeGreaterThan(25_000); expect(await J(page, 'c.dinheiro')).toBe(50_000 + o.saiu);
  await page.screenshot({ path: `.shots/${info.project.name}-trader.png`, scale: 'css' });
  await mesa.getByRole('button', { name: 'Operar de novo' }).click(); await mesa.getByRole('button', { name: '10%' }).click(); await mesa.getByRole('button', { name: /^Comprar R/ }).click();
  await expect.poll(() => J(page, '!!c.patrimonio.trader.aberta')).toBe(true); const antes = await J(page, 'c.dinheiro'); await page.waitForTimeout(500);
  await page.reload(); await expect.poll(() => J(page, 'c && c.patrimonio.trader.ultimas.length')).toBe(2);
  expect(await J(page, 'c.patrimonio.trader.aberta')).toBeNull(); expect(await J(page, 'c.dinheiro - c.patrimonio.trader.ultimas[0].saiu')).toBe(antes);
  expect(erros).toEqual([]);
});

test('loja de chuteiras em séries, compra da lenda e janela fechada na reta final', async ({ page }, info) => {
  const erros = vigiar(page), base = K.novaCarreira({ nome: 'Tião', pe: 'direito', estilo: 'matador', seed: 11, acertos: 2 });
  const abrir = (x: K.Carreira) => page.evaluate(`(() => { const g = window.__jogo; g.loja.salvar({ tutorial: true, jaJogou: true, carreira: ${JSON.stringify(x)} }); g.carreira.abrir('inicio'); })()`);
  const sobra = () => page.evaluate(`(() => { const m = document.querySelector('.casa main'); return m.scrollWidth - m.clientWidth; })()`);
  await page.goto(`./?teste=1${LEVE}`); await fase(page, 'mira'); await abrir({ ...base, dinheiro: 1000000 });
  await page.evaluate("window.__jogo.carreira.irAba('loja', 'chuteiras')");
  await expect(page.locator('.serie')).toHaveCount(5); await expect(page.locator('.no-pe')).toContainText('Surrada'); expect(await sobra()).toBe(0);
  await page.screenshot({ path: `.shots/${info.project.name}-chuteiras.png`, scale: 'css' });
  await page.locator('.chuteiras li', { hasText: 'Pé de Craque' }).getByRole('button').click();
  await page.getByRole('button', { name: /Comprar por/ }).click(); await page.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.locator('.no-pe')).toContainText('Pé de Craque'); expect(await J(page, 'c.calcada')).toBe('camisa10');
  const ofertas = [{ clube: 'REM', salario: 900, validade: 30 }];
  await abrir({ ...base, rodada: 17, propostas: ofertas }); await page.locator('nav').getByRole('button', { name: 'Carreira' }).click();
  await expect(page.getByRole('button', { name: 'Janela fechada' })).toBeDisabled();
  await page.getByRole('button', { name: 'Clubes', exact: true }).click(); await expect(page.locator('.janela-agora')).toContainText('só no fim da temporada');
  await abrir({ ...base, rodada: 9, propostas: ofertas }); await page.locator('nav').getByRole('button', { name: 'Carreira' }).click();
  await expect(page.getByRole('button', { name: 'Aceitar' })).toBeEnabled();
  expect(erros).toEqual([]);
});

test('erro em uma tela mostra saída, e a carreira continua lá', async ({ page }) => {
  await criar(page);
  await page.evaluate((c) => { const j = (window as any).__jogo; j.loja.salvar({ carreira: c, tutorial: true, jaJogou: true }); j.carreira.abrir('inicio'); }, nova() as any);
  await expect(page.locator('.casa')).toBeVisible();
  // Estraga só o que está na memória: o que foi gravado fica bom.
  await page.evaluate(() => { const l = (window as any).__jogo.loja.useLoja, s = l.getState().salvo; l.setState({ salvo: { ...s, carreira: { ...s.carreira, clubes: null } } }); });
  await expect(page.getByRole('heading', { name: 'Essa tela falhou' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Salvar arquivo da carreira' })).toBeVisible();
  await page.screenshot({ path: `.shots/caiu-${page.viewportSize()!.width}.png` });
  await page.getByRole('button', { name: 'Abrir de novo' }).click();
  await fase(page, 'mira').catch(() => undefined);
  await expect.poll(() => J(page, 'c && c.nome').catch(() => null), { timeout: 30_000 }).toBe('Tião');
});

test('carreira que não abre fica guardada e volta quando o jogo souber abrir', async ({ page }) => {
  await criar(page);
  /** Mexe direto no que está gravado no aparelho. */
  const banco = (f: string) => page.evaluate(`new Promise((ok, erro) => { const a = indexedDB.open('SLUG'); a.onerror = () => erro(a.error); a.onsuccess = () => { const t = a.result.transaction('kv', 'readwrite'), o = t.objectStore('kv'); let r = null; const devolve = (x) => { r = x; }; (${f})(o, devolve); t.oncomplete = () => { a.result.close(); ok(r); }; }; })`.replace('SLUG', APP.slug)) as Promise<any>;
  const c = JSON.stringify(nova()), base = JSON.stringify({ schemaVersion: 1, jaJogou: true, tutorial: true, recorde: 700, mudou: 1 });
  await banco(`(o) => o.put({ ...${base}, carreira: { ...${c}, energia: 'x' } }, 'estado')`);
  await page.reload(); await expect.poll(() => J(page, 's.salvo.recorde').catch(() => null), { timeout: 30_000 }).toBe(700);
  expect(await J(page, 'c')).toBeNull();
  expect((await banco(`(o, devolve) => { o.get('resgate').onsuccess = (e) => devolve(e.target.result); }`)).nome).toBe('Tião');
  // A versão nova sabe abrir: aqui, conserta o campo no lugar dela.
  await banco(`(o) => { o.put(${c}, 'resgate'); o.put({ ...${base}, carreira: null }, 'estado'); }`);
  await page.reload(); await expect.poll(() => J(page, 'c && c.nome').catch(() => null), { timeout: 30_000 }).toBe('Tião');
});
