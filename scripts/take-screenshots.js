import { chromium } from 'playwright';
import { createServer } from 'http';
import serveHandler from 'serve-handler';
import { mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(__dirname, '..');
const gameDir = join(repoRoot, 'game');
const screenshotsDir = join(repoRoot, 'screenshots');

mkdirSync(screenshotsDir, { recursive: true });

// Start local static server
const server = createServer((req, res) => {
  return serveHandler(req, res, { public: gameDir });
});

server.listen(8910, async () => {
  console.log('Static server running on http://localhost:8910');

  try {
    const browser = await chromium.launch({
      executablePath: '/root/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome',
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--headless=new',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--window-size=1280,800'
      ]
    });

    const page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });

    console.log('Navigating to game...');
    await page.goto('http://localhost:8910/index.html');
    await page.waitForTimeout(2000);

    // 1. Title / Overworld start shot
    console.log('Taking 1-title.jpg...');
    await page.screenshot({ path: join(screenshotsDir, '1-title.jpg'), type: 'jpeg', quality: 90 });

    // 2. World exploration shot (move character a bit)
    console.log('Taking 2-world.jpg...');
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(800);
    await page.keyboard.up('KeyD');
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(600);
    await page.keyboard.up('KeyS');
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(screenshotsDir, '2-world.jpg'), type: 'jpeg', quality: 90 });

    // 3. Vehicle shot (mount horse or boat - press E)
    console.log('Taking 3-vehicle.jpg...');
    await page.keyboard.press('KeyE'); // mount horse
    await page.waitForTimeout(600);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(800);
    await page.keyboard.up('KeyW');
    await page.screenshot({ path: join(screenshotsDir, '3-vehicle.jpg'), type: 'jpeg', quality: 90 });

    // 4. Map shot (press M)
    console.log('Taking 4-map.jpg...');
    await page.keyboard.press('KeyM');
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(screenshotsDir, '4-map.jpg'), type: 'jpeg', quality: 90 });

    await browser.close();
    console.log('All screenshots captured successfully.');
  } catch (err) {
    console.error('Error taking screenshots:', err);
  } finally {
    server.close();
  }
});
