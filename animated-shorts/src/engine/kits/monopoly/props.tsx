// ENGINE kit "monopoly" (04_monopoly): interior rooms (1903 parlour / 1930s office / courtroom / today's living room),
// the game board that draws itself, money, the patent, the $500 cheque, the game box, a stamp, dice.
// Generic property-trading board art (not any publisher's artwork). Flat toon materials, painted canvas textures.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawPlaque, drawWood, drawWallpaper, drawTiles} from '../../look/draw';
import {pop, type V3} from '../../core/clock';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 20), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10), circ = new THREE.CircleGeometry(1, 28);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const shadeG = new THREE.ConeGeometry(0.35, 0.25, 18, 1, true);   // built once
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------- rooms ----------
export type RoomKind = 'parlour' | 'office' | 'court' | 'living';
export const ROOMS: Record<RoomKind, V3> = {parlour: [0, 0, -300], office: [40, 0, -300], court: [40, 0, -300], living: [80, 0, -300]};
let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const wp = (c1: string, c2: string, rep: number) => { const t = drawWallpaper(1.333); t.repeat.set(rep, 1); return lookToon({map: t, color: c1 === '' ? '#ffffff' : c1}); void c2; };
  const wood = (c: string, rx = 2, ry = 2, o: any = {}) => { const t = drawWood(c, {planks: 5, seed: 31, ...o}); t.repeat.set(rx, ry); return lookToon({map: t}); };
  const tiles = drawTiles(); tiles.repeat.set(4, 4);
  const plq = (l: [string, number, string?][], o: Parameters<typeof drawPlaque>[1]) => lookToon({map: drawPlaque(l, o), emissive: '#1a1410'});
  const bill = (v: string, col: string) => { const c = cv(256, 128), g = c.getContext('2d')!; g.fillStyle = col; g.fillRect(0, 0, 256, 128); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 248, 120);
    g.strokeStyle = 'rgba(36,23,38,.35)'; g.lineWidth = 3; g.strokeRect(16, 16, 224, 96); g.fillStyle = INK; g.font = `900 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v, 128, 68); return lookToon({map: tex(c), side: THREE.DoubleSide}); };
  const patent = (() => { const c = cv(768, 1024), g = c.getContext('2d')!; g.fillStyle = '#f1e8d0'; g.fillRect(0, 0, 768, 1024); g.fillStyle = INK; g.textAlign = 'center';
    g.font = `700 34px ${SERIF}`; g.fillText('UNITED STATES PATENT OFFICE', 384, 80); g.fillRect(60, 100, 648, 4);
    g.font = `900 54px ${SERIF}`; g.fillText('No. 748,626', 384, 170); g.font = `italic 40px ${SERIF}`; g.fillText('E. J. MAGIE', 384, 230); g.font = `700 44px ${SERIF}`; g.fillText('GAME BOARD', 384, 290); g.font = `28px ${SERIF}`; g.fillText('Patented Jan. 5, 1904', 384, 336);
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(184, 390, 400, 400); for (let i = 1; i < 10; i++) { g.strokeRect(184 + i * 40, 390, 0, 40); g.strokeRect(184 + i * 40, 750, 0, 40); g.strokeRect(184, 390 + i * 40, 40, 0); g.strokeRect(544, 390 + i * 40, 40, 0); }
    g.strokeRect(184, 390, 400, 40); g.strokeRect(184, 750, 400, 40); g.strokeRect(184, 390, 40, 400); g.strokeRect(544, 390, 40, 400);
    g.font = `italic 26px ${SERIF}`; g.fillText('Fig. 1', 384, 600); g.fillStyle = 'rgba(36,23,38,.5)'; for (let l = 0; l < 4; l++) g.fillRect(100, 840 + l * 34, 568 - (l % 2) * 120, 10); return lookToon({map: tex(c), side: THREE.DoubleSide, emissive: '#151010'}); })();
  const cheque = (() => { const c = cv(768, 320), g = c.getContext('2d')!; g.fillStyle = '#e8f0e0'; g.fillRect(0, 0, 768, 320); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 760, 312);
    g.fillStyle = INK; g.font = `700 30px ${SERIF}`; g.fillText('PARKER BROTHERS', 30, 56); g.font = `26px ${SERIF}`; g.fillText('Pay to the order of', 30, 130); g.font = `italic 38px ${SERIF}`; g.fillText('Mrs. Elizabeth Magie', 290, 130);
    g.strokeStyle = '#b2391f'; g.lineWidth = 6; g.strokeRect(520, 170, 220, 80); g.fillStyle = '#b2391f'; g.font = `900 58px ${FONT}`; g.fillText('$500', 540, 232); g.fillStyle = INK; g.font = `24px ${SERIF}`; g.fillText('1935', 650, 56); return lookToon({map: tex(c), side: THREE.DoubleSide, emissive: '#101510'}); })();
  const lid = (by: string) => { const c = cv(768, 768), g = c.getContext('2d')!; g.fillStyle = '#c8432a'; g.fillRect(0, 0, 768, 768); g.fillStyle = '#fbf3e0'; g.fillRect(40, 250, 688, 240); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(40, 250, 688, 240);
    g.fillStyle = INK; g.font = `900 120px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MONOPOLY', 384, 370); g.fillStyle = '#fbf3e0'; g.font = `700 44px ${SERIF}`; g.fillText(by, 384, 600); return lookToon({map: tex(c), emissive: '#151010'}); };
  return {
    wpParlour: wp('#f2d8c0', '', 5), wpOffice: wp('#c8d8c8', '', 5), wpLiving: wp('#e8eef4', '', 5),
    floorWood: wood('#8a5a32', 3, 3), floorTiles: lookToon({map: tiles}), wood: wood('#9a6a3c', 1, 1, {planks: 3}), woodD: wood('#5a3a22', 1, 1, {planks: 3}), ceil: toon('#efe4d0'),
    win: toon('#9cc4ee'), winFrame: toon('#f4ead6'), curtain: toon('#8a3a5a'), lampShade: toon('#f2b234', {emissive: '#6a4a10'}), lamp: new THREE.MeshBasicMaterial({color: '#fff0c0'}),
    sofa: toon('#3f8a86'), rug: toon('#b2391f'), tv: toon('#2b2a33'), plant: toon('#4f7a3a'), pot: toon('#c8742a'),
    paper: lookToon({color: '#f4ecd8', side: THREE.DoubleSide}), ink: toon(INK), red: toon('#c8432a'), white: toon('#fbf3e0'), brass: toon('#d9a84a'), green: toon('#3f7a4a'),
    bill100: bill('$100', '#cfe6c0'), bill500: bill('$500', '#f2d27a'), patent, cheque, lidDarrow: lid('by Charles B. Darrow'), boxSide: toon('#b2391f'),
    stamp: plq([['NOT INTERESTED', 1, '#b2391f']], {w: 1024, h: 300, bg: '#fbf3e0', border: '#b2391f'}),
    pbSign: plq([['PARKER BROTHERS', 1.2, '#f6e7b4'], ['GAMES', 0.7, '#f2b234']], {w: 1024, h: 384, bg: '#2a5f9a', border: '#f6e7b4', rivets: true}),
    courtSign: plq([['U.S. DISTRICT COURT', 1, '#f6e7b4']], {w: 1024, h: 256, bg: '#3d4a66', border: '#f6e7b4'}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.26, depthWrite: false}),
  };
}
const mats = () => (MM ??= makeMats());

/** a room 8 x 7 m, open toward +z (camera side), back wall at -3.5, window on the back wall */
export const Room: React.FC<{kind: RoomKind}> = ({kind}) => {
  const M = mats(), p = ROOMS[kind], wall = kind === 'parlour' ? M.wpParlour : kind === 'living' ? M.wpLiving : M.wpOffice, floor = kind === 'living' ? M.floorTiles : M.floorWood, H = 3.4;
  return <group position={p}>
    <mesh geometry={plane} material={floor} rotation={[-Math.PI / 2, 0, 0]} scale={[8, 9, 1]} position={[0, 0, 0.5]} receiveShadow />
    <mesh geometry={box} material={wall} position={[0, H / 2, -3.6]} scale={[8, H, 0.2]} receiveShadow />
    {[-1, 1].map((s) => <mesh key={s} geometry={box} material={wall} position={[s * 4, H / 2, 0.5]} scale={[0.2, H, 8.4]} receiveShadow />)}
    <mesh geometry={box} material={M.ceil} position={[0, H + 0.1, 0.5]} scale={[8.4, 0.2, 8.4]} />
    <mesh geometry={box} material={M.woodD} position={[0, 0.06, -3.48]} scale={[8, 0.12, 0.04]} />
    {/* window on the back wall */}
    <group position={[-1.9, 1.75, -3.47]}><mesh geometry={box} material={M.winFrame} scale={[1.5, 1.6, 0.06]} /><mesh geometry={box} material={M.win} position={[0, 0, 0.03]} scale={[1.3, 1.4, 0.02]} />
      <mesh geometry={box} material={M.winFrame} position={[0, 0, 0.05]} scale={[0.06, 1.4, 0.02]} /><mesh geometry={box} material={M.winFrame} position={[0, 0, 0.05]} scale={[1.3, 0.06, 0.02]} />
      {kind !== 'living' && [-1, 1].map((s) => <mesh key={s} geometry={box} material={M.curtain} position={[s * 0.85, 0, 0.08]} scale={[0.32, 1.75, 0.04]} />)}</group>
    {kind === 'office' && <mesh geometry={box} material={M.pbSign} position={[1.4, 2.5, -3.45]} scale={[2.4, 0.9, 0.05]} />}
    {kind === 'court' && <><mesh geometry={box} material={M.courtSign} position={[1.4, 2.7, -3.45]} scale={[2.6, 0.65, 0.05]} />
      <mesh geometry={box} material={M.woodD} position={[1.4, 0.55, -2.6]} scale={[2.6, 1.1, 0.8]} castShadow /><mesh geometry={box} material={M.wood} position={[1.4, 1.13, -2.6]} scale={[2.7, 0.06, 0.9]} /></>}
    {kind === 'living' && <><mesh geometry={box} material={M.sofa} position={[2.2, 0.3, -2.7]} scale={[2.2, 0.6, 0.8]} castShadow /><mesh geometry={box} material={M.sofa} position={[2.2, 0.65, -3.05]} scale={[2.2, 0.7, 0.2]} castShadow />
      <mesh geometry={box} material={M.tv} position={[-2.6, 1.3, -3.42]} scale={[1.4, 0.8, 0.06]} /><mesh geometry={cyl} material={M.pot} position={[3.4, 0.25, -2.9]} scale={[0.25, 0.5, 0.25]} /><mesh geometry={sph} material={M.plant} position={[3.4, 0.85, -2.9]} scale={[0.45, 0.6, 0.45]} />
      <mesh geometry={circ} material={M.rug} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1.9, 1.5, 1]} /></>}
    {kind === 'parlour' && <group position={[2.6, 0, -3.1]}><mesh geometry={box} material={M.woodD} position={[0, 0.7, 0]} scale={[1.2, 1.4, 0.5]} castShadow /><mesh geometry={box} material={M.wood} position={[0, 1.42, 0]} scale={[1.3, 0.05, 0.55]} />
      <mesh geometry={cyl} material={M.brass} position={[0.3, 1.6, 0]} scale={[0.08, 0.3, 0.08]} /><mesh geometry={sph} material={M.lampShade} position={[0.3, 1.85, 0]} scale={[0.2, 0.15, 0.2]} /></group>}
  </group>;
};

/** table (top at 0.55 m: the cast is short) with an optional hanging lamp */
export const Table: React.FC<{p: V3; w?: number; d?: number; lamp?: boolean}> = ({p, w = 1.5, d = 1.1, lamp}) => { const M = mats();
  return <group position={p}><mesh geometry={circ} material={M.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[w * 0.6, d * 0.6, 1]} />
    <mesh geometry={box} material={M.wood} position={[0, 0.53, 0]} scale={[w, 0.05, d]} castShadow receiveShadow />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} geometry={box} material={M.woodD} position={[a * (w / 2 - 0.08), 0.26, b * (d / 2 - 0.08)]} scale={[0.07, 0.52, 0.07]} />)}
    {lamp && <><mesh geometry={cyl} material={M.ink} position={[0, 2.6, 0]} scale={[0.01, 1.4, 0.01]} /><mesh geometry={shadeG} material={M.lampShade} position={[0, 1.85, 0]} /><mesh geometry={sph} material={M.lamp} position={[0, 1.76, 0]} scale={0.07} /></>}
  </group>; };

// ---------- the board ----------
/** style 'landlord' (1903, hand-drawn, cream) or 'monopoly' (1930s colours); draw 0..1 = how much of the board is drawn */
const boards = new Map<string, THREE.Material>();
function boardMat(style: 'landlord' | 'monopoly' | 'kid', draw: number) {
  const q = Math.round(draw * 40) / 40, k = style + q; let m = boards.get(k); if (m) return m;
  const c = cv(1024, 1024), g = c.getContext('2d')!, N = 10, S = 1024, cell = S / (N + 2) * 1.2, inner = S - 2 * cell, step = inner / (N - 1);
  g.fillStyle = style === 'landlord' ? '#efe4c8' : style === 'kid' ? '#f6f0e0' : '#d8ecd8'; g.fillRect(0, 0, S, S);
  const cols = ['#8a5a32', '#7ab8e0', '#c8608a', '#f2992a', '#d83a2a', '#f2d23a', '#3f9a5a', '#2a4f9a'];
  // 36 squares around the edge, drawn in order (draw)
  const sq: [number, number, number, number, number][] = [];   // x, y, w, h, side
  for (let i = 0; i < N; i++) sq.push([S - cell - i * step - (i ? step : 0) + (i ? 0 : 0), S - cell, i ? step : cell, cell, 0]);
  const total = 4 * (N - 1); let drawn = Math.floor(draw * total);
  g.lineWidth = style === 'landlord' ? 6 : 8; g.strokeStyle = INK;
  const sqAt = (j: number): [number, number, number, number, number] => { const side = Math.floor(j / (N - 1)), i = j % (N - 1);
    if (side === 0) return [S - cell - i * step, S - cell, i ? step : cell, cell, 0];
    if (side === 1) return [0, S - cell - i * step, cell, i ? step : cell, 1];
    if (side === 2) return [cell + (i ? (i - 1) * step : -cell), 0, i ? step : cell, cell, 2];
    return [S - cell, cell + (i ? (i - 1) * step : -cell), cell, i ? step : cell, 3]; };
  void sq;
  for (let j = 0; j < total && drawn > 0; j++, drawn--) { const [x, y, w, h, side] = sqAt(j), corner = j % (N - 1) === 0;
    if (style !== 'landlord' && !corner && j % 3 !== 1) { g.fillStyle = cols[Math.floor(j / 4.5) % cols.length]; const bw = 0.24; if (side === 0) g.fillRect(x, y, w, h * bw); else if (side === 2) g.fillRect(x, y + h * (1 - bw), w, h * bw); else if (side === 1) g.fillRect(x + w * (1 - bw), y, w * bw, h); else g.fillRect(x, y, w * bw, h); }
    g.strokeRect(x, y, w, h);
    if (corner) { g.fillStyle = side === 2 ? '#b2391f' : INK; g.font = `900 ${cell * 0.2}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-Math.PI / 4);
      g.fillText(['GO', 'JAIL', 'PARK', 'GO TO'][side], 0, side === 3 ? -cell * 0.12 : 0); if (side === 3) g.fillText('JAIL', 0, cell * 0.12); g.restore(); }
    else if (j % 9 === 5) { g.fillStyle = INK; g.font = `900 ${cell * 0.15}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate([0, Math.PI / 2, Math.PI, -Math.PI / 2][side]); g.fillText('RAIL', 0, 0); g.restore(); } }
  if (draw >= 1) { g.save(); g.translate(S / 2, S / 2); g.rotate(-Math.PI / 4); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (style === 'landlord') { g.fillStyle = INK; g.font = `italic 700 ${S * 0.06}px ${SERIF}`; g.fillText("The Landlord's Game", 0, 0); }
    else { g.fillStyle = '#c8432a'; g.fillRect(-S * 0.32, -S * 0.07, S * 0.64, S * 0.14); g.fillStyle = '#fbf3e0'; g.font = `900 ${S * 0.085}px ${FONT}`; g.fillText('MONOPOLY', 0, 4); }
    g.restore(); }
  m = lookToon({map: tex(c), emissive: '#151515'}); boards.set(k, m); return m;
}
export const Board: React.FC<{p: V3; style?: 'landlord' | 'monopoly' | 'kid'; draw?: number; s?: number; ry?: number; k?: number}> = ({p, style = 'landlord', draw = 1, s = 0.8, ry = 0, k = 1}) => {
  if (k <= 0) return null;
  return <group position={p} rotation={[0, ry, 0]} scale={pop(k)}><mesh geometry={box} material={mats().woodD} position={[0, 0.006, 0]} scale={[s + 0.02, 0.012, s + 0.02]} />
    <mesh geometry={plane} material={boardMat(style, draw)} position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s, 1]} /></group>;
};
/** tokens + a pile of money that slides to one player (owns 0..1) */
export const Money: React.FC<{p: V3; to?: V3; owns?: number; n?: number; big?: boolean}> = ({p, to, owns = 0, n = 8, big}) => { const M = mats();
  return <group>{Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2, r = 0.3, u = Math.min(1, Math.max(0, owns * 1.6 - i * 0.07)), sx = p[0] + Math.cos(a) * r, sz = p[2] + Math.sin(a) * r;
    const x = to ? sx + (to[0] - sx) * u : sx, z = to ? sz + (to[2] - sz) * u : sz, y = p[1] + Math.sin(Math.PI * u) * 0.25 + 0.002 * i;
    return <mesh key={i} geometry={plane} material={big || i % 3 === 0 ? M.bill500 : M.bill100} position={[x, y, z]} rotation={[-Math.PI / 2, 0, a + u * 2]} scale={[0.14, 0.07, 1]} />; })}</group>; };
/** money falling from above around p (t seconds since start) */
export const MoneyRain: React.FC<{p: V3; t: number; n?: number; r?: number}> = ({p, t, n = 40, r = 1.4}) => { const M = mats();
  return <group>{Array.from({length: n}, (_, i) => { const st = (i * 0.071) % 1.4, u = t - st; if (u < 0) return null; const fall = (u * 1.3) % 3.2;
    return <mesh key={i} geometry={plane} material={i % 2 ? M.bill500 : M.bill100} position={[p[0] + Math.sin(i * 12.9) * r, p[1] + 3 - fall, p[2] + Math.cos(i * 7.3) * r * 0.6]} rotation={[u * 3 + i, u * 2 + i * 0.5, Math.sin(u * 4 + i)]} scale={[0.22, 0.11, 1]} />; })}</group>; };
/** a paper held up / slid in: kind = patent | cheque */
export const Paper: React.FC<{p: V3; kind: 'patent' | 'cheque'; k?: number; ry?: number; rx?: number; s?: number}> = ({p, kind, k = 1, ry = 0, rx = 0, s = 1}) => {
  if (k <= 0) return null; const M = mats(), sc = s * pop(k);
  return <mesh geometry={plane} material={kind === 'patent' ? M.patent : M.cheque} position={p} rotation={[rx, ry + (1 - Math.min(1, k)) * 3, 0]} scale={kind === 'patent' ? [0.6 * sc, 0.8 * sc, 1] : [0.8 * sc, 0.33 * sc, 1]} />;
};
export const GameBox: React.FC<{p: V3; k?: number; ry?: number; s?: number; up?: boolean}> = ({p, k = 1, ry = 0, s = 0.55, up}) => {
  if (k <= 0) return null; const M = mats(), sc = pop(k);
  return <group position={p} rotation={[up ? Math.PI / 2 - 0.15 : 0, ry, 0]} scale={sc}>
    <mesh geometry={box} material={M.boxSide} position={[0, 0.04, 0]} scale={[s, 0.08, s]} castShadow />
    <mesh geometry={plane} material={M.lidDarrow} position={[0, 0.081, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s, 1]} /></group>;
};
export const Stamp: React.FC<{p: V3; k: number; ry?: number}> = ({p, k, ry = 0}) => { if (k <= 0) return null; const s = 1 + 0.5 * (1 - Math.min(1, k));
  return <mesh geometry={box} material={mats().stamp} position={p} rotation={[0, ry, -0.15]} scale={[0.9 * s, 0.27 * s, 0.01]} />; };
export const Dice: React.FC<{p: V3; t: number}> = ({p, t}) => { const M = mats();
  return <group>{[0, 1].map((i) => { const u = Math.min(1, t / 0.6), y = p[1] + 0.05 + Math.abs(Math.sin(u * Math.PI * 2.5)) * 0.18 * (1 - u);
    return <mesh key={i} geometry={box} material={M.white} position={[p[0] + i * 0.12 + (1 - u) * 0.3, y, p[2] + i * 0.05]} rotation={[t * 9 * (1 - u) + i, t * 7 * (1 - u), i]} scale={0.07} castShadow />; })}</group>; };
