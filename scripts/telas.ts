/** Robô nas telas: abre carreiras em momentos diferentes, clica em tudo e procura erro, texto quebrado, sobra lateral e beco sem saída.
 * Uso, com o build servido: npx tsx scripts/telas.ts [url] [momentos] [cliques] [seed] [largura] [save.json]. */
import { chromium, type Page } from '@playwright/test';
import { carreiraValida, type Carreira } from '../src/core/carreira';
import { readFileSync } from 'node:fs';
import { Rng } from '../src/core/rng';
import { bagunca } from './bagunca';

const url = process.argv[2] ?? 'http://localhost:4173/SoccerHTML/', N = Number(process.argv[3] ?? 12), CLIQUES = Number(process.argv[4] ?? 45), seed = Number(process.argv[5] ?? 1), W = Number(process.argv[6] ?? 390);
/** Um de cada tipo de parada: torneio, janela, fim de ano, mata-mata, jogo no meio. */
const tipo = (c: Carreira) => [c.partida ? 'fim de jogo' : c.posJogo ? `depois ${c.posJogo.comp}${c.posJogo.campeao ? ' taça' : ''}` : c.fimTemporada ? 'fim de ano' : c.janela ? 'janela' : 'casa', c.torneio?.eu && c.torneio.ano === c.ano ? c.torneio.tipo : '', c.playoff ? 'playoff' : '', c.mundial ? 'mundial' : '', c.dilema ? 'dilema' : '', c.desfalque ? 'desfalque' : '', c.reserva ? 'reserva' : '', c.clube.includes('.') ? 'europa' : ''].filter(Boolean).join(' ');
const momentos = new Map<string, Carreira>();
for (let s = 0; momentos.size < N * 3 && s < 3; s++) bagunca(seed * 50 + s, 7, 40, (c) => { const t = tipo(c); if (!momentos.has(t)) momentos.set(t, structuredClone(c)); });
// Um save de verdade, se vier o caminho dele.
if (process.argv[7]) { momentos.clear(); const x = carreiraValida(JSON.parse(readFileSync(process.argv[7], 'utf8')).salvo.carreira)!; for (let i = 0; i < 3; i++) momentos.set(`save ${i + 1}`, x); }
const r = new Rng(seed * 77), todos = [...momentos.entries()], lista: typeof todos = []; while (lista.length < N && todos.length) lista.push(todos.splice(r.inteiro(0, todos.length - 1), 1)[0]!);

const achados = new Map<string, string>(), INICIO = Date.now(), LIMITE = INICIO + 60_000; let feitos = 0, cliques = 0;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function olhar(p: Page, onde: string) {
  const q = await p.evaluate(() => {
    const t = document.body.innerText, ruim = t.match(/.{0,30}(undefined|NaN|\bnull\b|\[object|Infinity).{0,20}/)?.[0] ?? '', m = document.querySelector('main') ?? document.body;
    const visivel = (e: Element) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.height > 0; };
    const cortado = [...document.querySelectorAll('button, h1, h2, td, li > b')].filter((e) => visivel(e) && !e.getAnimations({ subtree: true }).length && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline').map((e) => (e as HTMLElement).innerText.slice(0, 40)).slice(0, 2);
    const fora = [...document.querySelectorAll('button, h1, h2, p, table')].filter(visivel).filter((e) => { const x = e.getBoundingClientRect(); return (x.right > innerWidth + 2 || x.left < -2) && !e.closest('[aria-hidden=true], .manchete') && !e.getAnimations().length; }).map((e) => (e as HTMLElement).innerText.slice(0, 40)).slice(0, 2);
    const pequeno = [...document.querySelectorAll('button:not(:disabled)')].filter(visivel).filter((e) => { const x = e.getBoundingClientRect(); return x.height < 30 || x.width < 30; }).map((e) => ((e as HTMLElement).innerText || e.getAttribute('aria-label') || '').slice(0, 30)).slice(0, 1);
    return { ruim, sobra: m.scrollWidth - m.clientWidth, cortado, fora, pequeno, semNome: [...document.querySelectorAll('button')].filter((e) => visivel(e) && !e.innerText.trim() && !e.getAttribute('aria-label')).length };
  });
  const poe = (k: string) => { if (!achados.has(k)) achados.set(k, onde); };
  if (q.ruim) poe(`texto quebrado: ${q.ruim}`); if (q.sobra > 2) poe(`sobra lateral de ${q.sobra}px`); for (const x of q.cortado) poe(`texto cortado: ${x}`); for (const x of q.fora) poe(`fora da tela: ${x}`); for (const x of q.pequeno) poe(`botão pequeno: ${x}`); if (q.semNome) poe('botão sem nome');
}
// Página que para de responder não pode prender o relato.
const parou: (() => void)[] = [], fim = new Promise<void>((ok) => { setTimeout(() => { parou.forEach((f) => f()); ok(); }, 72_000).unref(); });
await Promise.race([fim, Promise.all([0, 1, 2].map(async (k) => {
  const p = await (await b.newContext({ viewport: { width: W, height: W < 380 ? 740 : 844 }, hasTouch: true, isMobile: true })).newPage(); let onde = 'abrir', acabou = false; parou.push(() => { if (!acabou) achados.set(`página ${k + 1} parou de responder`, onde); }); p.setDefaultTimeout(4000);
  p.on('pageerror', (e) => { const m = `erro: ${e.message.slice(0, 160)} ${(e.stack ?? '').split('\n')[1]?.trim().slice(0, 90) ?? ''}`; if (!achados.has(m)) achados.set(m, onde); }); p.on('console', (m) => { if (m.type() === 'error' && !achados.has(m.text().slice(0, 160))) achados.set(m.text().slice(0, 160), onde); });
  // O tsx marca as funções com __name, que não existe na página.
  await p.addInitScript('window.__name = (f) => f');
  await p.goto(`${url}?teste=1&leve=1`, { timeout: 60_000 }); await p.waitForFunction('window.__jogo?.palco?.faseAtual === "mira"', null, { timeout: 60000 });
  // Sem placa de vídeo, desenhar a cena toma o tempo todo: aqui só as telas interessam, e o lance corre sem desenho.
  await p.evaluate('window.__jogo.palco.r.render = () => {}');
  for (const [nome, c] of lista.filter((_, i) => i % 3 === k)) {
    if (Date.now() > LIMITE) break;
    onde = nome; feitos++;
    await p.evaluate((x) => { const j = (window as unknown as { __jogo: { carreira: { useCarreira: { setState(x: object): void }; abrir(a: string): void }; loja: { salvar(x: object): void } } }).__jogo; j.carreira.useCarreira.setState({ rapido: true }); j.loja.salvar({ carreira: x, tutorial: true, jaJogou: true }); j.carreira.abrir('inicio'); }, c as unknown as Record<string, never>);
    await p.waitForTimeout(250); await olhar(p, onde); const trilha: string[] = [];
    for (let i = 0; i < CLIQUES && Date.now() < LIMITE; i++) {
      const alvo = await p.evaluate((sorte) => {
        const dialogo = [...document.querySelectorAll('dialog[open]')].at(-1), l = [...(dialogo ?? document).querySelectorAll<HTMLElement>('button:not(:disabled), summary')].filter((e) => { const x = e.getBoundingClientRect(); return x.width > 0 && x.height > 0 && !/som|Apagar|Baixar|Guardar|Exportar|Abrir arquivo|Trazer/.test(e.innerText + (e.getAttribute('aria-label') ?? '')); });
        if (!l.length) return null; const e = l[Math.floor(sorte * l.length)]!, n = (e.getAttribute('aria-label') || e.innerText).replace(/\s+/g, ' ').slice(0, 40); e.click(); return n || '?';
      }, r.next());
      // Lance aberto: bate na bola. No drible, espera o marcador chegar.
      await p.evaluate((x) => { const j = (window as unknown as { __jogo: { palco: { faseAtual: string; sit: { tipo: string } | null; chutar(c: object): void }; loja: { useLoja: { getState(): { tela: string } } } } }).__jogo, l = j.palco; if (j.loja.useLoja.getState().tela === 'jogo' && l.faseAtual === 'mira' && l.sit && l.sit.tipo !== 'drible') l.chutar({ alvoX: x, alvoY: 1.4, forca: 0.6, efeito: 0, contato: 'bom', atrasoContato: 0, cavadinha: false, tempoJogo: 0.3 }); }, r.entre(-3, 3));
      if (alvo === null) { await p.waitForTimeout(900); const tem = await p.evaluate(() => !!document.querySelector('button:not(:disabled), canvas')); if (!tem) { achados.set(`beco sem saída depois de ${trilha.slice(-3).join(' > ')}`, onde); break; } continue; }
      cliques++; trilha.push(alvo); onde = `${nome}: ${trilha.slice(-4).join(' > ')}`; await p.waitForTimeout(60); if (i % 2 === 0) await olhar(p, onde);
      if (await p.evaluate(() => !document.querySelector('#root, #app, body > div')?.children.length)) { achados.set('tela em branco', onde); break; }
    }
  }
  acabou = true;
}))]);
const relato = () => {
for (const [k, v] of achados) console.log(`- ${k}\n    em ${v}`);
console.log(`${feitos} de ${lista.length} momentos (${lista.map((x) => x[0]).join('; ')}), ${cliques} cliques em ${Math.round((Date.now() - INICIO) / 1000)} s, tela de ${W}: ${achados.size ? `${achados.size} achados` : 'nada errado'}`);
};
relato(); setTimeout(() => process.exit(achados.size ? 1 : 0), 4000).unref(); await b.close(); process.exit(achados.size ? 1 : 0);
