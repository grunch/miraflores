import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser = await chromium.launch({headless: true, args: ['--no-sandbox']});
try {
  const page = await browser.newPage({viewport: {width: 1540, height: 1040}});
  const errores = [];
  page.on('pageerror', e => errores.push(e.message));
  await page.goto(`${process.env.VISOR_URL ?? 'http://localhost:5185'}/capitolio.html`);
  await page.waitForFunction(() => window.estudioCapitolio?.edificio);
  await mkdir('docs/capturas/capitolio-laterales', {recursive: true});
  for (const anio of [1889, 1911, 1936, 1958]) {
    await page.click(`[data-anio="${anio}"]`);
    for (const lado of [-1, 1]) {
      await page.click(`[data-vista="${lado < 0 ? 'oeste' : 'este'}"]`);
      await page.screenshot({path: `docs/capturas/capitolio-laterales/${anio}-${lado < 0 ? 'oeste' : 'este'}.png`});
    }
  }
  assert.deepEqual(errores, []);
  console.log('Ambos laterales renderizados en las cuatro épocas del Capitolio sin errores.');
} finally { await browser.close(); }
