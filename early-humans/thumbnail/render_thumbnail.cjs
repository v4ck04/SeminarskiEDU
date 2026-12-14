// node render_thumbnail.cjs  -> thumbnail.jpg (1920x1080) and thumbnail_1280.jpg
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  await p.goto('file://' + __dirname + '/thumbnail.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: __dirname + '/thumbnail.jpg', type: 'jpeg', quality: 92 });
  await b.close();
})();
