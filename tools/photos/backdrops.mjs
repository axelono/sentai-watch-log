// Takes the pictures behind the crew's photos (assets/photos/) of the real hangar: every stage, on an ordinary day, at
// Christmas, in October and at New Year, without the robot (js/photo-art.js draws that with the parts it had) and without any
// numbers. Run it again after a change to the hangar: serve the repository on some port, then, in a folder with playwright-core
// and @sparticuz/chromium, node backdrops.mjs http://127.0.0.1:8123/ OUT, and turn each PNG into WebP (640 by 480, quality 62).
import chromium from '@sparticuz/chromium';
import { chromium as playwright } from 'playwright-core';
import { writeFileSync } from 'node:fs';

const [, , site, out, only = ''] = process.argv, SIZES = [1, 8, 18, 28, 38], DAYS = { plain: '2026-11-20T12:00', xmas: '2026-12-20T12:00', spooky: '2026-10-25T12:00', year: '2026-12-31T17:00' };
const browser = await playwright.launch({ executablePath: await chromium.executablePath(), args: chromium.args.filter(a => !/single-process|no-zygote/.test(a)), headless: true });
for (const [day, date] of Object.entries(DAYS)) for (const [stage, size] of SIZES.entries()) {
  if (only && !only.split(',').includes(`${day}-${stage}`)) continue; const context = await browser.newContext({ viewport: { width: 1700, height: 950 } });
  await context.addInitScript(() => { for (const y of [2026, 2027]) localStorage.setItem('sentai-hq:new-year', y); const write = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (!/^\d+\s*(\/\s*\d+)?$/.test(String(t).trim()) && !/PARTS|TO LAUNCH|INSTALLED/i.test(t)) write.call(this, t, ...a); }; });
  const page = await context.newPage(); await page.goto(`${site}?hangar=${size}&date=${date}`); await page.waitForFunction(() => document.documentElement.dataset.base === 'open', null, { timeout: 60000 }); await page.evaluate(() => document.querySelector('.bay').scrollIntoView()); await page.waitForTimeout(2500);
  // the cut: 4 by 3 round the robot's place, clear of the lift and the outside
  const url = await page.evaluate(() => { const from = document.querySelector('.bay').closest('[data-floor]').querySelector('canvas.room'), pic = document.createElement('canvas'), g = pic.getContext('2d'); pic.width = 640; pic.height = 480; g.imageSmoothingQuality = 'high'; g.filter = 'blur(1.2px)'; g.drawImage(from, 198, 96, 872, 654, 0, 0, 640, 480); return pic.toDataURL('image/png'); });
  writeFileSync(`${out}/${day}-${stage}.png`, Buffer.from(url.split(',')[1], 'base64')); await context.close();
}
await browser.close();
