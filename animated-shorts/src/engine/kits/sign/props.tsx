// ENGINE kit "sign" (10_sign): Maple Falls = the downtown block. Leo's = the BAKERY unit (x -9.6..-4.1), Grant's = the grocery front
// (x 0), Hollis = the HATS unit (x 4.1..9.6). Props: hand-painted shop signs (misspelled / perfect), the ladder, coffee on the counter,
// full paper bags, the Gazette front page, the press camera with a flash, the newsroom (0,0,-250) with a printing press, snow +
// Christmas lights + wreaths, and the big banner across all three shops. Geometries + materials built ONCE.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {pop, type V3} from '../../core/clock';
import {NEAR_Z, CURB_N, CURB_F} from '../downtown/townData';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', HAND = '"Patrick Hand", "Comic Sans MS", cursive', SERIF = 'Georgia, "Times New Roman", serif';
export const NEWSROOM: V3 = [0, 0, -250];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10), circ = new THREE.CircleGeometry(1, 24);
const coneG = new THREE.ConeGeometry(1, 1, 12), torus = new THREE.TorusGeometry(1, 0.22, 8, 20), steamG = new THREE.SphereGeometry(1, 8, 6);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** a hand-painted shop sign: big line + small line; style 'leo' (wobbly cream board, red letters) or 'pro' (crisp gilt) */
function signCanvas(big: string, small: string, style: 'leo' | 'pro' | 'grant' | 'hollis' | 'banner') {
  const W = 1024, H = style === 'banner' ? 256 : 288, c = cv(W, H), g = c.getContext('2d')!, r = R(big.length * 7 + 3);
  const bg = {leo: '#f4e6c4', pro: '#1f3a2e', grant: '#2f4a6a', hollis: '#6a3a22', banner: '#b2202a'}[style], fg = {leo: '#c8202a', pro: '#e9c46a', grant: '#f6e7b4', hollis: '#f6e7b4', banner: '#fbf3e0'}[style];
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (style === 'leo') { g.strokeStyle = 'rgba(120,80,40,.25)'; for (let y = 10; y < H; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + (r() - 0.5) * 6); g.stroke(); } }
  g.strokeStyle = style === 'leo' ? '#7a4a2a' : fg; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  if (style !== 'leo' && style !== 'banner') { g.lineWidth = 4; g.strokeRect(24, 24, W - 48, H - 48); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  const bigY = small ? H * 0.4 : H * 0.52;
  if (style === 'leo') { // wobbly hand letters, one by one
    g.font = `900 ${H * 0.36}px ${HAND}`; const tw = g.measureText(big).width, sc = Math.min(1, (W * 0.86) / tw); let x = W / 2 - (tw * sc) / 2;
    for (const ch of big) { const cw = g.measureText(ch).width * sc; g.save(); g.translate(x + cw / 2, bigY + (r() - 0.5) * 10); g.rotate((r() - 0.5) * 0.18); g.scale(sc, sc); g.fillText(ch, 0, 0); g.restore(); x += cw; }
  } else { g.font = `900 ${H * (style === 'banner' ? 0.5 : 0.36)}px ${style === 'pro' ? SERIF : FONT}`; const tw = g.measureText(big).width; g.save(); g.translate(W / 2, bigY); g.scale(Math.min(1, (W * 0.88) / tw), 1); g.fillText(big, 0, 0); g.restore(); }
  if (small) { g.font = `700 ${H * 0.2}px ${style === 'leo' ? HAND : FONT}`; g.fillStyle = style === 'leo' ? '#2a4a7a' : fg; g.fillText(small, W / 2, H * 0.76); }
  return lookToon({map: tex(c), emissive: '#1a1410'});
}
const signs = new Map<string, THREE.Material>();
export const signFace = (big: string, small: string, style: 'leo' | 'pro' | 'grant' | 'hollis' | 'banner') => { const k = big + '|' + small + '|' + style; let m = signs.get(k); if (!m) { m = signCanvas(big, small, style); signs.set(k, m); } return m; };

function frontPage() {
  const c = cv(640, 860), g = c.getContext('2d')!; g.fillStyle = '#efe8d6'; g.fillRect(0, 0, 640, 860); g.fillStyle = INK; g.textAlign = 'center';
  g.font = `900 52px ${SERIF}`; g.fillText('MAPLE FALLS GAZETTE', 320, 70); g.fillRect(30, 90, 580, 5); g.font = `700 20px ${SERIF}`; g.fillText('TUESDAY · 1936 · FIVE CENTS', 320, 118); g.fillRect(30, 130, 580, 2);
  g.font = `900 50px ${FONT}`; g.fillText('WORST SIGN', 320, 190); g.fillText('IN AMERICA?', 320, 244);
  g.fillStyle = '#4a4a4a'; g.fillRect(70, 270, 500, 290); g.fillStyle = '#f4e6c4'; g.fillRect(110, 360, 420, 120); g.fillStyle = '#c8202a'; g.font = `900 46px ${HAND}`; g.fillText('GENRAL STOR', 320, 410); g.font = `700 26px ${HAND}`; g.fillText('CHEEP PRISES', 320, 458);
  g.fillStyle = 'rgba(36,23,38,.45)'; for (let i = 0; i < 9; i++) { g.fillRect(40, 590 + i * 28, 270 - (i % 3) * 30, 8); g.fillRect(330, 590 + i * 28, 270 - ((i + 1) % 3) * 30, 8); }
  return lookToon({map: tex(c), emissive: '#202020', side: THREE.DoubleSide});
}

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const pat = (w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, rep?: [number, number], seed = 3) => { const c = cv(w, h); f(c.getContext('2d')!, R(seed)); return lookToon({map: tex(c, rep)}); };
  return {
    ink: toon(INK), wood: toon('#8a5a32'), woodD: toon('#4a2e1e'), woodL: toon('#c8925a'), steel: toon('#9aa2ae'), steelD: toon('#4a505a'), black: toon('#1e1e26'), brass: toon('#d9a84a', {emissive: '#3a2a08'}),
    cup: toon('#f8f4ea'), coffee: toon('#4a2a18'), pot: toon('#3a6a8a'), steam: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false}),
    bag: toon('#c8a878'), bagD: toon('#a8885a'), bread: toon('#e0a050'), greens: toon('#4f9a3a'), apple: toon('#c8322a'), bottle: toon('#3a7a5a'),
    snow: toon('#f4f6fb'), snowD: toon('#dfe6f2'), bulbs: ['#ff4a4a', '#ffd84a', '#4aff8a', '#4ab0ff'].map((c) => new THREE.MeshBasicMaterial({color: c})), wire: toon('#1e2a1e'), wreath: toon('#2f6a32'), bow: toon('#c8202a'),
    paper: toon('#efe8d6'), paperD: toon('#d8d0bc'), page: frontPage(), lamp: toon('#f8e0a0', {emissive: '#a07020'}), flash: new THREE.MeshBasicMaterial({color: '#ffffff'}), leather: toon('#3a2a22'),
    floor: pat(256, 256, (g, r) => { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(40,25,15,.3)'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3); for (let i = 0; i < 60; i++) g.fillRect(r() * 256, r() * 256, 40, 1.5); }, [6, 6], 51),
    wall: pat(256, 256, (g) => { g.fillStyle = '#c8b898'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b8a888'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 28, 256); }, [5, 2]),
    pinned: [0, 1, 2, 3].map((i) => { const c = cv(256, 340), g = c.getContext('2d')!; g.fillStyle = '#efe8d6'; g.fillRect(0, 0, 256, 340); g.fillStyle = INK; g.font = `900 30px ${SERIF}`; g.textAlign = 'center'; g.fillText(['EXTRA!', 'GAZETTE', 'NEWS', 'FARM'][i], 128, 50);
      g.fillStyle = 'rgba(36,23,38,.4)'; for (let k = 0; k < 9; k++) g.fillRect(20, 80 + k * 26, 216 - (k % 3) * 40, 8); return lookToon({map: tex(c), side: THREE.DoubleSide}); }),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.25, depthWrite: false}),
  };
}
const mats = () => (MM ??= makeMats());
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

/** a sign board on its own (centre p, width w, faces +z); k = flip-in 0..1 */
export const SignBoard: React.FC<{p: V3; w: number; h?: number; mat: THREE.Material; k?: number; tilt?: number}> = ({p, w, h, mat, k = 1, tilt = 0}) => { const s = pop(k); if (s <= 0.001) return null; const hh = h ?? w * 0.28;
  return <group position={p} rotation={[0, 0, tilt + (1 - Math.min(1, k * 1.3)) * 0.5]} scale={[s, s, 1]}>{M_([0, 0, -0.03], [w + 0.14, hh + 0.14, 0.05], mats().ink)}{M_([0, 0, 0], [w, hh, 0.06], mat, box, [0, 0, 0], false)}</group>; };

/** a wooden ladder leaning on a wall (foot at p, top toward -z) */
export const Ladder: React.FC<{p: V3; h?: number}> = ({p, h = 3.4}) => { const M = mats(), lean = 0.22;
  return <group position={p} rotation={[-lean, 0, 0]}>{[-0.22, 0.22].map((x) => M_([x, h / 2, 0], [0.06, h, 0.06], M.woodL))}
    {Array.from({length: Math.floor(h / 0.32)}, (_, i) => M_([0, 0.3 + i * 0.32, 0], [0.44, 0.04, 0.04], M.woodL))}</group>; };

/** coffee on the counter: grinder, pot, cups (n), steam */
export const Coffee: React.FC<{p: V3; cups: number; t: number}> = ({p, cups, t}) => { const M = mats();
  return <group position={p}>
    <group position={[-0.35, 0, 0]}>{M_([0, 0.1, 0], [0.16, 0.2, 0.16], M.woodD)}{M_([0, 0.24, 0], [0.07, 0.09, 0.07], M.brass, cyl)}<mesh geometry={box} material={M.steelD} position={[0.08, 0.3, 0]} rotation={[0, 0, t * 3]} scale={[0.16, 0.015, 0.015]} /></group>
    {M_([0, 0.12, 0], [0.08, 0.24, 0.08], M.pot, cyl)}{M_([0.06, 0.18, 0], [0.06, 0.015, 0.015], M.pot)}
    {Array.from({length: cups}, (_, i) => <group key={i} position={[0.18 + i * 0.13, 0, (i % 2) * 0.08]}>{M_([0, 0.04, 0], [0.04, 0.08, 0.04], M.cup, cyl)}{M_([0, 0.081, 0], [0.036, 0.004, 0.036], M.coffee, cyl, [0, 0, 0], false)}
      {[0, 1].map((k) => { const u = ((t * 0.7 + i * 0.37 + k * 0.5) % 1); return <mesh key={k} geometry={steamG} material={M.steam} position={[Math.sin(u * 6 + i) * 0.02, 0.1 + u * 0.22, 0]} scale={0.025 + u * 0.03} />; })}</group>)}
  </group>; };

/** a full paper grocery bag (carried at p) */
export const Bag: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => { const M = mats();
  return <group position={p} scale={s}>{M_([0, 0.14, 0], [0.24, 0.28, 0.16], M.bag)}{M_([0, 0.285, 0], [0.25, 0.02, 0.17], M.bagD)}
    <mesh geometry={cyl} material={M.bread} position={[-0.05, 0.36, 0]} rotation={[0, 0, 0.3]} scale={[0.035, 0.24, 0.035]} castShadow />{M_([0.06, 0.32, 0.03], [0.05, 0.05, 0.05], M.apple, sph)}
    <mesh geometry={coneG} material={M.greens} position={[0.03, 0.36, -0.03]} scale={[0.05, 0.12, 0.05]} castShadow />{M_([0.07, 0.36, -0.04], [0.02, 0.12, 0.02], M.bottle, cyl)}</group>; };

/** the Gazette front page (0.5 x 0.67 at s 1) */
export const FrontPage: React.FC<{p: V3; r?: V3; s?: number; k?: number}> = ({p, r = [0, 0, 0], s = 1, k = 1}) => { const sc = s * pop(k); if (sc <= 0.001) return null;
  return <mesh geometry={plane} material={mats().page} position={p} rotation={r} scale={[0.5 * sc, 0.67 * sc, 1]} />; };

/** a press camera on a short stand, flash 0..1 (the bulb glows) */
export const PressCamera: React.FC<{p: V3; ry?: number; flash?: number}> = ({p, ry = 0, flash = 0}) => { const M = mats();
  return <group position={p} rotation={[0, ry, 0]}>{M_([0, 0, 0], [0.16, 0.14, 0.12], M.black)}{M_([0, 0, 0.09], [0.05, 0.05, 0.06], M.steelD, cyl, [Math.PI / 2, 0, 0])}
    <group position={[0.12, 0.08, 0]}>{M_([0, 0, 0], [0.012, 0.12, 0.012], M.steel, cyl)}<mesh geometry={coneG} material={M.steel} position={[0, 0.08, 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.07, 0.06, 0.07]} />
      {flash > 0 && <mesh geometry={sph} material={M.flash} position={[0, 0.08, 0.05]} scale={0.03 + flash * 0.08} />}</group></group>; };

// ---------- the newsroom: printing press, desk + typewriter, papers drying on a line ----------
export const NewsroomSet: React.FC<{t: number}> = ({t}) => { const M = mats(), [X, , Z] = NEWSROOM, rot = t * 4;
  return <group>
    {M_([X, -0.05, Z], [9, 0.1, 7], M.floor)}{M_([X, 1.8, Z - 3.5], [9, 3.6, 0.12], M.wall, box, [0, 0, 0], false)}{[-4.5, 4.5].map((x) => <group key={x}>{M_([X + x, 1.8, Z], [0.12, 3.6, 7], M.wall, box, [0, 0, 0], false)}</group>)}
    {M_([X, 3.65, Z], [9, 0.1, 7], M.woodD, box, [0, 0, 0], false)}
    {/* printing press */}
    <group position={[X - 1.8, 0, Z - 2.0]}>{M_([0, 0.55, 0], [2.2, 1.1, 1.1], M.black)}{M_([0, 1.15, 0], [2.0, 0.1, 1.0], M.steelD)}
      {[-0.55, 0.55].map((x, i) => <group key={i} position={[x, 1.45, 0]} rotation={[0, 0, i ? -rot : rot]}><mesh geometry={cyl} material={M.steel} rotation={[Math.PI / 2, 0, 0]} scale={[0.32, 1.1, 0.32]} castShadow />
        <mesh geometry={box} material={M.steelD} position={[0.24, 0, 0]} scale={[0.1, 0.1, 1.12]} /></group>)}
      <mesh geometry={torus} material={M.steelD} position={[-1.15, 1.0, 0.56]} rotation={[0, 0, rot]} scale={0.32} castShadow />
      {M_([0.0, 1.22, 0.6], [1.4, 0.02, 0.9], M.paper, box, [0.3, 0, 0], false)}{[0, 1, 2, 3, 4].map((i) => M_([1.35, 0.6 + i * 0.012, 0.25], [0.5, 0.01, 0.66], M.paper, box, [0, i * 0.08, 0], false))}</group>
    {/* desk + typewriter + lamp + chair */}
    <group position={[X + 1.8, 0, Z - 1.6]}>{M_([0, 0.37, 0], [1.6, 0.74, 0.8], M.wood)}{M_([0, 0.755, 0], [1.7, 0.04, 0.9], M.woodD)}
      <group position={[-0.2, 0.78, 0]}>{M_([0, 0.06, 0], [0.42, 0.12, 0.3], M.black)}{M_([0, 0.16, -0.1], [0.46, 0.08, 0.08], M.black, cyl, [0, 0, Math.PI / 2])}{M_([0, 0.26, -0.08], [0.32, 0.18, 0.005], M.paper, box, [-0.2, 0, 0], false)}</group>
      <group position={[0.55, 0.78, -0.2]}>{M_([0, 0.02, 0], [0.1, 0.02, 0.1], M.brass, cyl)}{M_([0, 0.2, 0], [0.012, 0.36, 0.012], M.brass, cyl)}<mesh geometry={coneG} material={M.lamp} position={[0.08, 0.38, 0]} rotation={[0, 0, 0.6]} scale={[0.1, 0.12, 0.1]} castShadow /></group>
      {M_([0.4, 0.79, 0.15], [0.3, 0.02, 0.4], M.paperD, box, [0, 0.3, 0], false)}</group>
    {/* papers drying on a line */}
    {M_([X, 3.0, Z - 0.6], [7, 0.01, 0.01], M.ink, cyl, [0, 0, Math.PI / 2], false)}
    {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={plane} material={M.pinned[i % 4]} position={[X - 3 + i * 1.2, 2.68, Z - 0.6]} rotation={[0, 0, Math.sin(t * 1.5 + i) * 0.04]} scale={[0.5, 0.66, 1]} />)}
  </group>; };

// ---------- winter: snow on the street + sidewalks, light strings + wreaths on three shop fronts ----------
export const Snow: React.FC = () => { const M = mats();
  return <>{<mesh geometry={plane} material={M.snow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, (NEAR_Z + CURB_N) / 2]} scale={[90, CURB_N - NEAR_Z, 1]} receiveShadow />}
    <mesh geometry={plane} material={M.snowD} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, (CURB_N + CURB_F) / 2]} scale={[90, CURB_F - CURB_N, 1]} receiveShadow /></>; };
export const XmasLights: React.FC<{x0: number; x1: number; t: number}> = ({x0, x1, t}) => { const M = mats(), n = Math.round((x1 - x0) / 0.35);
  return <group>{M_([(x0 + x1) / 2, 3.15, NEAR_Z + 0.22], [x1 - x0, 0.012, 0.012], M.wire, box, [0, 0, 0], false)}
    {Array.from({length: n}, (_, i) => <mesh key={i} geometry={sph} material={M.bulbs[(i + Math.floor(t * 2)) % 4]} position={[x0 + (i + 0.5) * 0.35, 3.08 - Math.abs(Math.sin(i * 1.3)) * 0.05, NEAR_Z + 0.24]} scale={0.045} />)}</group>; };
export const Wreath: React.FC<{p: V3}> = ({p}) => { const M = mats();
  return <group position={p}><mesh geometry={torus} material={M.wreath} scale={0.24} castShadow />{M_([0, -0.2, 0.05], [0.12, 0.08, 0.03], M.bow, box)}</group>; };
