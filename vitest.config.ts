import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { // Vários testes jogam milhares de partidas; o servidor do GitHub é mais lento que o computador de casa.
    testTimeout: 30_000, include: ['tests/**/*.test.ts'] } });
