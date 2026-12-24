/** Imagem de compartilhamento (1200x630), tirada do próprio jogo. Rode com `npm run dev` ou `preview` no ar: tsx scripts/og.ts URL */
import { chromium } from '@playwright/test';
import { fase } from '../e2e/apoio';
const url = process.argv[2] ?? 'http://localhost:4173/SoccerHTML/';
const nav = await chromium.launch({ channel: 'msedge', args: ['--ignore-gpu-blocklist', '--enable-gpu'] });
const p = await nav.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto(`${url}?teste=1&fixa`);
await fase(p, 'mira');
await p.addStyleTag({ content: `.moldura{max-width:none!important;width:1200px!important;height:630px!important;border-radius:0!important;box-shadow:none!important}
.moldura>*:not(.palco):not(.og){display:none!important}
.og{position:absolute;left:0;bottom:0;font:800 104px/0.95 var(--fonte)}.og b{display:block;background:var(--sol);color:var(--tinta);padding:10px 34px 16px 44px;width:max-content}.og span{display:block;width:max-content;background:var(--noite);font-size:46px;padding:14px 30px 16px 44px}` });
await p.evaluate(`Object.assign(window.__jogo.T.camera, { golLargura: 0.4, bolaAltura: 0.16, golAltura: 0.6, altura: 1.5 }); window.__jogo.loja.comecarTreino('falta')`);
await fase(p, 'mira');
await p.evaluate(`(() => { const d = document.createElement('div'); d.className = 'og'; d.innerHTML = '<b>Camisa 10</b><span>Põe o dedo na bola e bate</span>'; document.querySelector('.moldura').append(d); })()`);
await p.waitForTimeout(800);
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 82 });
await nav.close();
