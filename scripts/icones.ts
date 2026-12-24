/** Gera os PNGs do PWA a partir de public/icon.svg. */
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
const svg = readFileSync('public/icon.svg', 'utf8');
const nav = await chromium.launch();
for (const t of [192, 512]) {
  const p = await nav.newPage({ viewport: { width: t, height: t } });
  await p.setContent(`<style>*{margin:0}svg{display:block;width:${t}px;height:${t}px}</style>${svg}`);
  await p.screenshot({ path: `public/icon-${t}.png` });
}
await nav.close();
