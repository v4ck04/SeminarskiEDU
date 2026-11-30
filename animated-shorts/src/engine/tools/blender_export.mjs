// ENGINE tool: export a video's 3D scene for Blender (blender/render_blender.py renders it).
// usage: VIDEO=<id> node src/engine/tools/blender_export.mjs [outdir=out/blender/<id>] [from=0] [to=end]
//   writes  <out>/scene/geoms.jsonl  materials.json  textures/*.png  frames.jsonl  info.json  (+ the soundtrack)
//   (set BROWSER=/path/to/chrome-headless-shell if Remotion cannot download its own browser)
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition, openBrowser} from '@remotion/renderer';
import http from 'http'; import path from 'path'; import fs from 'fs'; import os from 'os';
const v = process.env.VIDEO || '01_example';
const [outArg, from = '0', to] = process.argv.slice(2);
const out = path.resolve(outArg || path.join('out', 'blender', v)), sc = path.join(out, 'scene');
fs.mkdirSync(path.join(sc, 'textures'), {recursive: true});
const geomF = fs.createWriteStream(path.join(sc, 'geoms.jsonl'), {flags: 'w'}), frameF = fs.createWriteStream(path.join(sc, 'frames.jsonl'), {flags: 'w'});
const materials = {}; let nFrames = 0, nGeo = 0, nTex = 0;
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'POST') { res.end('ok'); return; }
  const chunks = []; req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    try {
      const d = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      for (const g of d.geoms) { geomF.write(JSON.stringify(g) + '\n'); nGeo++; }
      for (const t of d.textures) { fs.writeFileSync(path.join(sc, 'textures', t.k + '.png'), Buffer.from(t.png, 'base64')); nTex++; }
      for (const m of d.materials) materials[m.k] = m;
      frameF.write(JSON.stringify(d.frame) + '\n'); nFrames++;
      if (nFrames % 60 === 0) console.log(`frame ${d.frame.f}  (${nFrames} frames, ${nGeo} geometries, ${nTex} textures, ${Object.keys(materials).length} materials)`);
    } catch (e) { console.error('bad post', e.message); }
    res.end('ok');
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;
console.log('bundling', v, '...');
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve('src/videos', v)}}})});
const gl = process.env.GL || (process.platform === 'win32' ? 'angle' : 'swangle');
const browser = await openBrowser('chrome', {browserExecutable: process.env.BROWSER ?? null, chromiumOptions: {gl}});
const inputProps = {mode: 'dump', dumpUrl: url};
const comp = await selectComposition({serveUrl, id: 'BlenderDump', inputProps, puppeteerInstance: browser});
const end = to ? +to : comp.durationInFrames - 1;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bdump-'));
await renderFrames({composition: comp, serveUrl, inputProps, outputDir: tmp, imageFormat: 'jpeg', jpegQuality: 30, concurrency: 1, frameRange: [+from, end],
  puppeteerInstance: browser, chromiumOptions: {gl}, onStart: () => console.log(`exporting frames ${from}-${end} ...`), onFrameUpdate: () => {}});
await browser.close({silent: true});
await new Promise((r) => setTimeout(r, 500));
fs.writeFileSync(path.join(sc, 'materials.json'), JSON.stringify(materials));
fs.writeFileSync(path.join(sc, 'info.json'), JSON.stringify({video: v, fps: 30, width: 1080, height: 1920, from: +from, to: end, frames: nFrames}));
await new Promise((r) => geomF.end(r)); await new Promise((r) => frameF.end(r)); server.close(); fs.rmSync(tmp, {recursive: true, force: true});
for (const a of ['soundtrack.wav', 'voice.wav']) { const p = path.resolve('public', v, a); if (fs.existsSync(p)) { fs.copyFileSync(p, path.join(out, 'audio.wav')); break; } }
console.log(`done: ${nFrames} frames, ${nGeo} geometries, ${nTex} textures, ${Object.keys(materials).length} materials -> ${out}`);
