import { chromium } from 'playwright';
const url = process.env.URL ?? 'http://localhost:5173';
const out = process.env.OUT ?? 'docs/screenshots';
const sizes = [[1440, 900], [1024, 768], [390, 844]];
const browser = await chromium.launch();
for (const [w, h] of sizes) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/home-${w}.png` });
  await page.click('button[aria-label="Services"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/services-menu-${w}.png` });
  await page.keyboard.press('Escape');
  await page.keyboard.press('Alt+s');
  await page.keyboard.type('s3');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/search-${w}.png` });
  console.log(w, 'errors:', errors);
  await page.close();
}
await browser.close();

