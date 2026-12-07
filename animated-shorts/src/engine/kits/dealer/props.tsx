// ENGINE kit "dealer" (13_coins): STERLING MOTORS, a 1934 car showroom (interior at DEAL = (0,0,-450)). Polished tile floor, three display
// cars, a glass-topped sales desk, the manager's office door, a wall clock (hands driven by `hours`), tall windows + the street door on
// the left wall (sky: day / night / morning, door swing + a morning light beam). Props: the janitor's tin bucket (tilt pours a cascade
// of coins), a pile of coins on the glass, loose coins on the floor, coin stacks that grow while they are counted, a coffee cup that
// drops and shatters, a briefcase, the gold MANAGER plaque + keys, the manager's lapel badge. Geometries module-level; materials and
// canvas textures built lazily (gates run in node, no document there).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {type V3} from '../../core/clock';
import {Car} from '../downtown/street';

export const DEAL: V3 = [0, 0, -450];
const [DX, , DZ] = DEAL;
export const DESK: V3 = [DX + 0.6, 0, DZ + 0.0];          // glass desk centre (floor)
export const DESK_Y = 0.52;                                 // glass top height
export const DOOR: V3 = [DX - 6, 0, DZ + 1.8];              // street door (left wall, hinge at z - 0.6)
export const OFFICE: V3 = [DX + 1.7, 0, DZ - 3.6];          // manager's office door (back wall)
export const CLOCK: V3 = [DX - 2.6, 2.45, DZ - 3.52];
export const DEAL_CARS: {p: V3; ry: number; col: string}[] = [
  {p: [DX - 3.7, 0, DZ - 1.5], ry: 0.35, col: '#a8302a'}, {p: [DX + 4.4, 0, DZ - 1.4], ry: -0.4, col: '#e8dcc0'}];

const INK = '#241726', SERIF = 'Georgia, "Times New Roman", serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), sph = new THREE.SphereGeometry(1, 14, 10), plane = new THREE.PlaneGeometry(1, 1);
const coinG = new THREE.CylinderGeometry(0.025, 0.025, 0.007, 14), bucketG = new THREE.CylinderGeometry(0.15, 0.11, 0.26, 20, 1, true), bucketB = new THREE.CircleGeometry(0.11, 20);
const torus = new THREE.TorusGeometry(1, 0.08, 6, 20, Math.PI), ring = new THREE.TorusGeometry(1, 0.15, 6, 16), clockG = new THREE.CircleGeometry(0.3, 28);
const cupG = new THREE.CylinderGeometry(0.045, 0.036, 0.07, 14), puddleG = new THREE.CircleGeometry(1, 20), shardG = new THREE.CylinderGeometry(0.03, 0.03, 0.02, 5, 1, false, 0, 2);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const cl = (x: number) => Math.max(0, Math.min(1, x));

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const label = (txt: string, w: number, h: number, bg: string, fg: string, font: string, border?: string) => { const c = cv(w, h), g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = h * 0.08; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; g.fillText(txt, w / 2, h / 2 + h * 0.04); return lookToon({map: tex(c), emissive: '#201808'}); };
  const floor = cv(256, 256), fg = floor.getContext('2d')!; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { fg.fillStyle = (x + y) % 2 ? '#e9dcc0' : '#c8644a'; fg.fillRect(x * 64, y * 64, 64, 64); }
  fg.strokeStyle = 'rgba(80,50,30,.35)'; fg.lineWidth = 2; for (let i = 0; i <= 4; i++) { fg.beginPath(); fg.moveTo(i * 64, 0); fg.lineTo(i * 64, 256); fg.moveTo(0, i * 64); fg.lineTo(256, i * 64); fg.stroke(); }
  const wall = cv(256, 256), wg = wall.getContext('2d')!; wg.fillStyle = '#efe3c4'; wg.fillRect(0, 0, 256, 256); wg.fillStyle = '#e6d6b2'; for (let x = 0; x < 256; x += 32) wg.fillRect(x, 0, 14, 256);
  const stack = cv(64, 64), sg = stack.getContext('2d')!; sg.fillStyle = '#d9a84a'; sg.fillRect(0, 0, 64, 64); sg.fillStyle = '#9a6a1e'; for (let y = 0; y < 64; y += 8) sg.fillRect(0, y, 64, 2);
  const stackS = cv(64, 64), ss = stackS.getContext('2d')!; ss.fillStyle = '#c8ccd4'; ss.fillRect(0, 0, 64, 64); ss.fillStyle = '#7a808a'; for (let y = 0; y < 64; y += 8) ss.fillRect(0, y, 64, 2);
  const clock = cv(256, 256), cg = clock.getContext('2d')!; cg.fillStyle = '#f8f4ea'; cg.beginPath(); cg.arc(128, 128, 124, 0, 7); cg.fill(); cg.strokeStyle = INK; cg.lineWidth = 12; cg.stroke();
  cg.fillStyle = INK; cg.font = `700 30px ${SERIF}`; cg.textAlign = 'center'; cg.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; cg.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); }
  const paper = cv(128, 160), pg = paper.getContext('2d')!; pg.fillStyle = '#fbf7ec'; pg.fillRect(0, 0, 128, 160); pg.fillStyle = INK; pg.font = `700 16px ${SERIF}`; pg.textAlign = 'center'; pg.fillText('BILL OF SALE', 64, 24);
  pg.fillStyle = '#9a9488'; for (let y = 40; y < 130; y += 12) pg.fillRect(14, y, 100, 3); pg.strokeStyle = '#2a4a8a'; pg.lineWidth = 2; pg.beginPath(); pg.moveTo(60, 146); pg.bezierCurveTo(80, 130, 90, 156, 112, 140); pg.stroke();
  return {
    ink: toon(INK), floor: lookToon({map: tex(floor, [6, 6])}), wall: lookToon({map: tex(wall, [6, 2])}), wains: toon('#3a5a4a'), trim: toon('#2a3a30'), wood: toon('#7a4a2a'), woodD: toon('#4a2e1e'),
    ceiling: toon('#f4ead6', {emissive: '#5a5040'}), lamp: toon('#fff0c8', {emissive: '#c0a060'}), chrome: toon('#c8ccd4', {emissive: '#202428'}), chromeD: toon('#6a707a'),
    glass: new THREE.MeshBasicMaterial({color: '#bfe2ea', transparent: true, opacity: 0.38, depthWrite: false}), glassEdge: toon('#8ac4d0', {emissive: '#183a40'}),
    gold: toon('#e2b04a', {emissive: '#4a3208'}), silver: toon('#d0d4dc', {emissive: '#2a2e34'}), copper: toon('#c87a3a', {emissive: '#3a1e08'}),
    stack: lookToon({map: tex(stack, [1, 3]), emissive: '#3a2808'}), stackS: lookToon({map: tex(stackS, [1, 3]), emissive: '#22262c'}),
    tin: toon('#9aa2ac', {side: THREE.DoubleSide}), tinD: toon('#5a626c', {side: THREE.DoubleSide}),
    sky: {day: new THREE.MeshBasicMaterial({color: '#bfe0f2'}), night: new THREE.MeshBasicMaterial({color: '#1c2448'}), morning: new THREE.MeshBasicMaterial({color: '#ffe0a8'})},
    beam: new THREE.MeshBasicMaterial({color: '#fff0c0', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide}),
    sign: label('STERLING MOTORS', 1024, 160, '#23463a', '#e8c060', `900 104px ${SERIF}`, '#e8c060'),
    poster: label('NEW 1934 MODELS', 512, 128, '#c8202a', '#fbf0d8', `900 62px ${SERIF}`, '#fbf0d8'),
    nameplate: label('MANAGER', 256, 64, '#e2b04a', INK, `900 40px ${SERIF}`, '#7a5a1a'),
    clock: lookToon({map: tex(clock)}), cup: toon('#f8f6f0'), coffee: toon('#5a3420'), puddle: new THREE.MeshBasicMaterial({color: '#5a3420', transparent: true, opacity: 0.85, depthWrite: false}),
    leather: toon('#6a3a22'), leatherD: toon('#3a2014'), paper: lookToon({map: tex(paper), emissive: '#2a2820'}), manila: toon('#e8c880'),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.2, depthWrite: false}),
  };
}
export const dealerMats = () => (MM ??= makeMats());
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

export type Sky = 'day' | 'night' | 'morning';
/** the showroom. hours = clock time (hands), door = street door swing 0..1, sky = what the windows show */
export const DealerSet: React.FC<{hours: number; door?: number; sky?: Sky}> = ({hours, door = 0, sky = 'day'}) => { const M = dealerMats(), X = DX, Z = DZ, S = M.sky[sky];
  const ha = -(hours % 12) / 12 * Math.PI * 2, ma = -(hours % 1) * Math.PI * 2;
  return <group>
    {M_([X, -0.05, Z + 2.2], [12.2, 0.1, 11.8], M.floor)}{M_([X, 3.65, Z + 2.2], [12.2, 0.1, 11.8], M.ceiling, box, [0, 0, 0], false)}
    {/* back wall: wainscot, the gilt sign, the office door with its MANAGER plate, a poster */}
    {M_([X, 1.8, Z - 3.65], [12.2, 3.6, 0.12], M.wall, box, [0, 0, 0], false)}{M_([X, 0.45, Z - 3.58], [12.2, 0.9, 0.04], M.wains, box, [0, 0, 0], false)}{M_([X, 0.92, Z - 3.56], [12.2, 0.06, 0.05], M.trim, box, [0, 0, 0], false)}
    {M_([X - 0.6, 3.0, Z - 3.57], [4.6, 0.72, 0.05], M.sign, box, [0, 0, 0], false)}
    {M_([OFFICE[0], 1.15, Z - 3.56], [1.0, 2.3, 0.06], M.wood, box, [0, 0, 0], false)}{M_([OFFICE[0], 1.55, Z - 3.52], [0.7, 0.8, 0.02], M.glassEdge, box, [0, 0, 0], false)}
    {M_([OFFICE[0], 2.02, Z - 3.51], [0.6, 0.15, 0.02], M.nameplate, box, [0, 0, 0], false)}{M_([OFFICE[0] + 0.36, 1.1, Z - 3.5], [0.05, 0.05, 0.05], M.gold, sph, [0, 0, 0], false)}
    {M_([X + 4.4, 2.5, Z - 3.57], [2.2, 0.55, 0.03], M.poster, box, [0, 0, 0], false)}
    {/* wall clock */}
    <mesh geometry={clockG} material={M.clock} position={CLOCK} />
    {M_([CLOCK[0], CLOCK[1], CLOCK[2] + 0.01], [0.018, 0.16, 0.006], M.ink, box, [0, 0, ha], false)}{M_([CLOCK[0], CLOCK[1], CLOCK[2] + 0.015], [0.012, 0.24, 0.006], M.ink, box, [0, 0, ma], false)}
    {/* left wall: two tall windows + the street door */}
    {M_([X - 6.05, 1.8, Z + 2.2], [0.12, 3.6, 11.8], M.wall, box, [0, 0, 0], false)}{M_([X - 5.98, 0.45, Z + 2.2], [0.04, 0.9, 11.8], M.wains, box, [0, 0, 0], false)}
    {[[-1.6, 2.4], [4.6, 2.6]].map(([zc, w]) => <group key={zc}>{M_([X - 5.97, 2.0, Z + zc], [0.02, 1.9, w], S, box, [0, 0, 0], false)}
      {M_([X - 5.95, 2.0, Z + zc], [0.04, 1.95, 0.06], M.woodD, box, [0, 0, 0], false)}{M_([X - 5.95, 2.0, Z + zc], [0.04, 0.06, w], M.woodD, box, [0, 0, 0], false)}
      {M_([X - 5.95, 1.02, Z + zc], [0.1, 0.06, w + 0.1], M.woodD, box, [0, 0, 0], false)}{M_([X - 5.95, 2.98, Z + zc], [0.1, 0.06, w + 0.1], M.woodD, box, [0, 0, 0], false)}</group>)}
    {M_([X - 5.98, 1.2, DOOR[2]], [0.02, 2.4, 1.2], S, box, [0, 0, 0], false)}
    <group position={[X - 5.94, 0, DOOR[2] - 0.6]} rotation={[0, -door * 1.4, 0]}>{M_([0, 1.2, 0.6], [0.06, 2.4, 1.2], M.wood)}{M_([0.01, 1.55, 0.6], [0.05, 1.2, 0.8], S, box, [0, 0, 0], false)}{M_([0.05, 1.1, 1.05], [0.05, 0.05, 0.05], M.gold, sph, [0, 0, 0], false)}</group>
    {door > 0.05 && sky === 'morning' && <mesh geometry={plane} material={M.beam} position={[X - 4.6, 0.015, DOOR[2] + 0.3]} rotation={[-Math.PI / 2, 0, 0.25]} scale={[3.2 * door, 1.3, 1]} />}
    {/* right wall */}
    {M_([X + 6.05, 1.8, Z + 2.2], [0.12, 3.6, 11.8], M.wall, box, [0, 0, 0], false)}{M_([X + 5.98, 0.45, Z + 2.2], [0.04, 0.9, 11.8], M.wains, box, [0, 0, 0], false)}
    {/* ceiling lamps */}
    {[[-3, -1], [3, -1], [-3, 3], [3, 3]].map(([x, z]) => <group key={x + '_' + z}>{M_([X + x, 3.35, Z + z], [0.01, 0.6, 0.01], M.ink, cyl, [0, 0, 0], false)}{M_([X + x, 3.02, Z + z], [0.13, 0.13, 0.13], M.lamp, sph, [0, 0, 0], false)}</group>)}
    {/* display cars on low platforms */}
    {DEAL_CARS.map((c, i) => <group key={i}>{M_([c.p[0], 0.03, c.p[2]], [2.6, 0.06, 2.6], M.chromeD, cyl, [0, 0, 0], false)}<Car c={{p: [c.p[0], 0.06, c.p[2]], ry: c.ry, col: c.col}} /></group>)}
    <GlassDesk p={DESK} />
  </group>; };

/** the sales desk: glass top on chrome legs, a blotter, a pen stand */
export const GlassDesk: React.FC<{p: V3}> = ({p}) => { const M = dealerMats();
  return <group position={p}>
    {[[-0.68, -0.32], [0.68, -0.32], [-0.68, 0.32], [0.68, 0.32]].map(([x, z], i) => M_([x, DESK_Y / 2, z], [0.025, DESK_Y, 0.025], M.chrome, cyl))}
    {M_([0, DESK_Y - 0.06, 0], [1.4, 0.025, 0.025], M.chrome, box)}
    <mesh geometry={box} material={M.glass} position={[0, DESK_Y, 0]} scale={[1.52, 0.03, 0.78]} />
    {M_([0, DESK_Y + 0.017, 0.395], [1.52, 0.004, 0.01], M.glassEdge, box, [0, 0, 0], false)}
    {M_([0.45, DESK_Y + 0.02, -0.2], [0.4, 0.006, 0.28], M.leatherD)}{M_([0.62, DESK_Y + 0.06, -0.28], [0.03, 0.09, 0.03], M.chromeD, cyl)}
  </group>; };

/** the janitor's tin bucket; tilt 0..1 tips it over toward +x (pouring); hold = it hangs from the hand (handle up) */
export const Bucket: React.FC<{p: V3; tilt?: number; full?: number}> = ({p, tilt = 0, full = 1}) => { const M = dealerMats();
  return <group position={p} rotation={[0, 0, -tilt * 2.0]}>
    <mesh geometry={bucketG} material={M.tin} position={[0, 0.13, 0]} castShadow /><mesh geometry={bucketB} material={M.tinD} position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    {M_([0, 0.26, 0], [0.152, 0.012, 0.152], M.tinD, cyl)}<mesh geometry={torus} material={M.chromeD} position={[0, 0.26, 0]} scale={0.15} />
    {full > 0.02 && M_([0, 0.24 - (1 - full) * 0.2, 0], [0.142, 0.02, 0.142], M.gold, cyl, [0, 0, 0], false)}
  </group>; };

/** coins pouring from a lip point onto a surface: u = 0..1 overall progress; spread around `at` (radius r); some roll off to the floor */
export const CoinPour: React.FC<{lip: V3; at: V3; u: number; n?: number; r?: number; roll?: V3}> = ({lip, at, u, n = 46, r = 0.36, roll}) => { const M = dealerMats(), rnd = R(7);
  const mats = [M.gold, M.silver, M.copper, M.silver];
  return <>{Array.from({length: n}, (_, i) => {
    const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, t0 = (i / n) * 0.55, k = cl((u - t0) / 0.35), rolls = roll && i % 8 === 3;
    if (k <= 0) return null;
    const land: V3 = [at[0] + Math.cos(a) * d * 1.3, at[1] + 0.006 + (i % 5) * 0.004 * (1 - d / r), at[2] + Math.sin(a) * d * 0.7];
    let x = lip[0] + (land[0] - lip[0]) * k, z = lip[2] + (land[2] - lip[2]) * k, y = lip[1] + (land[1] - lip[1]) * k * k + Math.sin(k * Math.PI) * 0.05;
    let rx = k < 1 ? i + k * 9 : 0, rz = k < 1 ? k * 7 : (i % 3) * 0.2;
    if (rolls && u > t0 + 0.35) { const v = cl((u - t0 - 0.35) / 0.5), end: V3 = [roll![0] + (i % 3) * 0.25, 0.034, roll![2] + (i % 2) * 0.2];
      x = land[0] + (end[0] - land[0]) * v; z = land[2] + (end[2] - land[2]) * v; y = v < 0.4 ? land[1] : land[1] + (end[1] - land[1]) * Math.min(1, (v - 0.4) / 0.3); rx = Math.PI / 2; rz = v * 20; }
    return <mesh key={i} geometry={coinG} material={mats[i % 4]} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow />; })}</>; };

/** a heap of coins on the glass (k = 0..1 how much is left) */
export const CoinHeap: React.FC<{at: V3; k?: number; n?: number; r?: number}> = ({at, k = 1, n = 60, r = 0.34}) => { const M = dealerMats(), rnd = R(11), mats = [M.gold, M.silver, M.copper, M.silver];
  return <>{Array.from({length: Math.round(n * k)}, (_, i) => { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, h = (1 - d / r) * 0.05 * rnd();
    return <mesh key={i} geometry={coinG} material={mats[i % 4]} position={[at[0] + Math.cos(a) * d * 1.3, at[1] + 0.006 + h, at[2] + Math.sin(a) * d * 0.7]} rotation={[rnd() * 0.4, 0, rnd() * 0.4]} />; })}</>; };

/** loose coins on the floor around c (k = 0..1 how many are still loose) */
export const FloorCoins: React.FC<{c: V3; k?: number; n?: number; r?: number}> = ({c, k = 1, n = 40, r = 0.7}) => { const M = dealerMats(), rnd = R(23), mats = [M.gold, M.silver, M.copper, M.silver];
  return <>{Array.from({length: Math.round(n * k)}, (_, i) => { const a = rnd() * 6.28, d = 0.15 + rnd() * r;
    return <mesh key={i} geometry={coinG} material={mats[i % 4]} position={[c[0] + Math.cos(a) * d * 1.2, 0.006, c[2] + Math.sin(a) * d * 0.6]} rotation={[0, rnd() * 3, 0]} />; })}</>; };

/** neat stacks of counted coins in rows in front of c; k = 0..1 counting progress (stacks appear + grow left to right) */
export const CoinStacks: React.FC<{c: V3; k: number; n?: number}> = ({c, k, n = 14}) => { const M = dealerMats();
  return <>{Array.from({length: n}, (_, i) => { const row = i % 2, col = Math.floor(i / 2), g = cl(k * n * 1.1 - i * 0.9), h = 0.03 + 0.11 * g * (0.7 + ((i * 37) % 10) / 30);
    if (g <= 0) return null;
    return <mesh key={i} geometry={cyl} material={i % 3 === 1 ? M.stackS : M.stack} position={[c[0] + (col - (n / 4)) * 0.1, h / 2, c[2] + row * 0.11]} scale={[0.034, h, 0.034]} castShadow />; })}</>; };

/** coffee cup: held at p; drop 0..1 = falling; past 1 it lies shattered with a puddle */
export const Cup: React.FC<{p: V3; drop?: number}> = ({p, drop = 0}) => { const M = dealerMats();
  if (drop < 1) { const y = p[1] - (p[1] - 0.04) * drop * drop;
    return <group position={[p[0] + drop * 0.12, y, p[2] + drop * 0.05]} rotation={[0, 0, drop * 2.4]}>
      <mesh geometry={cupG} material={M.cup} castShadow /><mesh geometry={cyl} material={M.coffee} position={[0, 0.03, 0]} scale={[0.04, 0.004, 0.04]} />
      <mesh geometry={ring} material={M.cup} position={[0.055, 0, 0]} scale={0.022} /></group>; }
  const s = Math.min(1, (drop - 1) * 3 + 0.4), q: V3 = [p[0] + 0.12, 0, p[2] + 0.05];
  return <group position={q}>
    <mesh geometry={puddleG} material={M.puddle} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.22 * s, 0.13 * s, 1]} />
    {[[-0.08, 0.02, 0.4], [0.07, -0.03, 2.1], [0.02, 0.06, 4], [-0.03, -0.05, 5.2]].map(([x, z, r], i) => <mesh key={i} geometry={shardG} material={M.cup} position={[x * (0.6 + s * 0.6), 0.012, z]} rotation={[0, r, 0.3]} castShadow />)}
  </group>; };

/** briefcase (hanging from a hand at p, or lying open on a surface when open > 0) */
export const Briefcase: React.FC<{p: V3; open?: number; ry?: number}> = ({p, open = 0, ry = 0}) => { const M = dealerMats();
  if (open <= 0) return <group position={p} rotation={[0, ry, 0]}>{M_([0, -0.14, 0], [0.34, 0.24, 0.07], M.leather)}{M_([0, -0.005, 0], [0.1, 0.03, 0.02], M.leatherD)}{M_([0, -0.03, 0.037], [0.3, 0.01, 0.004], M.gold, box, [0, 0, 0], false)}</group>;
  return <group position={p} rotation={[0, ry, 0]}>{M_([0, 0.035, 0], [0.34, 0.07, 0.24], M.leather)}
    <group position={[0, 0.07, -0.12]} rotation={[-open * 1.7, 0, 0]}>{M_([0, 0.0, 0.12], [0.34, 0.02, 0.24], M.leather)}</group>
    {open > 0.5 && <mesh geometry={plane} material={M.paper} position={[0.02, 0.072, 0.02]} rotation={[-Math.PI / 2, 0, 0.1]} scale={[0.2, 0.25, 1]} />}</group>; };

/** a manila folder held flat at p (or lying on a surface) */
export const Folder: React.FC<{p: V3; r?: V3}> = ({p, r = [0, 0, 0]}) => M_(p, [0.24, 0.3, 0.015], dealerMats().manila, box, r);

/** the gold MANAGER plaque + a ring of keys, at p (held out / handed over) */
export const Plaque: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => { const M = dealerMats();
  return <group position={p} scale={s}>{M_([0, 0, 0], [0.3, 0.075, 0.02], M.nameplate)}
    <mesh geometry={ring} material={M.gold} position={[0.2, -0.06, 0.01]} scale={0.035} />{M_([0.23, -0.11, 0.01], [0.015, 0.07, 0.006], M.gold)}{M_([0.19, -0.115, 0.01], [0.015, 0.06, 0.006], M.chrome)}</group>; };

/** the small lapel badge (MANAGER) on a suit, at p (facing the camera yaw) */
export const Badge: React.FC<{p: V3; cam: THREE.Vector3}> = ({p, cam}) => { const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]);
  return <group position={p} rotation={[0, yaw, 0]}>{M_([0, 0, 0], [0.13, 0.035, 0.008], dealerMats().nameplate, box, [0, 0, 0], false)}</group>; };
