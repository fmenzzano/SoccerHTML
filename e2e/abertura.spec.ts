import { expect, test } from '@playwright/test';
import { APP } from '../src/config/app';

test('página abre com título, Open Graph e manifesto', async ({ page, request }) => {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto('./');
  await expect(page).toHaveTitle(APP.nome);
  const img = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(img).toMatch(/^https:\/\//);
  const m = await request.get('manifest.webmanifest');
  expect((await m.json()).name).toBe(APP.nome);
  await expect(page.locator('#carga')).toHaveCount(0);
  expect(erros).toEqual([]);
});
