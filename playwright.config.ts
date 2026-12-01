import { defineConfig, devices } from '@playwright/test';

/**
 * Testes E2E (Playwright). Por padrão sobem o servidor SSR da build de produção
 * (rode `npm run build` antes). Para testar outro endereço (ex.: a Vercel):
 *   BASE_URL=https://claudia-zamberlan.vercel.app npx playwright test
 */
const baseURL = process.env['BASE_URL'] ?? 'http://localhost:4000';

const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const tablet = { viewport: { width: 1024, height: 768 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const desktop = { viewport: { width: 1440, height: 900 } };

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    // Chromium móvel (Android) e WebKit móvel (Safari do iPhone).
    { name: 'chromium-mobile', use: { ...devices['Desktop Chrome'], ...mobile } },
    { name: 'webkit-mobile', use: { ...devices['iPhone 13'], ...mobile } },
    // Tablet: ainda usa o menu (a nav completa só aparece a partir de 1200px).
    { name: 'chromium-tablet', use: { ...devices['Desktop Chrome'], ...tablet } },
    { name: 'webkit-tablet', use: { ...devices['iPad (gen 7) landscape'], ...tablet } },
    // Desktop: nav completa no header (sem botão de menu).
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], ...desktop } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'], ...desktop } },
  ],
  webServer: process.env['BASE_URL']
    ? undefined
    : {
        command: 'npm run serve:ssr:claudia-zamberlan',
        url: 'http://localhost:4000',
        // Sem isso o SSR do Angular recusa o host "localhost" e cai para CSR.
        env: { NG_ALLOWED_HOSTS: 'localhost' },
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
