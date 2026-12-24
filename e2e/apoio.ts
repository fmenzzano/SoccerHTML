import type { CDPSession, Page } from '@playwright/test';

export const LEVE = process.env.CI ? '&leve' : '';

/** Gesto de toque de verdade, pelo protocolo do navegador. Coordenadas em fração da tela. */
export async function arrastar(page: Page, cdp: CDPSession, fim: { x: number; y: number }, ms = 170, curva = 0): Promise<void> {
  const { width: w, height: h } = page.viewportSize()!;
  const b = await page.evaluate(() => (window as never as { __jogo: { palco: { bolaNaTela(): { x: number; y: number } } } }).__jogo.palco.bolaNaTela());
  const f = { x: fim.x * w, y: fim.y * h };
  const L = Math.hypot(f.x - b.x, f.y - b.y), nx = -(f.y - b.y) / L, ny = (f.x - b.x) / L;
  const n = 10, t0 = Date.now() / 1000;
  // Carimbos de tempo próprios: a velocidade do gesto não depende da lentidão da máquina de teste.
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x, y: b.y }], timestamp: t0 });
  for (let i = 1; i <= n; i++) {
    const k = i / n, d = Math.sin(Math.PI * k) * curva * L;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: b.x + (f.x - b.x) * k + nx * d, y: b.y + (f.y - b.y) * k + ny * d }], timestamp: t0 + (k * ms) / 1000 });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: t0 + ms / 1000 });
}

export async function fase(page: Page, ...f: string[]): Promise<void> {
  await page.waitForFunction((q) => q.includes((window as never as { __jogo?: { palco: { faseAtual: string } } }).__jogo?.palco.faseAtual ?? ''), f, { timeout: 45_000 });
}
