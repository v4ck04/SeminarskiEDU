// ENGINE tool: final mp4 from the Blender frames + the 2D overlay (captions / HUD / popups) + the audio.
// usage: VIDEO=<id> node src/engine/tools/blender_finish.mjs   ->  out/blender/<id>/final.mp4
// needs: out/blender/<id>/frames/f00000.png ... (Blender) and out/blender/<id>/overlay/element-0000.png ... (npm run overlay)
import {spawnSync} from 'child_process'; import path from 'path'; import fs from 'fs';
const v = process.env.VIDEO || '01_example', D = path.join('out', 'blender', v);
const fr = path.join(D, 'frames'), ov = path.join(D, 'overlay'), au = path.join(D, 'audio.wav'), out = path.join(D, 'final.mp4');
if (!fs.existsSync(fr)) { console.error('no Blender frames in', fr); process.exit(1); }
const nF = fs.readdirSync(fr).filter((f) => f.endsWith('.png')).length;
const ovs = fs.existsSync(ov) ? fs.readdirSync(ov).filter((f) => f.endsWith('.png')).sort() : [];
console.log(`${nF} Blender frames, ${ovs.length} overlay frames`);
const args = ['remotion', 'ffmpeg', '-y', '-framerate', '30', '-i', path.join(fr, 'f%05d.png')];
let filt = '[0:v]scale=1080:1920:flags=lanczos[b]', last = '[b]';
if (ovs.length) { const pat = ovs[0].replace(/\d+(?=\.png$)/, (d) => `%0${d.length}d`); args.push('-framerate', '30', '-i', path.join(ov, pat)); filt += ';[b][1:v]overlay=0:0:format=auto[o]'; last = '[o]'; }
const ai = ovs.length ? 2 : 1;
if (fs.existsSync(au)) args.push('-i', au);
args.push('-filter_complex', filt, '-map', last);
if (fs.existsSync(au)) args.push('-map', `${ai}:a`, '-c:a', 'aac', '-b:a', '256k');
args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', '-shortest', out);
const r = spawnSync('npx', args, {stdio: 'inherit', shell: process.platform === 'win32'});
if (r.status === 0) console.log('done ->', out); else process.exit(r.status ?? 1);
