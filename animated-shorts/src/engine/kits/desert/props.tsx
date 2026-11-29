// ENGINE kit "desert" (05_umbrellas): a dust town dressed over the downtown block: sand street with cracks, umbrellas
// (open / closed, black / white / half-painted), tumbleweed, water pump, station sign, bus stop, thermometer, week board,
// paint bucket, a heap of umbrellas, a store sign over the grocery front. Flat toon materials, painted canvas textures.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawPlaque} from '../../look/draw';
import {pop, type V3} from '../../core/clock';
import {CURB_N, CURB_F} from '../downtown/townData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10), circ = new THREE.CircleGeometry(1, 28);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const plq = (l: [string, number, string?][], o: Parameters<typeof drawPlaque>[1]) => lookToon({map: drawPlaque(l, o), emissive: '#1a1410'});

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const sand = (() => { const c = cv(512, 512), g = c.getContext('2d')!, r = R(7); g.fillStyle = '#d9b47a'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2500; i++) { g.fillStyle = r() > 0.5 ? 'rgba(140,90,40,.18)' : 'rgba(255,240,200,.22)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); }
    g.strokeStyle = 'rgba(90,55,25,.55)'; g.lineWidth = 3;   // cracks
    for (let k = 0; k < 14; k++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
    return tex(c, [24, 3]); })();
  const thermo = (v: number) => { const c = cv(160, 512), g = c.getContext('2d')!; g.fillStyle = '#f4ead6'; g.fillRect(0, 0, 160, 512); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 150, 502);
    g.fillStyle = INK; g.font = `900 30px ${FONT}`; g.textAlign = 'center'; g.fillText('°F', 80, 48); for (let k = 0; k <= 6; k++) { g.fillRect(100, 90 + k * 52, 26, 5); g.font = `900 20px ${FONT}`; g.fillText(String(120 - k * 20), 54, 98 + k * 52); }
    g.fillStyle = '#fbf3e0'; g.fillRect(70, 80, 22, 340); g.strokeRect(70, 80, 22, 340); const top = 80 + 340 * (1 - v); g.fillStyle = '#d83a2a'; g.fillRect(72, top, 18, 420 - top); g.beginPath(); g.arc(81, 450, 34, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); return lookToon({map: tex(c), emissive: '#151010'}); };
  return {
    sand: lookToon({map: sand}), ink: toon(INK), wood: toon('#8a5a32'), woodD: toon('#5a3a22'), iron: toon('#2e2a33'), red: toon('#c8432a'), rust: toon('#a8582a'),
    black: toon('#26232b'), white: toon('#f8f4ea'), handle: toon('#7a4a22'), weed: new THREE.MeshToonMaterial({color: '#a8783a', wireframe: true}), weedS: toon('#8a5a28'),
    paint: toon('#fbf3e0'), bucket: toon('#8a8a98'), bench: toon('#7a5a3a'),
    station: plq([['LAST RAIN', 1, '#b2391f'], ['1928', 1.4, '#241726']], {w: 768, h: 512, bg: '#f2e3c0', border: '#241726', inner: '#b2391f'}),
    town: plq([['DRY CREEK', 1.2, '#f6e7b4'], ['POP. 312', 0.8, '#f2b234']], {w: 1024, h: 512, bg: '#5a3a22', border: '#f2b234', rivets: true}),
    bus: plq([['BUS', 1, '#fbf3e0']], {w: 512, h: 256, bg: '#2a5f9a', border: '#fbf3e0'}),
    sale: plq([['50% OFF', 1, '#fbf3e0']], {w: 768, h: 320, bg: '#c8432a', border: '#fbf3e0'}),
    thermo: [60, 80, 95, 112].map((d) => thermo(d / 120)),
    weeks: [1, 2].map((n) => plq([['WEEK ' + n, 1, '#241726'], ['SALES: 0', 0.7, '#b2391f']], {w: 768, h: 512, bg: '#fbf3e0', border: '#241726'})),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.24, depthWrite: false}),
  };
}
const mats = () => (MM ??= makeMats());
const signs = new Map<string, THREE.Material>();
export const shopSignMat = (t: string, sub: string, bg: string, fg: string) => { const k = t + sub + bg; let m = signs.get(k);
  if (!m) { m = plq([[t, 3, fg], [sub, 0.9, '#f2b234']], {w: 1024, h: 288, bg, border: fg, inner: INK, rivets: true}); signs.set(k, m); } return m; };

/** the sand street (covers the asphalt between the curbs) */
export const SandStreet: React.FC = () => <mesh geometry={plane} material={mats().sand} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, (CURB_N + CURB_F) / 2]} scale={[160, CURB_F - CURB_N, 1]} receiveShadow />;

/** a sign board over the grocery front (store.tsx draws GROCERY at (0, 3.7, 4.235)) */
export const FrontSign: React.FC<{mat: THREE.Material; x?: number; z?: number; w?: number}> = ({mat, x = 0, z = 4.27, w = 3.75}) => <group position={[x, 3.7, z]}>
  <mesh geometry={box} material={mats().ink} position={[0, 0, -0.01]} scale={[w + 0.2, 1.06, 0.04]} /><mesh geometry={box} material={mat} scale={[w, 0.94, 0.05]} /></group>;

/** umbrella: open 0 (closed, furled) .. 1 (open); color 0 = black .. 1 = white (paint) ; canopy centre at the top of the shaft */
export type UmbrellaP = {p: V3; open?: number; white?: number; tilt?: number; ry?: number; s?: number; h?: number};
const cMats = new Map<number, THREE.Material>();
const canopyMat = (w: number) => { const k = Math.round(w * 10); let m = cMats.get(k); if (!m) { m = toon('#' + new THREE.Color('#26232b').lerp(new THREE.Color('#f8f4ea'), k / 10).getHexString(), {side: THREE.DoubleSide}); cMats.set(k, m); } return m; };
const canopyG = new THREE.ConeGeometry(1, 0.42, 8, 1, true);
// geometries are built ONCE (a new geometry per render leaks GPU memory: the browser loses WebGL and frames go black)
const handleG = new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), weedG = new THREE.IcosahedronGeometry(0.28, 1), weedRingG = new THREE.TorusGeometry(0.26, 0.012, 4, 14);
export const Umbrella: React.FC<{u: UmbrellaP}> = ({u}) => {
  const M = mats(), o = u.open ?? 1, s = u.s ?? 1, h = u.h ?? 1.0, r = 0.055 + 0.645 * o;
  return <group position={u.p} rotation={[0, u.ry ?? 0, u.tilt ?? 0]} scale={s}>
    <mesh geometry={cyl} material={M.iron} position={[0, h / 2, 0]} scale={[0.012, h, 0.012]} castShadow />
    <mesh geometry={handleG} material={M.handle} position={[0.05, 0.0, 0]} rotation={[0, 0, Math.PI]} />
    <mesh geometry={canopyG} material={canopyMat(u.white ?? 0)} position={[0, h - 0.06 - (1 - o) * 0.22, 0]} scale={[r, 0.6 + 0.75 * (1 - o), r]} castShadow />
    <mesh geometry={sph} material={M.iron} position={[0, h + 0.17, 0]} scale={0.022} />
  </group>;
};
/** a heap of umbrellas (n of them, black / white) */
export const UmbrellaHeap: React.FC<{p: V3; n?: number; white?: number; k?: number}> = ({p, n = 40, white = 0, k = 1}) => {
  if (k <= 0) return null; const r = R(11);
  return <group position={p} scale={pop(k)}>{Array.from({length: n}, (_, i) => { const a = r() * 6.28, d = r() * 0.9 * Math.sqrt(i / n + 0.05), y = 0.08 + (1 - d) * 0.55 * r();
    return <Umbrella key={i} u={{p: [Math.cos(a) * d * 1.3, y, Math.sin(a) * d], open: 0, white, tilt: 1.35 + r() * 0.3, ry: a, h: 0.9}} />; })}</group>;
};
export const Tumbleweed: React.FC<{p: V3; t: number}> = ({p, t}) => { const M = mats();
  return <group position={[p[0] + t * 1.8, p[1] + 0.25 + Math.abs(Math.sin(t * 5)) * 0.18, p[2]]} rotation={[0, 0, -t * 6]}>
    <mesh geometry={weedG} material={M.weed} />{[0, 1, 2].map((i) => <mesh key={i} geometry={weedRingG} material={M.weedS} rotation={[i * 1.1, i * 0.7, i * 1.9]} />)}</group>; };
export const Pump: React.FC<{p: V3; dust?: number}> = ({p, dust = 0}) => { const M = mats();
  return <group position={p}><mesh geometry={circ} material={M.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={0.4} />
    <mesh geometry={cyl} material={M.rust} position={[0, 0.5, 0]} scale={[0.09, 1.0, 0.09]} castShadow /><mesh geometry={cyl} material={M.rust} position={[0.14, 0.82, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.04, 0.3, 0.04]} />
    <mesh geometry={box} material={M.iron} position={[-0.18, 1.08, 0]} rotation={[0, 0, 0.5]} scale={[0.4, 0.04, 0.04]} castShadow /><mesh geometry={box} material={M.wood} position={[0, 0.08, 0]} scale={[0.5, 0.16, 0.5]} />
    {dust > 0 && Array.from({length: 6}, (_, i) => <mesh key={i} geometry={sph} material={M.sand} position={[0.3 + i * 0.05, 0.74 - dust * 0.5 * ((i % 3) + 1) / 3, (i % 2) * 0.04]} scale={0.03 + (i % 3) * 0.01} />)}</group>; };
export const Board: React.FC<{p: V3; kind: 'station' | 'town' | 'bus' | 'sale' | 'week1' | 'week2'; ry?: number; s?: number; k?: number; post?: boolean}> = ({p, kind, ry = 0, s = 1, k = 1, post = true}) => {
  if (k <= 0) return null; const M = mats(), m = kind === 'week1' ? M.weeks[0] : kind === 'week2' ? M.weeks[1] : (M as any)[kind], w = kind === 'bus' ? 0.6 : kind === 'sale' ? 1.0 : 1.3, h = kind === 'bus' ? 0.3 : kind === 'sale' ? 0.42 : 0.85;
  return <group position={p} rotation={[0, ry, 0]} scale={s * pop(k)}>
    {post && <mesh geometry={box} material={M.woodD} position={[0, -h / 2 - 0.6, -0.04]} scale={[0.1, 1.2 + h, 0.08]} castShadow />}
    <mesh geometry={box} material={M.ink} position={[0, 0, -0.01]} scale={[w + 0.08, h + 0.08, 0.04]} /><mesh geometry={box} material={m} scale={[w, h, 0.05]} castShadow /></group>;
};
export const Thermometer: React.FC<{p: V3; level: number; ry?: number}> = ({p, level, ry = 0}) => { const M = mats();
  return <group position={p} rotation={[0, ry, 0]}><mesh geometry={box} material={M.thermo[Math.min(3, Math.max(0, level))]} scale={[0.3, 0.95, 0.04]} castShadow /></group>; };
export const BusBench: React.FC<{p: V3}> = ({p}) => { const M = mats();
  return <group position={p}><mesh geometry={box} material={M.bench} position={[0, 0.42, 0]} scale={[1.4, 0.06, 0.4]} castShadow /><mesh geometry={box} material={M.bench} position={[0, 0.7, -0.18]} scale={[1.4, 0.4, 0.05]} castShadow />
    {[-0.6, 0.6].map((x) => <mesh key={x} geometry={box} material={M.iron} position={[x, 0.21, 0]} scale={[0.06, 0.42, 0.36]} />)}</group>; };
export const PaintBucket: React.FC<{p: V3}> = ({p}) => { const M = mats();
  return <group position={p}><mesh geometry={cyl} material={M.bucket} position={[0, 0.14, 0]} scale={[0.14, 0.28, 0.14]} castShadow /><mesh geometry={cyl} material={M.paint} position={[0, 0.27, 0]} scale={[0.13, 0.02, 0.13]} />
    <mesh geometry={box} material={M.wood} position={[0.05, 0.36, 0]} rotation={[0, 0, -0.4]} scale={[0.025, 0.3, 0.025]} /></group>; };
export const Chair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const M = mats();
  return <group position={p} rotation={[0, ry, 0]}><mesh geometry={box} material={M.wood} position={[0, 0.45, 0]} scale={[0.42, 0.04, 0.4]} castShadow /><mesh geometry={box} material={M.wood} position={[0, 0.72, -0.19]} scale={[0.42, 0.5, 0.04]} castShadow />
    {[[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].map(([a, b], i) => <mesh key={i} geometry={box} material={M.woodD} position={[a, 0.22, b]} scale={[0.03, 0.45, 0.03]} />)}</group>; };
