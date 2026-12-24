// «Simular una incidencia»: recorre sus cuatro pasos y siempre deja la sala como estaba.
import { test, expect, type Page } from '@playwright/test';

const btn = (page: Page) => page.locator('[data-incident]');
const scene = (page: Page) => page.locator('.scene-svg');

test('recorre alerta → diagnóstico → arreglo → resuelto y termina limpia', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await btn(page).click();
  await expect(page.locator('.inc-hud')).toContainText('Simulación'); // siempre rotulada como simulación
  for (const [id, title, ms] of [['alert', 'La web no responde', 4500], ['diag', 'Busco la causa', 5000], ['fix', 'Lo arreglo', 4500], ['ok', 'Servicio restaurado', 6500]] as const) {
    await expect(scene(page)).toHaveAttribute('data-inc', id);
    await expect(page.locator('.inc-title')).toHaveText(title);
    await expect(page.locator('.inc-live')).toContainText(title); // lectores de pantalla
    await page.clock.runFor(ms);
  }
  await expect(scene(page)).not.toHaveAttribute('data-inc');
  await expect(page.locator('.inc-hud')).not.toHaveClass(/is-on/);
  await expect(btn(page)).toHaveText('Repetir simulación');
});

test('se puede detener en cualquier momento, con teclado', async ({ page }) => {
  await page.goto('/');
  await btn(page).focus();
  await page.keyboard.press('Enter');
  await expect(btn(page)).toHaveText('Detener simulación');
  await page.keyboard.press('Enter');
  await expect(scene(page)).not.toHaveAttribute('data-inc');
  await expect(btn(page)).toHaveText('Simular una incidencia');
});

test('abrir una hoja, leer el CV o cambiar de idioma la detiene', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await btn(page).click();
  await page.locator('.app[data-open="infra"]').click();
  await expect(scene(page)).not.toHaveAttribute('data-inc');
  // La ficha se abre con una transición: sin esperar, Escape puede llegar antes.
  await expect(page.locator('#panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).toBeHidden();
  await btn(page).click();
  await page.locator('#lang-toggle').click();
  await expect(scene(page)).not.toHaveAttribute('data-inc');
  await expect(btn(page)).toHaveText('Simulate an incident');
  await btn(page).click();
  await expect(page.locator('.inc-title')).toHaveText('The website is down');
  await page.locator('.product-head [data-read]').click();
  await page.clock.runFor(30000);
  await expect(scene(page)).not.toHaveAttribute('data-inc'); // sin temporizadores huérfanos
});

test('con movimiento reducido cuenta lo mismo sin animaciones', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await btn(page).click();
  await page.waitForTimeout(400);
  await expect(page.locator('.inc-title')).toHaveText('La web no responde');
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
});

test('móvil: el rótulo no tapa la sala ni crea scroll horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await btn(page).click();
  const stage = (await page.locator('.stage').boundingBox())!;
  const hud = (await page.locator('.inc-hud').boundingBox())!;
  expect(hud.y).toBeGreaterThanOrEqual(stage.y + stage.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
