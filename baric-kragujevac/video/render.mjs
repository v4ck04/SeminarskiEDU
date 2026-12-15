// Paralelni render: node render.mjs film.html out.mp4 [--workers 4] [--stills 1,2.5s] [--sheet N]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
const args = process.argv.slice(2);
const [pagePath, out] = args;
const opt = n => { const i = args.indexOf(n); return i < 0 ? undefined : args[i + 1]; };
const workers = Number(opt('--workers') || 4);
async function open(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGEERR', e.message));
  await page.goto('file://' + resolve(pagePath) + '?render');
  await page.evaluate(() => window.READY);
  return page;
}
const grab = (page, f, q = .9) => page.evaluate(([f, q]) => { window.draw(f); return document.querySelector('canvas').toDataURL('image/jpeg', q).split(',')[1]; }, [f, q]);
const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
const p0 = await open(browser);
const { FRAMES, FPS, CUES } = await p0.evaluate(() => ({ FRAMES: window.FRAMES, FPS: window.FPS, CUES: window.CUES }));
if (opt('--stills')) {
  for (const v of opt('--stills').split(',')) {
    const f = v.endsWith('s') ? Math.round(parseFloat(v) * FPS) : Number(v);
    const file = `${out}-${String(f).padStart(5, '0')}.jpg`; writeFileSync(file, Buffer.from(await grab(p0, f), 'base64')); console.log(file);
  }
} else if (opt('--sheet')) {
  const every = Number(opt('--sheet')); const from = Number(opt('--from') || 0), to = Number(opt('--to') || FRAMES / FPS);
  const dir = mkdtempSync(join(tmpdir(), 'sh-')); let i = 0;
  for (let t = from + every / 2; t < to; t += every) {
    const f = Math.round(t * FPS);
    const b64 = await p0.evaluate(([f, t]) => { window.draw(f); const s = document.querySelector('canvas'); const c = document.createElement('canvas'); c.width = 480; c.height = 270; const x = c.getContext('2d'); x.drawImage(s, 0, 0, 480, 270); x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(0, 0, 110, 30); x.fillStyle = '#fff'; x.font = '700 20px monospace'; x.fillText(t.toFixed(1) + 's', 6, 22); return c.toDataURL('image/jpeg', .85).split(',')[1]; }, [f, t]);
    writeFileSync(join(dir, `f${String(i++).padStart(4, '0')}.jpg`), Buffer.from(b64, 'base64'));
  }
  const cols = 6; execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', join(dir, 'f%04d.jpg'), '-vf', `tile=${cols}x${Math.ceil(i / cols)}`, '-frames:v', '1', out]);
  console.log(out, i, 'frames');
} else {
  const dir = mkdtempSync(join(tmpdir(), 'rnd-'));
  const chunk = Math.ceil(FRAMES / workers); const t0 = Date.now();
  let done = 0;
  await Promise.all([...Array(workers)].map(async (_, w) => {
    const page = w === 0 ? p0 : await open(browser);
    const a = w * chunk, b = Math.min(FRAMES, a + chunk);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-tune', 'animation', '-pix_fmt', 'yuv420p', join(dir, `c${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < b; f++) {
      const buf = Buffer.from(await grab(page, f, .92), 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++done % 600 === 0) console.log(`${done}/${FRAMES}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }));
  writeFileSync(join(dir, 'list.txt'), [...Array(workers)].map((_, w) => `file '${join(dir, `c${w}.mp4`)}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-c', 'copy', out]);
  writeFileSync(out.replace(/\.mp4$/, '.cues.json'), JSON.stringify(CUES));
  console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
await browser.close();
