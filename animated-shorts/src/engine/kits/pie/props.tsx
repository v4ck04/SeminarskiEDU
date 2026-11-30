// ENGINE kit "pie" (06_pie): Rosa's bakery dressed over the grocery front + the far-side bank. Pies (tin + crust), pie trays,
// chalk slates, the coin tin, a jar of pennies, a dime, eggs / flour / firewood, chains + padlock + notice on the bank doors,
// a falling cigar, a held hat, the big chalk wall (names + coins, revealed row by row).
// Geometries are built ONCE at module level; materials lazily once (canvas needs the DOM). Never build either inside render.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawPlaque} from '../../look/draw';
import {pop, type V3} from '../../core/clock';

const INK = '#241726', CHALK = '"Patrick Hand", "Comic Sans MS", "Archivo Black", sans-serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 16, 10), circ = new THREE.CircleGeometry(1, 24);
const tinG = new THREE.CylinderGeometry(1, 0.8, 1, 24, 1, true), domeG = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const linkG = new THREE.TorusGeometry(0.045, 0.014, 6, 12), eggG = new THREE.SphereGeometry(1, 12, 8), logG = new THREE.CylinderGeometry(1, 1, 1, 9);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const plq = (l: [string, number, string?][], o: Parameters<typeof drawPlaque>[1]) => lookToon({map: drawPlaque(l, o), emissive: '#1a1410'});

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const flour = (() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#b2391f'; g.font = `900 64px Impact, sans-serif`; g.textAlign = 'center'; g.fillText('FLOUR', 128, 150); g.strokeStyle = '#2f6f73'; g.lineWidth = 8; g.strokeRect(30, 80, 196, 100); return lookToon({map: tex(c)}); })();
  return {
    ink: toon(INK), tin: toon('#9aa0aa'), tinD: toon('#6a707a'), crust: toon('#e0a24a'), crustD: toon('#b8742e'), cherry: toon('#b2283a'),
    wood: toon('#8a5a32'), woodD: toon('#5a3a22'), coin: toon('#e9b64a', {emissive: '#3a2a08'}), copper: toon('#c8743a', {emissive: '#2a1206'}), silver: toon('#dfe3ea', {emissive: '#202428'}),
    glass: new THREE.MeshToonMaterial({color: '#bfe0e8', transparent: true, opacity: 0.38, depthWrite: false}), lid: toon('#c8432a'),
    egg: toon('#f8efe0'), straw: toon('#c89a5a'), flour, bark: toon('#6a4428'), cut: toon('#e8c890'), iron: toon('#3a3640'), lock: toon('#c9a24a'),
    cigar: toon('#6a3a1e'), ember: toon('#ff7a2a', {emissive: '#c83a10'}), ash: toon('#b8b0a8'), felt: toon('#1e1e26'), band: toon('#6a6a78'),
    paper: plq([['BANK', 1, '#b2391f'], ['CLOSED', 1.2, '#241726'], ['UNTIL FURTHER NOTICE', 0.5, '#241726']], {w: 512, h: 640, bg: '#fbf3e0', border: '#241726'}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.24, depthWrite: false}),
  };
}
const mats = () => (MM ??= makeMats());

// ---------- pies ----------
export type PieP = {p: V3; s?: number; ry?: number; k?: number};
/** a pie: tin + golden dome crust + slits, diameter ~0.26 m at s = 1; k = pop-in 0..1 */
export const Pie: React.FC<{c: PieP}> = ({c}) => {
  const M = mats(), s = (c.s ?? 1) * pop(c.k ?? 1); if (s <= 0.001) return null;
  return <group position={c.p} rotation={[0, c.ry ?? 0, 0]} scale={s}>
    <mesh geometry={tinG} material={M.tin} position={[0, 0.025, 0]} scale={[0.13, 0.05, 0.13]} castShadow />
    <mesh geometry={cyl} material={M.crustD} position={[0, 0.048, 0]} scale={[0.132, 0.014, 0.132]} />
    <mesh geometry={domeG} material={M.crust} position={[0, 0.05, 0]} scale={[0.122, 0.045, 0.122]} castShadow />
    {[-0.04, 0, 0.04].map((x, i) => <mesh key={i} geometry={box} material={M.cherry} position={[x, 0.094, 0]} rotation={[0, 0.5, 0]} scale={[0.012, 0.004, 0.05]} />)}
  </group>;
};
/** a wooden tray with n pies in two rows */
export const PieTray: React.FC<{p: V3; n: number; ry?: number}> = ({p, n, ry = 0}) => {
  const M = mats(), cols = Math.max(1, Math.ceil(n / 2));
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={box} material={M.wood} position={[0, 0.015, 0]} scale={[cols * 0.3 + 0.08, 0.03, 0.66]} castShadow />
    {Array.from({length: n}, (_, i) => <Pie key={i} c={{p: [-(cols - 1) * 0.15 + Math.floor(i / 2) * 0.3, 0.03, i % 2 ? 0.15 : -0.15]}} />)}
  </group>;
};

// ---------- chalk slate (A-board or counter card); text cached ----------
const slates = new Map<string, THREE.Material>();
const slateMat = (lines: [string, number, string?][]) => { const k = JSON.stringify(lines); let m = slates.get(k);
  if (!m) { m = plq(lines.map(([t, w, c]) => [t, w, c ?? '#f4f0e6']), {w: 640, h: 800, bg: '#2a3a34', border: '#8a5a32', inner: '#5a7a6a'}); slates.set(k, m); } return m; };
export type SlateP = {p: V3; ry?: number; s?: number; lines: [string, number, string?][]; k?: number; legs?: boolean};
/** an A-frame chalk board (legs) or a standing counter card; ~0.62 x 0.78 m at s = 1 */
export const Slate: React.FC<{c: SlateP}> = ({c}) => {
  const M = mats(), s = (c.s ?? 1) * pop(c.k ?? 1); if (s <= 0.001) return null; const legs = c.legs ?? true, y0 = legs ? 0.62 : 0.4;
  return <group position={c.p} rotation={[0, c.ry ?? 0, 0]} scale={s}>
    {legs && <><mesh geometry={circ} material={M.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[0.42, 0.3, 1]} />
      {[-0.3, 0.3].map((x) => <mesh key={x} geometry={box} material={M.woodD} position={[x, 0.5, -0.02]} rotation={[0.12, 0, 0]} scale={[0.05, 1.0, 0.04]} castShadow />)}
      <mesh geometry={box} material={M.woodD} position={[0, 0.5, -0.2]} rotation={[-0.2, 0, 0]} scale={[0.6, 1.0, 0.03]} /></>}
    <mesh geometry={box} material={M.wood} position={[0, y0, 0]} scale={[0.66, 0.82, 0.035]} castShadow />
    <mesh geometry={box} material={slateMat(c.lines)} position={[0, y0, 0.02]} scale={[0.6, 0.76, 0.01]} />
  </group>;
};

// ---------- money ----------
/** the pie tin cash box: n coins (0..80) heaped inside */
export const CoinTin: React.FC<{p: V3; n: number; s?: number}> = ({p, n, s = 1}) => {
  const M = mats(), N = Math.max(0, Math.min(80, Math.round(n)));
  return <group position={p} scale={s}>
    <mesh geometry={circ} material={M.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} scale={0.2} />
    <mesh geometry={tinG} material={M.tin} position={[0, 0.03, 0]} scale={[0.17, 0.06, 0.17]} castShadow />
    <mesh geometry={cyl} material={M.tinD} position={[0, 0.004, 0]} scale={[0.136, 0.006, 0.136]} />
    {Array.from({length: N}, (_, i) => { const a = i * 2.399, r = 0.12 * Math.sqrt((i % 30) / 30), lay = Math.floor(i / 30);
      return <mesh key={i} geometry={cyl} material={i % 5 === 0 ? M.silver : i % 3 ? M.coin : M.copper} position={[Math.cos(a) * r * (1 - lay * 0.3), 0.012 + lay * 0.014 + (1 - r / 0.12) * 0.012, Math.sin(a) * r * (1 - lay * 0.3)]}
        rotation={[((i * 37) % 7) * 0.05, 0, ((i * 13) % 5) * 0.06]} scale={[0.022, 0.004, 0.022]} />; })}
  </group>;
};
/** a glass jar of pennies, fill 0..1 */
export const Jar: React.FC<{p: V3; fill: number; s?: number; tilt?: number}> = ({p, fill, s = 1, tilt = 0}) => {
  const M = mats(), f = Math.max(0.02, Math.min(1, fill));
  return <group position={p} rotation={[0, 0, tilt]} scale={s}>
    <mesh geometry={cyl} material={M.copper} position={[0, 0.11 * f, 0]} scale={[0.068, 0.22 * f, 0.068]} />
    <mesh geometry={cyl} material={M.glass} position={[0, 0.13, 0]} scale={[0.075, 0.26, 0.075]} />
    <mesh geometry={cyl} material={M.lid} position={[0, 0.27, 0]} scale={[0.072, 0.03, 0.072]} castShadow />
  </group>;
};
/** one coin (dime by default); ry/rx tilt; s scale */
export const Coin: React.FC<{p: V3; rx?: number; s?: number; copper?: boolean}> = ({p, rx = 0, s = 1, copper}) =>
  <mesh geometry={cyl} material={copper ? mats().copper : mats().silver} position={p} rotation={[rx, 0, 0]} scale={[0.024 * s, 0.004 * s, 0.024 * s]} castShadow />;

// ---------- barter goods ----------
export const Eggs: React.FC<{p: V3; k?: number}> = ({p, k = 1}) => { const M = mats(), s = pop(k); if (s <= 0.001) return null;
  return <group position={p} scale={s}>
    <mesh geometry={cyl} material={M.straw} position={[0, 0.05, 0]} scale={[0.16, 0.1, 0.16]} castShadow />
    <mesh geometry={box} material={M.straw} position={[0, 0.2, 0]} scale={[0.02, 0.02, 0.3]} />
    {[[-0.06, -0.04], [0.05, -0.05], [0, 0.04], [-0.07, 0.06], [0.08, 0.05], [0.0, -0.0]].map(([x, z], i) => <mesh key={i} geometry={eggG} material={M.egg} position={[x, 0.12 + (i === 5 ? 0.03 : 0), z]} scale={[0.04, 0.052, 0.04]} />)}
  </group>; };
export const Flour: React.FC<{p: V3; k?: number}> = ({p, k = 1}) => { const M = mats(), s = pop(k); if (s <= 0.001) return null;
  return <group position={p} scale={s}>
    <mesh geometry={box} material={M.flour} position={[0, 0.17, 0]} scale={[0.26, 0.34, 0.16]} castShadow />
    <mesh geometry={sph} material={M.egg} position={[0, 0.35, 0]} scale={[0.1, 0.05, 0.07]} />
  </group>; };
export const Firewood: React.FC<{p: V3; k?: number}> = ({p, k = 1}) => { const M = mats(), s = pop(k); if (s <= 0.001) return null;
  const logs: [number, number][] = [[-0.09, 0.045], [0, 0.045], [0.09, 0.045], [-0.045, 0.125], [0.045, 0.125], [0, 0.205]];
  return <group position={p} scale={s}>
    {logs.map(([x, y], i) => <group key={i} position={[x, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh geometry={logG} material={M.bark} scale={[0.045, 0.36, 0.045]} castShadow /><mesh geometry={circ} material={M.cut} position={[0, 0.181, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.04} /></group>)}
    <mesh geometry={box} material={M.ink} position={[0, 0.13, 0]} scale={[0.26, 0.012, 0.02]} />
  </group>; };

// ---------- the bank doors: two crossed chains, padlock, notice (faces -z: far side of the street) ----------
const chainG = (() => { const gs: THREE.BufferGeometry[] = []; const m = new THREE.Matrix4();
  for (let i = 0; i < 18; i++) { const g = linkG.clone(); m.makeRotationY(i % 2 ? Math.PI / 2 : 0).setPosition(0, (i - 8.5) * 0.072, 0); g.applyMatrix4(m); gs.push(g.index ? g.toNonIndexed() : g); }
  let n = 0; for (const g of gs) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of gs) { pos.set(g.attributes.position.array as Float32Array, o * 3); nor.set(g.attributes.normal.array as Float32Array, o * 3); o += g.attributes.position.count; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return r; })();
export const Chains: React.FC<{p: V3; k: number; paper?: number}> = ({p, k, paper = 0}) => { const M = mats(); if (k <= 0) return null; const s = pop(k);
  return <group position={p} rotation={[0, Math.PI, 0]}>
    <group scale={[1, s, 1]}>{[0.62, -0.62].map((a) => <mesh key={a} geometry={chainG} material={M.iron} rotation={[0, 0, a]} position={[0, 0, 0.06]} castShadow />)}</group>
    <group position={[0, -0.05, 0.1]} scale={s}><mesh geometry={box} material={M.lock} scale={[0.14, 0.12, 0.05]} castShadow /><mesh geometry={linkG} material={M.iron} position={[0, 0.08, 0]} scale={1.1} /></group>
    {paper > 0 && <mesh geometry={box} material={M.paper} position={[0.42, 0.25, 0.04]} rotation={[0, 0, 0.06]} scale={[0.32 * pop(paper), 0.4 * pop(paper), 0.006]} />}
  </group>; };

// ---------- the cigar (from the hand to the sidewalk: t 0 = in hand, 1 = on the ground) ----------
export const Cigar: React.FC<{from: V3; to: V3; t: number}> = ({from, to, t}) => { const M = mats(), u = Math.max(0, Math.min(1, t));
  const x = from[0] + (to[0] - from[0]) * u, z = from[2] + (to[2] - from[2]) * u, y = from[1] + (to[1] - from[1]) * u * u + Math.sin(u * Math.PI) * 0.12;
  return <group position={[x, Math.max(to[1], y), z]} rotation={[0, 0, 0.3 + u * 4.2]}>
    <mesh geometry={cyl} material={M.cigar} rotation={[0, 0, Math.PI / 2]} scale={[0.018, 0.16, 0.018]} castShadow />
    <mesh geometry={cyl} material={M.ash} position={[0.085, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.0185, 0.015, 0.0185]} />
    <mesh geometry={sph} material={M.ember} position={[0.094, 0, 0]} scale={0.012} />
  </group>; };

// ---------- a fedora held in the hands (brim vertical, crown toward the body) ----------
export const HeldHat: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const M = mats();
  return <group position={p} rotation={[Math.PI / 2 - 0.25, ry, 0]}>
    <mesh geometry={cyl} material={M.felt} scale={[0.17, 0.012, 0.15]} castShadow />
    <mesh geometry={cyl} material={M.felt} position={[0, -0.06, 0]} scale={[0.1, 0.12, 0.09]} />
    <mesh geometry={cyl} material={M.band} position={[0, -0.02, 0]} scale={[0.102, 0.03, 0.092]} />
  </group>; };

// ---------- the chalk wall: rows of names + coins, revealed 0..n ----------
const NAMES = ['MRS. HALE', 'OKAFOR FARM', 'MISS PRUITT', 'TOMMY B.', 'DOC REYES', 'THE LINDQVISTS', 'WALT (EGGS)', 'FATHER MOLINA', 'JUNE & AL', 'IRA GOLD', 'THE CHENS', 'BIG SAM', 'WIDOW KOWALSKI', 'MAYOR DUNN'];
const AMTS = ['35¢', '$1.10', '50¢', '12¢', '$2.00', '75¢', '6 EGGS', '40¢', '$1.25', '90¢', '$3.00', 'FIREWOOD', '25¢', '$1.50'];
const wallMats: THREE.Material[] = [];
const wallMat = (n: number) => wallMats[n] ??= (() => { const W = 1536, H = 768, c = cv(W, H), g = c.getContext('2d')!;
  g.fillStyle = '#26332e'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 60; i++) g.fillRect((i * 397) % W, (i * 211) % H, 160, 30);
  g.strokeStyle = '#8a5a32'; g.lineWidth = 28; g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = '#f4f0e6'; g.textBaseline = 'middle'; g.font = `700 64px ${CHALK}`; g.textAlign = 'center'; g.fillText('MILLBROOK  ·  WHO PAID', W / 2, 78);
  g.fillRect(120, 118, W - 240, 4); g.font = `700 46px ${CHALK}`;
  for (let i = 0; i < Math.min(n, NAMES.length); i++) { const col = i < 7 ? 0 : 1, row = i % 7, x0 = 90 + col * (W / 2), y = 170 + row * 82;
    g.textAlign = 'left'; g.fillText(NAMES[i], x0, y); g.textAlign = 'right'; g.fillText(AMTS[i], x0 + W / 2 - 160, y); g.fillRect(x0, y + 30, W / 2 - 250, 2); }
  return lookToon({map: tex(c), emissive: '#101814'}); })();
/** the chalk wall behind the counter: w x h m, shows n rows (0..14) */
export const ChalkWall: React.FC<{p: V3; w?: number; h?: number; n: number}> = ({p, w = 3.0, h = 1.5, n}) => {
  const M = mats(), N = Math.max(0, Math.min(14, Math.round(n)));
  return <group position={p}>
    <mesh geometry={box} material={M.woodD} position={[0, 0, -0.03]} scale={[w + 0.12, h + 0.12, 0.04]} />
    <mesh geometry={box} material={wallMat(N)} scale={[w, h, 0.02]} />
    <mesh geometry={box} material={M.wood} position={[0, -h / 2 - 0.04, 0.05]} scale={[w, 0.04, 0.1]} />
  </group>;
};
