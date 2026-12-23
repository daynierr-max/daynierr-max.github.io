// Captura las webs reales de los proyectos para «Vista previa» (WebP ligero en public/projects/).
// Uso: node scripts/shots.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SHOTS = [['algarrobo', 'https://algarroboadultdaycare.com/']];
const browser = await chromium.launch();
for (const [id, url] of SHOTS) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 748 } });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(4000); // animaciones de entrada
  const png = (await page.screenshot()).toString('base64');
  const blank = await browser.newPage();
  const webp = await blank.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = 800;
    c.height = 440;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, 800, 440);
    return c.toDataURL('image/webp', 0.82).split(',')[1];
  }, png);
  writeFileSync(`public/projects/${id}.webp`, Buffer.from(webp, 'base64'));
  console.log(`${id}.webp · ${(webp.length * 0.75 / 1024).toFixed(0)} KB`);
}
await browser.close();
