import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';

/**
 * Menu do header (mobile/tablet) e navegação (desktop).
 * Seletores neutros de propósito (funcionam antes e depois da refatoração do menu):
 * - botão: o <button> do header com aria-controls;
 * - painel: o diálogo modal apontado por esse aria-controls.
 */

const isDesktop = (info: TestInfo) => info.project.name.endsWith('-desktop');

async function openHome(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'load' });
  // networkidle pode nunca acontecer no WebKit (vídeos decorativos fazem requisições por trechos):
  // espera até 10s e segue.
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
  // Hidratação concluída: o ScrollAnimationService marca o <html> ao iniciar (só no navegador).
  await expect(page.locator('html')).toHaveClass(/anim-booted/, { timeout: 15_000 });
}

/** Visível E inteiro dentro da tela (toBeVisible() não detecta elemento fora da viewport). */
async function expectOnScreen(page: Page, el: Locator): Promise<void> {
  await expect(el).toBeVisible();
  const box = await el.boundingBox();
  const vp = page.viewportSize()!;
  expect(box, 'elemento sem caixa de layout').not.toBeNull();
  expect(box!.x, 'saiu pela esquerda').toBeGreaterThanOrEqual(0);
  expect(box!.y, 'saiu por cima').toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width, 'saiu pela direita').toBeLessThanOrEqual(vp.width + 0.5);
  expect(box!.y + box!.height, 'saiu por baixo').toBeLessThanOrEqual(vp.height + 0.5);
  // O que está por cima do centro do elemento é ele mesmo (ou um filho): nada o cobre.
  const covered = await el.evaluate((node) => {
    const r = node.getBoundingClientRect();
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return top ? !(node === top || node.contains(top)) : true;
  });
  expect(covered, 'outro elemento cobre este').toBe(false);
}

function menuButton(page: Page): Locator {
  return page.locator('header button[aria-controls]');
}

async function menuPanel(page: Page): Promise<Locator> {
  const id = await menuButton(page).getAttribute('aria-controls');
  return page.locator(`#${id}`);
}

test.describe('menu (mobile e tablet)', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(isDesktop(info), 'no desktop a navegação fica no header, sem botão de menu');
    await openHome(page);
  });

  test('abre, mostra os links e fecha pelo botão e pelo Esc', async ({ page }, info) => {
    const button = menuButton(page);
    const panel = await menuPanel(page);

    // Fechado
    await expectOnScreen(page, button);
    await expect(button).toContainText(/menu/i);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    await page.screenshot({ path: info.outputPath('1-fechado.png') });

    // Abre
    await button.click();
    await page.waitForTimeout(900); // fim da transição de entrada (só para o print)
    await page.screenshot({ path: info.outputPath('2-apos-clique.png') });

    await expect(panel).toBeVisible();
    const firstLink = panel.getByRole('link').first();
    await expectOnScreen(page, firstLink);
    await expectOnScreen(page, button);
    await expect(button).toContainText(/fechar/i);
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    // Fecha pelo botão
    await button.click();
    await expect(panel).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toContainText(/menu/i);
    await expectOnScreen(page, button);

    // Abre e fecha várias vezes seguidas
    for (let i = 0; i < 3; i++) {
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'false');
    }

    // Fecha pelo Esc
    await button.click();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });

  test('clicar num link fecha o menu e rola até a seção', async ({ page }) => {
    const button = menuButton(page);
    const panel = await menuPanel(page);

    await button.click();
    await expect(panel).toBeVisible();
    await panel.getByRole('link', { name: 'Pilares' }).click();

    await expect(panel).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    const headerH = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
    await expect
      .poll(() => page.evaluate(() => document.getElementById('pilares')!.getBoundingClientRect().top), { timeout: 6000 })
      .toBeGreaterThan(-2);
    await expect
      .poll(() => page.evaluate(() => document.getElementById('pilares')!.getBoundingClientRect().top), { timeout: 6000 })
      .toBeLessThan(headerH + 8);
  });

  test('funciona também depois de rolar até o meio da página', async ({ page }, info) => {
    await page.evaluate(() => document.getElementById('sobre')!.scrollIntoView());
    await page.waitForTimeout(800);
    const button = menuButton(page);
    const panel = await menuPanel(page);
    await expectOnScreen(page, button);
    await button.click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: info.outputPath('3-aberto-no-meio.png') });
    await expect(panel).toBeVisible();
    await expectOnScreen(page, panel.getByRole('link').first());
    await expectOnScreen(page, button);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });
});

test.describe('menu: casos de borda', () => {
  test.beforeEach(async ({}, info) => {
    test.skip(isDesktop(info), 'no desktop a navegação fica no header, sem botão de menu');
  });

  test('com prefers-reduced-motion: abre e fecha na hora', async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openHome(page);
    const button = menuButton(page);
    const panel = await menuPanel(page);
    await button.click();
    await expect(panel).toBeVisible({ timeout: 500 });
    await expectOnScreen(page, panel.getByRole('link').first());
    await page.screenshot({ path: info.outputPath('4-reduced-motion.png') });
    await button.click();
    await expect(panel).toBeHidden({ timeout: 500 });
  });

  test('logo após carregar (antes da intro terminar)', async ({ page }, info) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const button = menuButton(page);
    const panel = await menuPanel(page);
    // Espera só a hidratação (o (click) do Angular precisa estar ligado), não a intro.
    await page.waitForFunction(() => !!(window as unknown as { ng?: unknown }).ng || document.documentElement.classList.contains('anim-booted'), null, { timeout: 15_000 }).catch(() => undefined);
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();
    await page.waitForTimeout(900);
    await page.screenshot({ path: info.outputPath('5-logo-apos-carregar.png') });
    await expectOnScreen(page, panel.getByRole('link').first());
    await expectOnScreen(page, button);
  });
});

test.describe('navegação (desktop)', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(!isDesktop(info), 'só desktop');
    await openHome(page);
  });

  test('links do header visíveis e clicáveis; sem botão de menu', async ({ page }, info) => {
    await expect(menuButton(page)).toBeHidden();
    const nav = page.getByRole('navigation', { name: 'Principal' });
    const link = nav.getByRole('link', { name: 'Pilares' });
    await expectOnScreen(page, link);
    await page.screenshot({ path: info.outputPath('desktop.png') });
    await link.click();
    await expect
      .poll(() => page.evaluate(() => document.getElementById('pilares')!.getBoundingClientRect().top), { timeout: 6000 })
      .toBeLessThan(120);
  });
});
