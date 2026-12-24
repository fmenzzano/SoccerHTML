import { defineConfig } from '@playwright/test';
// No CI não há placa de vídeo: desenho por software e cena leve (ver LEVE em e2e/apoio.ts).
const gl = process.env.CI
  ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
  : { channel: 'msedge', args: ['--ignore-gpu-blocklist', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] };
export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  workers: process.env.CI ? 2 : 3,
  fullyParallel: true,
  use: { baseURL: 'http://localhost:4173/SoccerHTML/', hasTouch: true, isMobile: true, launchOptions: gl, locale: 'pt-BR' },
  projects: [
    { name: '390x844', use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } },
    { name: '360x740', use: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 } },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/SoccerHTML/', reuseExistingServer: !process.env.CI },
});
