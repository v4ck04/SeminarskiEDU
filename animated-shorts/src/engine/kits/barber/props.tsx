// ENGINE kit "barber" (12_chair): Gus's one-chair shop = the BARBER SHOP unit (x -20..-14.6, near side); the Royal Salon = the far-side
// DEPARTMENT STORE unit (x -18.5..-12), straight across the street. Interiors: GUS_SHOP (0,0,-350), ROYAL (0,0,-400).
// Props: the barber chair (pedestal, leather seat top 0.47, back, arms, footrest), the customer's cape (hides the seated body so a sitter
// reads as a real seated person), scissors + comb + falling clippings, wooden kitchen chairs for the sidewalk line, a checkers table,
// the striped barber pole, wall mirrors, shelves of tonic bottles, a door bell. Geometries + materials built ONCE.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {type V3} from '../../core/clock';

export const GUS_SHOP: V3 = [0, 0, -350];
export const ROYAL: V3 = [0, 0, -400];
export const SEAT_Y = 0.47;
const INK = '#241726', HAND = '"Patrick Hand", "Comic Sans MS", cursive', SERIF = 'Georgia, "Times New Roman", serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 20), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 16, 12);
const clockG = new THREE.CircleGeometry(0.22, 24), shadeG = new THREE.ConeGeometry(0.28, 0.24, 18, 1, true), shadeR = new THREE.ConeGeometry(0.22, 0.2, 16, 1, true);
const capeG = new THREE.CylinderGeometry(0.11, 0.34, 1, 24, 1, true), capeTop = new THREE.CircleGeometry(0.11, 20), torus = new THREE.TorusGeometry(1, 0.18, 8, 20);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const pat = (w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, rep?: [number, number], seed = 3, o: THREE.MeshToonMaterialParameters = {}) => { const c = cv(w, h); f(c.getContext('2d')!, R(seed)); return lookToon({map: tex(c, rep), ...o}); };
  const pole = cv(128, 256), pg = pole.getContext('2d')!; pg.fillStyle = '#fbf6ec'; pg.fillRect(0, 0, 128, 256);
  for (let i = -4; i < 8; i++) { pg.fillStyle = i % 2 ? '#2a5aa8' : '#c8202a'; pg.beginPath(); const y = i * 64; pg.moveTo(0, y); pg.lineTo(128, y + 64); pg.lineTo(128, y + 96); pg.lineTo(0, y + 32); pg.fill(); }
  const poleTex = tex(pole); poleTex.wrapS = poleTex.wrapT = THREE.RepeatWrapping;
  return {
    ink: toon(INK), chrome: toon('#c8ccd4', {emissive: '#202428'}), chromeD: toon('#6a707a'), leather: toon('#7a2a22'), leatherD: toon('#4a1a16'), oxblood: toon('#8a1e2a'), gold: toon('#d9a84a', {emissive: '#3a2a08'}),
    cape: toon('#f4f2ec', {side: THREE.DoubleSide}), capeS: toon('#d8e4ec', {side: THREE.DoubleSide}), wood: toon('#8a5a32'), woodD: toon('#4a2e1e'), woodL: toon('#c8925a'), white: toon('#f8f4ea'), black: toon('#1e1e26'),
    mirror: new THREE.MeshBasicMaterial({color: '#bcd4dc'}), mirrorHi: new THREE.MeshBasicMaterial({color: '#e8f4f8', transparent: true, opacity: 0.6}),
    bottles: ['#2f8a6a', '#c8802a', '#3a5aa8', '#a02a3a', '#e8c84a'].map((c) => toon(c, {emissive: '#101010'})), hair: toon('#5a3a26'),
    pole: lookToon({map: poleTex, emissive: '#302020'}), poleTex, glass: new THREE.MeshBasicMaterial({color: '#f0f6f8', transparent: true, opacity: 0.55}),
    checker: pat(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#1e1e26' : '#f4ead6'; g.fillRect(x * 32, y * 32, 32, 32); } }, [7, 7], 3),
    board: pat(256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2a1e1a' : '#c8202a'; g.fillRect(x * 32, y * 32, 32, 32); } g.strokeStyle = '#d9a84a'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 256); }),
    redP: toon('#d8282a'), blackP: toon('#26262e'),
    gusWall: pat(256, 256, (g) => { g.fillStyle = '#a8d0b8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#98c4ac'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); }, [4, 2]),
    wains: pat(256, 128, (g) => { g.fillStyle = '#6a4228'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#4a2e1e'; g.lineWidth = 6; for (let x = 0; x < 256; x += 64) g.strokeRect(x + 8, 14, 48, 100); }, [3, 1]),
    royalWall: pat(256, 256, (g) => { g.fillStyle = '#7a1e2a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a2a36'; for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) { g.beginPath(); g.arc(x + 32, y + 32, 12, 0, 7); g.fill(); } }, [6, 2]),
    marble: pat(256, 256, (g, r) => { g.fillStyle = '#f2eee6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,110,100,.25)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(r() * 256, 0); g.bezierCurveTo(r() * 256, 80, r() * 256, 170, r() * 256, 256); g.stroke(); } g.strokeStyle = '#c8b890'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); }, [8, 5], 11),
    ceiling: toon('#efe6d2', {emissive: '#5a5040'}), lamp: toon('#fff0c8', {emissive: '#a08040'}),
    plaque: (() => { const c = cv(512, 256), g = c.getContext('2d')!; g.fillStyle = '#f4e6c4'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#6a4228'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 242);
      g.fillStyle = '#2a4a7a'; g.textAlign = 'center'; g.font = `900 64px ${HAND}`; g.fillText('ONE AT A TIME', 256, 110); g.font = `700 46px ${HAND}`; g.fillStyle = '#c8202a'; g.fillText('nobody gets rushed', 256, 190); return lookToon({map: tex(c), emissive: '#1a1410'}); })(),
    price: (() => { const c = cv(512, 256), g = c.getContext('2d')!; g.fillStyle = '#f2c23a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#c8202a'; g.textAlign = 'center'; g.font = `900 92px Impact, sans-serif`; g.fillText('HALF PRICE!', 256, 120);
      g.font = `900 52px Impact, sans-serif`; g.fillStyle = INK; g.fillText('SHAVE + CUT 10¢', 256, 200); return lookToon({map: tex(c), emissive: '#2a2008', side: THREE.DoubleSide}); })(),
    clock: (() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#f8f4ea'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.fillStyle = INK; g.font = `700 30px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); } return lookToon({map: tex(c), transparent: true}); })(),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.22, depthWrite: false}),
  };
}
export const barberMats = () => (MM ??= makeMats());
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** the barber chair, centred at p (floor), facing +z after ry; style 'gus' = old oxblood leather, 'royal' = shiny red + gold */
export const BarberChair: React.FC<{p: V3; ry?: number; style?: 'gus' | 'royal'}> = ({p, ry = 0, style = 'gus'}) => { const M = barberMats(), L = style === 'gus' ? M.leather : M.oxblood, T = style === 'gus' ? M.chromeD : M.gold;
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={sph} material={M.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[0.38, 0.38, 0.001]} />
    {M_([0, 0.025, 0], [0.26, 0.05, 0.26], M.chrome, cyl)}{M_([0, 0.14, 0], [0.06, 0.2, 0.06], M.chrome, cyl)}{M_([0, 0.25, 0], [0.22, 0.03, 0.22], T, cyl)}
    {M_([0, 0.3, 0], [0.5, 0.08, 0.44], L)}{M_([0, 0.342, 0], [0.46, 0.012, 0.4], M.leatherD, box, [0, 0, 0], false)}
    {M_([0, 0.66, -0.2], [0.5, 0.66, 0.09], L, box, [-0.1, 0, 0])}{M_([0, 1.02, -0.24], [0.28, 0.1, 0.09], L, box, [-0.1, 0, 0])}
    {[-0.28, 0.28].map((x) => <group key={x}>{M_([x, 0.48, 0], [0.06, 0.05, 0.42], L)}{M_([x, 0.4, 0.17], [0.025, 0.14, 0.025], T, cyl)}</group>)}
    {M_([0, 0.1, 0.33], [0.42, 0.04, 0.14], T)}{M_([0, 0.17, 0.26], [0.025, 0.12, 0.025], T, cyl, [0.5, 0, 0])}
  </group>; };
/** seat geometry for staging: hip height of a sitter, and how far ahead of the chair centre the hips sit (shins hang in front of the cushion) */
export const BARBER_HIP = 0.36, BARBER_FWD = 0.28, KITCHEN_HIP = 0.245;
/** barber chairs stand in PROFILE (facing -x = screen-left) so a seated customer reads in side view: back against the backrest,
 *  thighs level on the cushion, knees forward, shins down to the footrest. SIT_OFF = hips relative to the chair centre (x back into
 *  the seat, z toward the camera so the near armrest crosses the waist like a real chair arm, not the legs). */
export const BARBER_RY = -Math.PI / 2;
export const barberSit = (c: V3): V3 => [c[0] - 0.06, 0, c[2] + 0.34];

/** the barber's cape over a seated customer: a flat white cloth from the chin to below the knees, turned to the camera so it lies over
 *  the 2D body like a real cape (arms and lap under it, shins + shoes below). p = the sitter's position, hip = hip height. */
const capeShape = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.08, 0); sh.quadraticCurveTo(-0.17, -0.1, -0.2, -0.4); sh.quadraticCurveTo(0, -0.45, 0.2, -0.4); sh.quadraticCurveTo(0.17, -0.1, 0.08, 0); sh.quadraticCurveTo(0, 0.03, -0.09, 0); return new THREE.ShapeGeometry(sh, 12); })();
/** profile cape (side-view sitter): neck at the origin, local +x = the way the sitter faces; drapes forward over the knees */
const capeSide = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.07, 0.01); sh.quadraticCurveTo(-0.12, -0.15, -0.12, -0.34); sh.quadraticCurveTo(0.04, -0.44, 0.2, -0.4);
  sh.quadraticCurveTo(0.17, -0.16, 0.07, -0.01); sh.quadraticCurveTo(0, 0.03, -0.07, 0.01); return new THREE.ShapeGeometry(sh, 12); })();
let CM: {plain: THREE.Material; striped: THREE.Material; edge: THREE.Material} | null = null;
const capeMats = () => CM ??= (() => { const c = cv(64, 64), g = c.getContext('2d')!; g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#cfe0ea'; for (let x = 0; x < 64; x += 16) g.fillRect(x, 0, 6, 64);
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8);
  return {plain: lookToon({color: '#f6f4ee', side: THREE.DoubleSide}), striped: lookToon({map: t, side: THREE.DoubleSide}), edge: new THREE.MeshBasicMaterial({color: '#241726', side: THREE.DoubleSide})}; })();
export const Cape: React.FC<{p: V3; cam: THREE.Vector3; hip?: number; k?: number; striped?: boolean; dir?: number}> = ({p, cam, hip = BARBER_HIP, k = 1, striped, dir}) => { if (k <= 0.01) return null;
  const yaw = Math.atan2(cam.x - p[0], cam.z - p[2]), top = hip + 0.43, g = dir ? capeSide : capeShape;
  return <group position={[p[0] + Math.sin(yaw) * 0.06, top, p[2] + Math.cos(yaw) * 0.06]} rotation={[0, yaw, 0]} scale={[dir ?? 1, k, 1]}>
    <mesh geometry={g} material={capeMats().edge} position={[0, 0, -0.004]} scale={[1.05, 1.03, 1]} />
    <mesh geometry={g} material={striped ? capeMats().striped : capeMats().plain} castShadow />
  </group>; };

/** scissors (open/close with snip 0..1) + comb, at p */
export const Scissors: React.FC<{p: V3; snip: number; ry?: number}> = ({p, snip, ry = 0}) => { const M = barberMats(), a = 0.08 + 0.35 * snip;
  return <group position={p} rotation={[0, ry, 0]} scale={1.5}>{[a, -a].map((r, i) => <group key={i} rotation={[0, 0, r]}>{M_([0.06, 0, i * 0.004], [0.12, 0.012, 0.006], M.chrome)}<mesh geometry={torus} material={M.black} position={[-0.03, i ? -0.015 : 0.015, i * 0.004]} scale={0.018} /></group>)}</group>; };
export const Comb: React.FC<{p: V3; r?: number}> = ({p, r = 0}) => M_(p, [0.14, 0.03, 0.008], barberMats().black, box, [0, 0, r], false);

/** hair clippings drifting down from a head at p (t seconds; n bits) */
export const Clippings: React.FC<{p: V3; t: number; n?: number}> = ({p, t, n = 10}) => { const M = barberMats();
  return <>{Array.from({length: n}, (_, i) => { const u = (t * 0.6 + i / n) % 1, x = Math.sin(i * 2.3) * 0.16 + Math.sin(t * 3 + i) * 0.02, z = Math.cos(i * 1.7) * 0.12;
    return <mesh key={i} geometry={box} material={M.hair} position={[p[0] + x, p[1] - u * (p[1] - 0.02), p[2] + 0.18 + z]} rotation={[t * 4 + i, i, t * 3]} scale={[0.03, 0.006, 0.004]} />; })}</>; };

/** a wooden kitchen chair (seat top SEAT_Y) facing +z after ry */
export const KitchenChair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const M = barberMats();
  return <group position={p} rotation={[0, ry, 0]}>
    {[[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]].map(([x, z], i) => M_([x, 0.1, z], [0.03, 0.2, 0.03], M.woodD, box))}
    {M_([0, 0.215, 0], [0.36, 0.035, 0.36], M.woodL)}{[-0.15, 0.15].map((x) => M_([x, 0.43, -0.165], [0.035, 0.42, 0.035], M.woodD))}
    {M_([0, 0.56, -0.165], [0.33, 0.1, 0.025], M.wood)}{M_([0, 0.42, -0.165], [0.33, 0.04, 0.025], M.wood)}</group>; };

/** a small folding table with a checkers board + a few pieces (pieces hop with move 0..1) */
export const CheckersTable: React.FC<{p: V3; t: number; move?: number}> = ({p, t, move = 0}) => { const M = barberMats();
  const pcs: [number, number, number][] = [[-2, -3, 0], [0, -3, 0], [2, -3, 0], [-3, -1, 0], [1, -2, 0], [-1, 3, 1], [1, 3, 1], [3, 3, 1], [-2, 2, 1], [2, 1, 1]];
  return <group position={p}>
    {[[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].map(([x, z], i) => M_([x, 0.2, z], [0.03, 0.4, 0.03], M.woodD))}
    {M_([0, 0.42, 0], [0.62, 0.04, 0.62], M.wood)}<mesh geometry={plane} material={M.board} position={[0, 0.443, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 0.5, 1]} receiveShadow />
    {pcs.map(([x, z, s], i) => { const hop = i === 4 ? Math.sin(Math.min(1, move) * Math.PI) * 0.08 : 0, dx = i === 4 ? move * 0.0625 * 2 : 0, dz = i === 4 ? move * 0.0625 * 2 : 0;
      return M_([x * 0.0625 + 0.031 + dx, 0.455 + hop, z * 0.0625 + 0.031 + dz], [0.026, 0.014, 0.026], s ? M.blackP : M.redP, cyl); })}
    {M_([0.2, 0.48, -0.2], [0.035, 0.07, 0.035], M.white, cyl)}{M_([0.2, 0.515, -0.2], [0.03, 0.004, 0.03], M.woodD, cyl, [0, 0, 0], false)}
  </group>; };

/** the striped barber pole on a wall bracket (p = centre), stripes scroll with t */
export const BarberPole: React.FC<{p: V3; t: number}> = ({p, t}) => { const M = barberMats(); M.poleTex.offset.y = (t * 0.5) % 1;
  return <group position={p}>{M_([0, 0, 0], [0.11, 0.9, 0.11], M.pole, cyl)}{M_([0, 0, 0], [0.13, 0.9, 0.13], M.glass, cyl, [0, 0, 0], false)}
    {[0.5, -0.5].map((y) => <group key={y}>{M_([0, y, 0], [0.15, 0.08, 0.15], M.chrome, cyl)}{M_([0, y + Math.sign(y) * 0.08, 0], [0.09, 0.09, 0.09], M.chrome, sph)}</group>)}
    {M_([0, 0.3, -0.16], [0.03, 0.03, 0.3], M.chromeD)}{M_([0, -0.3, -0.16], [0.03, 0.03, 0.3], M.chromeD)}</group>; };

/** the HALF PRICE banner (p centre, faces -z after the far facade's turn) */
export const PriceBanner: React.FC<{p: V3; ry?: number; k?: number}> = ({p, ry = 0, k = 1}) => k <= 0.01 ? null : <group position={p} rotation={[0, ry, (1 - k) * 0.3]} scale={[k, k, 1]}>{M_([0, 0, 0], [2.6, 1.3, 0.04], barberMats().price, box, [0, 0, 0], false)}</group>;

const Shelf: React.FC<{p: V3; w: number; n: number}> = ({p, w, n}) => { const M = barberMats();
  return <group position={p}>{M_([0, 0, 0], [w, 0.04, 0.22], M.woodD)}{Array.from({length: n}, (_, i) => { const x = -w / 2 + 0.12 + i * ((w - 0.24) / Math.max(1, n - 1)), hgt = 0.16 + (i % 3) * 0.05;
    return <group key={i} position={[x, 0.02, 0]}>{M_([0, hgt / 2, 0], [0.04, hgt, 0.04], M.bottles[i % 5], cyl)}{M_([0, hgt + 0.03, 0], [0.015, 0.06, 0.015], M.black, cyl)}</group>; })}</group>; };

/** Gus's tiny shop: 5 x 4.6 m, mint walls + wainscot, checkered floor, mirror + shelf on the back wall, one chair in the middle,
 *  coat rack, radio, the "ONE AT A TIME" plaque, a window to the street with a pole. Chair at GUS_CHAIR, facing +z. */
export const GUS_CHAIR: V3 = [GUS_SHOP[0], 0, GUS_SHOP[2] - 0.6];
export const GusShopSet: React.FC<{t: number; evening?: boolean}> = ({t, evening}) => { const M = barberMats(), [X, , Z] = GUS_SHOP;
  return <group>
    {M_([X, -0.05, Z + 4], [5.2, 0.1, 12.8], M.checker)}{M_([X, 3.25, Z + 4], [5.2, 0.1, 12.8], M.ceiling, box, [0, 0, 0], false)}
    {M_([X, 1.6, Z - 2.4], [5.2, 3.2, 0.12], M.gusWall, box, [0, 0, 0], false)}{M_([X, 0.5, Z - 2.32], [5.2, 1.0, 0.05], M.wains, box, [0, 0, 0], false)}
    {[-2.6, 2.6].map((x) => <group key={x}>{M_([X + x, 1.6, Z + 4], [0.12, 3.2, 12.8], M.gusWall, box, [0, 0, 0], false)}{M_([X + x * 0.985, 0.5, Z + 4], [0.05, 1.0, 12.8], M.wains, box, [0, 0, 0], false)}</group>)}
    {/* mirror + shelf behind the chair */}
    {M_([X, 1.75, Z - 2.33], [1.9, 1.15, 0.04], M.woodD)}{M_([X, 1.75, Z - 2.3], [1.75, 1.0, 0.02], M.mirror, box, [0, 0, 0], false)}{M_([X - 0.45, 1.95, Z - 2.29], [0.3, 0.5, 0.01], M.mirrorHi, box, [0, 0, 0.5], false)}
    <Shelf p={[X, 1.08, Z - 2.22]} w={1.9} n={7} />
    {/* plaque + clock */}
    {M_([X + 1.75, 2.15, Z - 2.33], [1.05, 0.52, 0.04], M.plaque, box, [0, 0, 0], false)}
    <mesh geometry={clockG} material={M.clock} position={[X - 1.7, 2.35, Z - 2.33]} />
    {M_([X - 1.7, 2.35, Z - 2.32], [0.006, 0.14, 0.004], M.ink, box, [0, 0, -t * 0.1], false)}
    {/* coat rack + hat, radio on a little table, waiting bench (empty) */}
    <group position={[X - 2.1, 0, Z - 1.4]}>{M_([0, 0.9, 0], [0.04, 1.8, 0.04], M.woodD, cyl)}{M_([0, 0.02, 0], [0.24, 0.04, 0.24], M.woodD, cyl)}{M_([0, 1.75, 0.08], [0.17, 0.08, 0.17], M.black, cyl)}{M_([0, 1.72, 0.08], [0.26, 0.015, 0.26], M.black, cyl)}</group>
    <group position={[X + 2.05, 0, Z - 1.6]}>{M_([0, 0.38, 0], [0.5, 0.76, 0.4], M.wood)}{M_([0, 0.93, 0], [0.42, 0.32, 0.24], M.woodL)}{M_([0, 0.95, 0.125], [0.2, 0.18, 0.01], M.ink, cyl, [Math.PI / 2, 0, 0], false)}</group>
    {/* window to the street (right wall, glowing) */}
    {M_([X + 2.53, 1.7, Z + 0.6], [0.02, 1.4, 1.6], evening ? M.lamp : M.mirror, box, [0, 0, 0], false)}{M_([X + 2.52, 1.7, Z + 0.6], [0.04, 0.06, 1.6], M.woodD, box, [0, 0, 0], false)}
    {/* the chair */}
    <BarberChair p={GUS_CHAIR} ry={BARBER_RY} />
    {/* hanging lamp */}
    {M_([X, 2.9, Z - 0.6], [0.01, 0.6, 0.01], M.ink, cyl, [0, 0, 0], false)}<mesh geometry={shadeG} material={M.gold} position={[X, 2.55, Z - 0.6]} />{M_([X, 2.47, Z - 0.6], [0.09, 0.09, 0.09], M.lamp, sph, [0, 0, 0], false)}
  </group>; };

/** the Royal Salon: 12 m long, red flock walls, marble floor, a long mirror, EIGHT chairs in a row facing +z, gold lamps */
export const ROYAL_CHAIRS: V3[] = Array.from({length: 8}, (_, i) => [ROYAL[0] - 4.9 + i * 1.4, 0, ROYAL[2] - 1.0] as V3);
export const RoyalSet: React.FC<{t: number}> = () => { const M = barberMats(), [X, , Z] = ROYAL;
  return <group>
    {M_([X, -0.05, Z + 4], [13, 0.1, 13.4], M.marble)}{M_([X, 3.45, Z + 4], [13, 0.1, 13.4], M.ceiling, box, [0, 0, 0], false)}
    {M_([X, 1.7, Z - 2.7], [13, 3.4, 0.12], M.royalWall, box, [0, 0, 0], false)}{[-6.5, 6.5].map((x) => M_([X + x, 1.7, Z + 4], [0.12, 3.4, 13.4], M.royalWall, box, [0, 0, 0], false))}
    {M_([X, 1.8, Z - 2.62], [11.6, 1.2, 0.04], M.gold)}{M_([X, 1.8, Z - 2.59], [11.4, 1.05, 0.02], M.mirror, box, [0, 0, 0], false)}
    {[-4, -1, 2, 5].map((x) => M_([X + x, 2.0, Z - 2.57], [0.4, 0.7, 0.01], M.mirrorHi, box, [0, 0, 0.5], false))}
    <Shelf p={[X - 3, 1.1, Z - 2.52]} w={4.4} n={14} /><Shelf p={[X + 3, 1.1, Z - 2.52]} w={4.4} n={14} />
    {ROYAL_CHAIRS.map((c, i) => <BarberChair key={i} p={c} ry={BARBER_RY} style="royal" />)}
    {[-4.2, -1.4, 1.4, 4.2].map((x) => <group key={x}>{M_([X + x, 3.1, Z - 0.6], [0.01, 0.7, 0.01], M.ink, cyl, [0, 0, 0], false)}{M_([X + x, 2.72, Z - 0.6], [0.1, 0.1, 0.1], M.lamp, sph, [0, 0, 0], false)}
      <mesh geometry={shadeR} material={M.gold} position={[X + x, 2.8, Z - 0.6]} /></group>)}
  </group>; };
