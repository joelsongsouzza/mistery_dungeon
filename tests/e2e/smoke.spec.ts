import { expect, type Page, test } from '@playwright/test';

const SHOTS = '.superpowers/sdd/2026-12-31-plano-1-andar-e-lutar';
const SIZES = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 720 } };

const turn = (page: Page) => page.locator('#turn').getAttribute('data-turn');

/** Botões e mapa dentro da janela, e o mapa sem nada por cima. */
async function expectFits(page: Page): Promise<void> {
  const { width, height } = page.viewportSize()!;
  const map = (await page.locator('#map').boundingBox())!;
  const canvas = page.locator('#map canvas');
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBe(map.width);
  await expect.poll(async () => (await canvas.boundingBox())?.height).toBe(map.height);
  expect(map.width).toBeGreaterThanOrEqual(300);
  expect(map.height).toBeGreaterThanOrEqual(300);

  const parts = ['#map', '#status', '#log', '#buttons button'];
  for (const part of await page.locator(parts.join(', ')).all()) {
    const box = (await part.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
  }
  for (const part of await page.locator('#status, #log, #buttons button').all()) {
    const box = (await part.boundingBox())!;
    const apart =
      box.x >= map.x + map.width || box.y >= map.y + map.height || box.y + box.height <= map.y;
    expect(apart).toBe(true);
  }
  // Nenhum texto de botão cortado.
  for (const b of await page.locator('#buttons button').all()) {
    expect(await b.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  }
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

for (const [name, size] of Object.entries(SIZES)) {
  test.describe(name, () => {
    test.use({ viewport: size, locale: 'pt-BR' });

    test('carrega, cabe na tela (também girada) e espaço passa 1 turno', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto('/');
      await expect(page.locator('#map canvas')).toBeVisible();
      await expectFits(page);
      await expect(page.locator('#hp')).toHaveText('PV 12/12');
      await expect(page.locator('#secondWind')).toBeDisabled();

      // A cena desenha o mapa depois do primeiro quadro.
      await page.waitForTimeout(500);
      await page.keyboard.press('Space');
      expect(await turn(page)).toBe('1');
      await page.screenshot({ path: `${SHOTS}/shot-${name}.png` });

      await page.setViewportSize({ width: size.height, height: size.width });
      await expectFits(page);
      await page.setViewportSize(size);
      await expectFits(page);
      expect(errors).toEqual([]);
    });

    test('créditos, idioma e novo jogo', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: 'Créditos' }).click();
      await expect(page.locator('#credits')).toBeVisible();
      await expect(page.locator('#credits')).toContainText('System Reference Document 5.2.1');
      await expect(page.locator('#credits')).toContainText('unofficial Fan Content');
      // Com os créditos abertos, o teclado não joga.
      await page.keyboard.press('x');
      await expect(page.locator('#log li')).toHaveCount(0);
      await page.screenshot({ path: `test-results/credits-${name}.png` });
      await page.getByRole('button', { name: 'Fechar' }).click();

      await page.getByRole('button', { name: 'English' }).click();
      await expect(page.locator('#hp')).toHaveText('HP 12/12');
      await page.waitForTimeout(500);
      await page.keyboard.press('Space');
      expect(await turn(page)).toBe('1');
      // Com a partida em andamento, pede confirmação: recusar mantém o jogo.
      let asked = '';
      page.once('dialog', (dialog) => {
        asked = dialog.message();
        void dialog.dismiss();
      });
      await page.getByRole('button', { name: 'New game' }).click();
      expect(asked).toContain('Start a new game?');
      expect(await turn(page)).toBe('1');
      page.once('dialog', (dialog) => void dialog.accept());
      await page.getByRole('button', { name: 'New game' }).click();
      expect(await turn(page)).toBe('0');
    });
  });
}

test.describe('toque', () => {
  test.use({ viewport: SIZES.phone, hasTouch: true, isMobile: true, locale: 'fr-FR' });

  test('um toque no herói é um turno só; outro idioma abre em inglês', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hp')).toHaveText('HP 12/12');
    await page.waitForTimeout(500);
    // A câmera segue o herói: ele fica no meio do mapa.
    const map = (await page.locator('#map').boundingBox())!;
    await page.touchscreen.tap(map.x + map.width / 2, map.y + map.height / 2);
    await page.waitForTimeout(300);
    expect(await turn(page)).toBe('1');
    await page.waitForTimeout(600);
    await page.getByRole('button', { name: 'Attack' }).tap();
    await page.waitForTimeout(300);
    expect(await turn(page)).toBe('2');
  });
});

test('créditos abrem no topo em tela pequena', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/');
  await page.locator('#openCredits').click();
  const dialog = page.locator('#credits');
  expect(await dialog.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  expect(await dialog.evaluate((e) => e.scrollTop)).toBe(0);
  await expect(page.locator('#creditsTitle')).toBeInViewport();
});

test('tecla segurada não acumula turnos', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#map canvas')).toBeVisible();
  await page.waitForTimeout(500);
  await page.keyboard.down('Space');
  // Um segundo `down` sem `up` chega com `repeat: true`.
  await page.keyboard.down('Space');
  await page.keyboard.down('Space');
  await page.keyboard.up('Space');
  expect(await turn(page)).toBe('1');
});

test('teclas durante a animação são descartadas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#map canvas')).toBeVisible();
  await page.waitForTimeout(500);
  // O herói começa no meio de uma sala de pelo menos 3x3: dá para andar para os lados.
  await page.evaluate(() => {
    for (const key of ['d', 'a', 'a']) window.dispatchEvent(new KeyboardEvent('keydown', { key }));
  });
  expect(await turn(page)).toBe('1');
  await page.waitForTimeout(300);
  await page.keyboard.press('a');
  expect(await turn(page)).toBe('2');
});
