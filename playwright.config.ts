import { defineConfig } from '@playwright/test';
const gl = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  workers: 2,
  use: { baseURL: 'http://localhost:4173/SoccerHTML/', hasTouch: true, isMobile: true, launchOptions: gl, locale: 'pt-BR' },
  projects: [
    { name: '390x844', use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } },
    { name: '360x740', use: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2 } },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/SoccerHTML/', reuseExistingServer: !process.env.CI },
});
