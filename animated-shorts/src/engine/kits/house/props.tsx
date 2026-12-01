// ENGINE kit "house" (08_house): the ugly $1 house and its rooms, each at its own origin (the downtown block stays at x 0, z 0..28):
//   YARD     (0, 0, -150)  the crooked two-storey house (front faces +z), porch, dead tree, broken fence, overgrown lawn, sign
//   STAIRS   (40, 0, -150) hall with the screaming staircase (cracked / fixed), peeling wallpaper, crooked portrait, cobweb lamp
//   ATTIC    (80, 0, -150) sloped roof with a hole + light shaft, drip bucket, boxes, rocking chair
//   BEDROOM  (120, 0, -150) bed, moon window, nightstand candle
//   BASEMENT (160, 0, -150) brick walls, pipes that rattle, crate table, candle, the loose brick, the tin box, deeds, the Main Street map
// + town props: the betting chalkboard. Flat toon materials + painted canvas textures. Geometries built ONCE at module level.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawPlaque} from '../../look/draw';
import {pop, type V3} from '../../core/clock';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', HAND = '"Patrick Hand", "Comic Sans MS", cursive', SERIF = 'Georgia, "Times New Roman", serif';
export const YARD: V3 = [0, 0, -150], STAIRS: V3 = [40, 0, -150], ATTIC: V3 = [80, 0, -150], BEDROOM: V3 = [120, 0, -150], BASEMENT: V3 = [160, 0, -150];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), plane = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 28), sph = new THREE.SphereGeometry(1, 14, 10);
const skyG = new THREE.SphereGeometry(140, 24, 12), cone4 = new THREE.ConeGeometry(1, 1, 4), coneR = new THREE.ConeGeometry(1, 1, 12), flameG = new THREE.SphereGeometry(1, 10, 8), beamG = new THREE.CylinderGeometry(0.5, 1, 1, 16, 1, true);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const plq = (l: [string, number, string?][], o: Parameters<typeof drawPlaque>[1]) => lookToon({map: drawPlaque(l, o), emissive: '#1a1410'});
const pat = (w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, rep?: [number, number], seed = 3) => { const c = cv(w, h); f(c.getContext('2d')!, R(seed)); return lookToon({map: tex(c, rep)}); };

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const sky = (top: string, mid: string, bot: string) => { const c = cv(16, 256), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
    return new THREE.MeshBasicMaterial({map: tex(c), side: THREE.BackSide, fog: false, depthWrite: false}); };
  const siding = pat(256, 256, (g, r) => { g.fillStyle = '#6f6577'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 28) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, 256, 4); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, y + 4, 256, 3); }
    for (let i = 0; i < 26; i++) { g.fillStyle = r() > 0.5 ? 'rgba(40,30,40,.25)' : 'rgba(200,190,200,.18)'; g.fillRect(r() * 256, r() * 256, 10 + r() * 40, 6 + r() * 14); } }, [3, 3], 5);
  const sidingNew = pat(256, 256, (g) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 28) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y, 256, 4); } }, [3, 3]);
  const grass = pat(256, 256, (g, r) => { g.fillStyle = '#5d7a3e'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { g.fillStyle = r() > 0.5 ? 'rgba(30,50,20,.35)' : 'rgba(170,190,90,.25)'; g.fillRect(r() * 256, r() * 256, 2, 4 + r() * 6); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,95,50,.35)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 14, 4 + r() * 6, 0, 0, 7); g.fill(); } }, [14, 10], 7);
  const wallpaper = pat(256, 256, (g, r) => { g.fillStyle = '#8a6a5a'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(240,220,180,.18)'; for (let x = 0; x < 256; x += 32) for (let y = (x / 32) % 2 * 16; y < 256; y += 32) { g.beginPath(); g.arc(x + 16, y + 8, 6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(30,20,20,.25)'; for (let i = 0; i < 6; i++) { g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.lineTo(x + 30, y + 10); g.lineTo(x + 18, y + 50); g.fill(); } }, [4, 2], 11);
  const brick = pat(256, 256, (g, r) => { g.fillStyle = '#4a3a36'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) { const k = 0.75 + r() * 0.3; g.fillStyle = `rgb(${Math.round(150 * k)},${Math.round(80 * k)},${Math.round(62 * k)})`; g.fillRect(x + 3, y + 3, 58, 26); } }, [5, 3], 13);
  const boards = pat(256, 256, (g, r) => { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(40,25,15,.4)'; for (let x = 0; x < 256; x += 42) g.fillRect(x, 0, 3, 256); for (let i = 0; i < 50; i++) { g.fillStyle = 'rgba(40,25,15,.18)'; g.fillRect(r() * 256, r() * 256, 1, 20 + r() * 40); } }, [5, 5], 17);
  const stone = pat(256, 256, (g, r) => { g.fillStyle = '#6a6460'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = r() > 0.5 ? 'rgba(0,0,0,.15)' : 'rgba(255,255,255,.06)'; g.fillRect(r() * 256, r() * 256, 3, 3); } }, [6, 6], 19);
  const moonWin = (() => { const c = cv(256, 320), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#0e1630'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
    g.fillStyle = '#f4f0d8'; g.beginPath(); g.arc(170, 90, 38, 0, 7); g.fill(); g.fillStyle = '#d8d2b8'; for (const [x, y, r] of [[160, 80, 7], [182, 104, 5], [176, 74, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#0a0f20'; g.beginPath(); g.moveTo(0, 320); for (let x = 0; x <= 256; x += 16) g.lineTo(x, 250 - Math.sin(x * 0.07) * 20 - (x % 32 ? 0 : 18)); g.lineTo(256, 320); g.fill(); return lookToon({map: tex(c), emissive: '#4a5070'}); })();
  const mapCanvas = (k: number, stamp: number) => { const c = cv(1024, 640), g = c.getContext('2d')!; g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, 1024, 640); g.strokeStyle = 'rgba(120,80,40,.35)'; g.lineWidth = 3;
    g.fillStyle = INK; g.font = `900 46px ${SERIF}`; g.textAlign = 'center'; g.fillText('MAIN STREET · PINECREST', 512, 64);
    g.fillStyle = '#9a8a70'; g.fillRect(40, 290, 944, 70); g.fillStyle = '#e8d8b0'; for (let x = 60; x < 980; x += 70) g.fillRect(x, 322, 36, 6);
    const lots = 12, w = 944 / lots; let n = 0;
    for (let row = 0; row < 2; row++) for (let i = 0; i < lots; i++) { const x = 40 + i * w, y = row ? 380 : 100, h = 170, empty = (i * 7 + row * 3) % 3 !== 0;
      g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x + 4, y, w - 8, h);
      if (empty) { const on = (n++ / 16) < k; g.fillStyle = on ? 'rgba(200,40,40,.55)' : 'rgba(255,255,255,.2)'; g.fillRect(x + 6, y + 2, w - 12, h - 4); if (on) { g.fillStyle = '#7a1a1a'; g.font = `900 20px ${FONT}`; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-Math.PI / 2); g.fillText('LOT', 0, 8); g.restore(); } }
      else { g.fillStyle = '#c8b890'; g.fillRect(x + 12, y + 20, w - 24, h - 40); } }
    if (stamp > 0) { g.save(); g.translate(760, 520); g.rotate(-0.15); g.globalAlpha = Math.min(1, stamp); g.strokeStyle = '#b2202a'; g.lineWidth = 10; g.strokeRect(-200, -60, 400, 120); g.fillStyle = '#b2202a'; g.font = `900 52px ${FONT}`; g.fillText('OWNER: WALTER', 0, 18); g.restore(); }
    return lookToon({map: tex(c), emissive: '#2a2010'}); };
  const deed = (() => { const c = cv(512, 680), g = c.getContext('2d')!; g.fillStyle = '#efe2c0'; g.fillRect(0, 0, 512, 680); g.strokeStyle = '#7a5a2a'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 652); g.fillStyle = INK; g.textAlign = 'center';
    g.font = `italic 900 64px ${SERIF}`; g.fillText('Deed', 256, 120); g.font = `700 26px ${SERIF}`; g.fillText('LOT 7 · MAIN STREET', 256, 170); g.fillStyle = 'rgba(36,23,38,.4)'; for (let i = 0; i < 9; i++) g.fillRect(60, 220 + i * 40, 392 - (i % 3) * 50, 8);
    g.fillStyle = '#b2202a'; g.beginPath(); g.arc(380, 590, 46, 0, 7); g.fill(); g.fillStyle = '#7a1a1a'; g.font = `900 22px ${FONT}`; g.fillText('SEAL', 380, 598); g.fillStyle = '#1a3a9a'; g.font = `40px ${HAND}`; g.fillText('H. Crane, 1889', 180, 600); return lookToon({map: tex(c), emissive: '#202010', side: THREE.DoubleSide}); })();
  const bets = (() => { const c = cv(768, 960), g = c.getContext('2d')!; g.fillStyle = '#26332e'; g.fillRect(0, 0, 768, 960); g.strokeStyle = '#8a5a32'; g.lineWidth = 26; g.strokeRect(13, 13, 742, 934); g.fillStyle = '#f4f0e6'; g.textAlign = 'center';
    g.font = `700 70px ${HAND}`; g.fillText('HOW LONG', 384, 120); g.fillText('WILL WALTER', 384, 200); g.fillText('LAST?', 384, 280); g.fillRect(120, 310, 528, 5); g.textAlign = 'left'; g.font = `700 58px ${HAND}`;
    [['1 NIGHT', '3 : 1'], ['1 WEEK', '2 : 1'], ['1 MONTH', '9 : 1'], ['FOREVER', '100 : 1']].forEach(([a, b], i) => { g.fillText(a, 90, 420 + i * 120); g.textAlign = 'right'; g.fillText(b, 680, 420 + i * 120); g.textAlign = 'left'; });
    g.strokeStyle = '#f4f0e6'; g.lineWidth = 6; g.beginPath(); g.ellipse(250, 520, 190, 56, 0, 0, 7); g.stroke(); return lookToon({map: tex(c), emissive: '#101814'}); })();
  return {
    skyDay: sky('#7aa8d8', '#bcd4e4', '#efe6d0'), skyGrey: sky('#6a7488', '#9aa2b0', '#cfcac0'), skyNight: sky('#060a1c', '#16224a', '#2a3460'), skyGold: sky('#e8a060', '#f4c890', '#fbe8c0'),
    siding, sidingNew, grass, wallpaper, brick, boards, stone, moonWin, deed, bets, mapCanvas,
    ink: toon(INK), trim: toon('#cfc6b8'), trimD: toon('#9a9088'), roof: toon('#3a3238'), roofD: toon('#2a242a'), door: toon('#4a2e22'), glass: toon('#2a3448'), glassLit: toon('#f4c870', {emissive: '#a0702a'}),
    plank: toon('#8a6a48'), plankNew: toon('#d8a868'), plankD: toon('#5a4230'), bark: toon('#3a2e2a'), fence: toon('#a89a88'), dirt: toon('#6a5440'),
    bed: toon('#7a8ab0'), sheet: toon('#e8e2d8'), wood: toon('#7a4a2a'), woodD: toon('#4a2e1e'), pipe: toon('#7a6a60'), pipeD: toon('#4a4038'), rust: toon('#8a4a2a'), tin: toon('#8a8478'), tinD: toon('#5a5650'),
    wax: toon('#f4ead0'), flame: new THREE.MeshBasicMaterial({color: '#ffcc55', fog: false}), flameO: new THREE.MeshBasicMaterial({color: '#ff8a2a', transparent: true, opacity: 0.55, depthWrite: false, fog: false}),
    beam: new THREE.MeshBasicMaterial({color: '#fff2c8', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false}),
    water: toon('#6a9ad0', {emissive: '#203a6a'}), web: new THREE.MeshBasicMaterial({color: '#e8e8f0', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide}),
    frame: toon('#b8902a'), portrait: toon('#5a4a6a'), box1: toon('#a87a4a'), box2: toon('#8a6a3a'), chair: toon('#6a4a32'), lamp: toon('#d8c898'), podium: toon('#6a3a22'), gavel: toon('#4a2e1e'),
    paint: toon('#e8dcc0'), hammer: toon('#3a3a42'), red: toon('#c8432a'), gold: toon('#d9a84a', {emissive: '#3a2a08'}), copper: toon('#c8743a', {emissive: '#2a1206'}),
    leaf: toon('#3f6a32'), brickLoose: toon('#9a5a44'), far: ['#7a6a5a', '#8a7a6a', '#6a7a8a', '#8a6a5a'].map((c) => toon(c)),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.25, depthWrite: false}),
    signSale: plq([['FOR SALE', 1, '#f6e7b4'], ['$1', 1.6, '#f2b234']], {w: 768, h: 512, bg: '#5a3a22', border: '#f6e7b4', rivets: true}),
    signSold: plq([['SOLD', 1.4, '#f6e7b4'], ['$1', 1.2, '#f2b234']], {w: 768, h: 512, bg: '#b2202a', border: '#f6e7b4', rivets: true}),
    signKeep: plq([['KEEP OUT', 1, '#241726']], {w: 768, h: 256, bg: '#e8dcc0', border: '#241726'}),
    cityHall: plq([['CITY HALL', 1.2, '#f2e3c0'], ['PINECREST', 0.6, '#e9b64a']], {w: 1024, h: 288, bg: '#2a3a5a', border: '#e9b64a', rivets: true}),
  };
}
const mats = () => (MM ??= makeMats());
export const houseMats = mats;
const mapCache = new Map<string, THREE.Material>();
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;

export type SkyKind = 'day' | 'grey' | 'night' | 'gold';
export const Sky: React.FC<{p: V3; kind: SkyKind}> = ({p, kind}) => { const M = mats(); const m = kind === 'night' ? M.skyNight : kind === 'grey' ? M.skyGrey : kind === 'gold' ? M.skyGold : M.skyDay;
  return <mesh geometry={skyG} material={m} position={[p[0], 0, p[2]]} renderOrder={-10} />; };

const Tree: React.FC<{p: V3; s?: number; dead?: boolean}> = ({p, s = 1, dead}) => { const M = mats();
  return <group position={p} scale={s}>{M_([0, 1.3, 0], [0.16, 2.6, 0.16], M.bark, cyl)}
    {dead ? [[-0.7, 2.3, 0.5], [0.6, 2.6, -0.6], [0.2, 3.0, 0.3], [-0.4, 1.8, -0.9]].map(([x, y, r], i) => <mesh key={i} geometry={cyl} material={M.bark} position={[x / 2, y, 0]} rotation={[0, i, r]} scale={[0.05, 1.3, 0.05]} castShadow />)
      : <>{M_([0, 2.9, 0], [1.1, 1.0, 1.1], M.leaf, sph)}</>}</group>; };

// ---------- YARD: the house (front plane z = -150, faces +z) ----------
export const PORCH: V3 = [YARD[0], 0.42, YARD[2] + 1.3];
export const SIGN_P: V3 = [YARD[0] + 3.2, 0, YARD[2] + 5.2];
export const PODIUM_P: V3 = [YARD[0] - 1.2, 0.42, YARD[2] + 1.6];
export const YardSet: React.FC<{sky: SkyKind; sold?: number; fixed?: boolean; lit?: boolean}> = ({sky, sold = 0, fixed, lit}) => { const M = mats(), X = YARD[0], Z = YARD[2], wall = fixed ? M.sidingNew : M.siding;
  return <group>
    <Sky p={YARD} kind={sky} />
    <mesh geometry={plane} material={M.grass} rotation={[-Math.PI / 2, 0, 0]} position={[X, 0, Z + 4]} scale={[80, 40, 1]} receiveShadow />
    {M_([X, 0.01, Z + 5], [1.3, 0.02, 7], M.dirt, box, [0, 0, 0], false)}
    {/* the crooked house */}
    <group position={[X, 0, Z]} rotation={[0, 0, fixed ? 0 : 0.012]}>
      {M_([0, 3.2, -3.5], [7.2, 6.4, 7], wall)}
      <mesh geometry={cone4} material={M.roof} position={[0, 7.6, -3.5]} rotation={[0, Math.PI / 4, fixed ? 0 : 0.03]} scale={[5.6, 2.8, 5.4]} castShadow />
      {!fixed && M_([1.4, 7.3, -1.2], [0.9, 0.5, 0.2], M.ink, box, [0.6, 0, 0.2], false)}
      {M_([-2.2, 7.2, -3.5], [0.6, 2.0, 0.6], M.roofD)}
      {/* porch: floor, steps, posts, sagging roof */}
      {M_([0, 0.2, 1.1], [5.4, 0.4, 2.2], M.plank)}{[0.08, 0.24].map((y, i) => M_([0, y / 2, 2.4 + i * 0.3 - 0.3], [1.6, y, 0.3], M.plankD))}
      {[-2.5, -0.9, 0.9, 2.5].map((x) => M_([x, 1.45, 2.05], [0.14, 2.1, 0.14], M.trim))}
      {M_([0, 2.6, 1.15], [5.8, 0.12, 2.4], M.roofD, box, [fixed ? 0 : 0.07, 0, fixed ? 0 : -0.03])}
      {/* door + windows (boarded unless fixed) */}
      {M_([0, 1.35, 0.04], [1.1, 1.9, 0.08], M.door)}{M_([0, 1.35, 0.02], [1.3, 2.1, 0.04], M.trimD)}{M_([0.38, 1.3, 0.1], [0.07, 0.07, 0.07], M.gold, sph)}
      {[[-2.3, 1.7], [2.3, 1.7], [-2.3, 4.6], [0, 4.6], [2.3, 4.6]].map(([x, y], i) => <group key={i} position={[x, y, 0.04]}>
        {M_([0, 0, 0], [1.2, 1.4, 0.06], M.trimD)}{M_([0, 0, 0.03], [1.0, 1.2, 0.03], lit && i === 4 ? M.glassLit : M.glass, box, [0, 0, 0], false)}
        {!fixed && i !== 3 && [[-0.35, 0.5], [0.3, -0.45]].map(([o, rz], j) => M_([0, o * 0.4, 0.08], [1.25, 0.16, 0.04], M.plank, box, [0, 0, rz]))}
        {!fixed && M_([0.8, 0, 0.06], [0.3, 1.3, 0.04], M.plankD, box, [0, 0, 0.25 * (i % 2 ? 1 : -1)])}</group>)}
    </group>
    <Tree p={[X - 6.2, 0, Z + 2.5]} s={1.25} dead={!fixed} /><Tree p={[X + 7.5, 0, Z - 1]} s={1.4} dead={!fixed} />
    {/* broken fence along the front */}
    {Array.from({length: 22}, (_, i) => { const x = X - 10.5 + i * 1.0; if (Math.abs(x - X) < 0.9) return null; const miss = !fixed && (i === 4 || i === 15); if (miss) return null;
      return <group key={i}>{M_([x, 0.5, Z + 8], [0.1, 1.0, 0.06], M.fence, box, [0, 0, !fixed && i % 5 === 2 ? 0.3 : 0])}</group>; })}
    {M_([X - 5.5, 0.75, Z + 8], [10, 0.08, 0.05], M.fence)}{M_([X + 5.5, 0.75, Z + 8], [10, 0.08, 0.05], M.fence)}
    {/* the sale sign on its post */}
    <group position={SIGN_P}>{M_([0, 0.6, 0], [0.08, 1.2, 0.08], M.plankD)}{M_([0, 1.25, 0.05], [1.1, 0.72, 0.05], sold > 0 ? M.signSold : M.signSale, box, [0, -0.25, 0])}</group>
    {!fixed && <group position={[X - 3.4, 0, Z + 6.2]}>{M_([0, 0.45, 0], [0.07, 0.9, 0.07], M.plankD)}{M_([0, 0.95, 0.04], [0.8, 0.28, 0.04], M.signKeep, box, [0, 0.2, 0.1])}</group>}
    {/* distant houses + hills for depth */}
    {[[-22, -20, '#7a6a5a'], [-14, -26, '#8a7a6a'], [16, -22, '#6a7a8a'], [24, -18, '#8a6a5a']].map(([x, z, c], i) => <group key={i}>{M_([X + (x as number), 1.6, Z + (z as number)], [5, 3.2, 4], M.far[i])}<mesh geometry={cone4} material={M.roof} position={[X + (x as number), 3.9, Z + (z as number)]} rotation={[0, Math.PI / 4, 0]} scale={[3.8, 1.4, 3.2]} /></group>)}
  </group>; };
/** the auction podium + gavel (k = gavel bang 0..1) */
export const Podium: React.FC<{p: V3; bang?: number}> = ({p, bang = 0}) => { const M = mats();
  return <group position={p}>{M_([0, 0.45, 0], [0.7, 0.9, 0.5], M.podium)}{M_([0, 0.93, 0], [0.8, 0.06, 0.6], M.woodD)}
    <group position={[0.2, 0.98, 0.05]} rotation={[0, 0, -0.9 * (1 - Math.min(1, bang))]}>{M_([0.12, 0.02, 0], [0.24, 0.025, 0.025], M.gavel, box)}{M_([0.25, 0.04, 0], [0.04, 0.06, 0.08], M.gavel, cyl, [Math.PI / 2, 0, 0])}</group></group>; };

// ---------- generic interior shell: floor, back wall (z -d/2), side walls, open front ----------
const Shell: React.FC<{p: V3; w: number; d: number; h: number; wall: THREE.Material; floor: THREE.Material; ceil?: THREE.Material}> = ({p, w, d, h, wall, floor, ceil}) =>
  <group position={p}>{M_([0, -0.05, 0], [w, 0.1, d], floor)}{M_([0, h / 2, -d / 2], [w, h, 0.12], wall, box, [0, 0, 0], false)}
    {[-1, 1].map((sx) => <group key={sx}>{M_([sx * w / 2, h / 2, 0], [0.12, h, d], wall, box, [0, 0, 0], false)}</group>)}
    {ceil && M_([0, h + 0.05, 0], [w, 0.1, d], ceil, box, [0, 0, 0], false)}</group>;
const Web: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r = [0, 0, 0], s = 0.6}) => <mesh geometry={circ} material={mats().web} position={p} rotation={r} scale={s} />;

// ---------- STAIRS hall: staircase rising toward -x along the back wall ----------
export const StairsSet: React.FC<{fixed?: boolean; shake?: number}> = ({fixed, shake = 0}) => { const M = mats(), [X, , Z] = STAIRS;
  return <group>
    <Shell p={STAIRS} w={8} d={7} h={4.4} wall={fixed ? M.sidingNew : M.wallpaper} floor={M.boards} ceil={M.woodD} />
    <group position={[X + 1.6, 0, Z - 2.2]}>
      {Array.from({length: 12}, (_, i) => { const cracked = !fixed && (i === 3 || i === 7 || i === 10), j = cracked ? Math.sin((shake + i) * 9) * 0.02 * Math.min(1, shake) : 0;
        return <group key={i}>{M_([-i * 0.34, 0.1 + i * 0.3 + j, 0], [0.36, 0.08, 1.3], fixed ? M.plankNew : cracked ? M.plankD : M.plank, box, [0, 0, cracked ? 0.08 : 0])}{M_([-i * 0.34, i * 0.15 + 0.05, -0.0], [0.34, i * 0.3 + 0.1, 1.28], M.woodD, box, [0, 0, 0], false)}</group>; })}
      {Array.from({length: 7}, (_, i) => M_([-i * 0.62, 0.65 + i * 0.55, 0.62], [0.05, 1.0, 0.05], M.wood))}
      <mesh geometry={box} material={M.wood} position={[-1.85, 2.4, 0.62]} rotation={[0, 0, Math.atan2(3.6, -4.08)]} scale={[4.9, 0.07, 0.07]} castShadow />
    </group>
    {/* crooked portrait + lamp + webs */}
    <group position={[X - 2.6, 2.3, Z - 3.42]} rotation={[0, 0, fixed ? 0 : 0.18]}>{M_([0, 0, 0], [0.9, 1.1, 0.06], M.frame)}{M_([0, 0, 0.035], [0.72, 0.92, 0.02], M.portrait, box, [0, 0, 0], false)}{M_([0, 0.22, 0.05], [0.24, 0.26, 0.01], M.trim, circ, [0, 0, 0], false)}</group>
    {M_([X + 0.2, 3.9, Z - 0.5], [0.02, 1.0, 0.02], M.ink, cyl)}{M_([X + 0.2, 3.35, Z - 0.5], [0.3, 0.22, 0.3], M.lamp, coneR)}
    {!fixed && <><Web p={[X - 3.85, 4.0, Z - 3.3]} r={[0, Math.PI / 4, 0]} /><Web p={[X + 3.85, 4.0, Z - 3.3]} r={[0, -Math.PI / 4, 0]} s={0.5} /></>}
    {M_([X - 3.2, 0.5, Z - 2.8], [0.8, 1.0, 0.5], M.box1)}{M_([X - 3.0, 1.15, Z - 2.8], [0.5, 0.3, 0.4], M.box2)}
  </group>; };

// ---------- ATTIC: sloped roof, the hole + a light shaft, drip bucket ----------
export const ATTIC_BUCKET: V3 = [ATTIC[0] + 0.6, 0, ATTIC[2] - 0.6];
export const AtticSet: React.FC<{t: number}> = ({t}) => { const M = mats(), [X, , Z] = ATTIC, u = (t * 1.6) % 1;
  return <group>
    {M_([X, -0.05, Z], [8, 0.1, 7], M.boards)}{M_([X, 1.6, Z - 3.5], [8, 3.2, 0.12], M.boards, box, [0, 0, 0], false)}
    {[-1, 1].map((sx) => <mesh key={sx} geometry={box} material={M.boards} position={[X + sx * 2.3, 1.9, Z]} rotation={[0, 0, -sx * 0.85]} scale={[0.12, 4.6, 7]} />)}
    {[-2, -0.7, 0.6, 1.9].map((z) => <group key={z}>{[-1, 1].map((sx) => <mesh key={sx} geometry={box} material={M.woodD} position={[X + sx * 2.2, 1.9, Z + z]} rotation={[0, 0, -sx * 0.85]} scale={[0.14, 4.4, 0.14]} castShadow />)}</group>)}
    <mesh geometry={beamG} material={M.beam} position={[X + 0.9, 2.1, Z - 0.6]} rotation={[0, 0, -0.25]} scale={[0.5, 3.6, 0.5]} />
    {/* bucket + falling drop + splash ring */}
    <group position={ATTIC_BUCKET}>{M_([0, 0.2, 0], [0.24, 0.4, 0.24], M.tin, cyl)}{M_([0, 0.36, 0], [0.21, 0.01, 0.21], M.water, cyl, [0, 0, 0], false)}
      <mesh geometry={sph} material={M.water} position={[0, 3.0 - 2.6 * u * u, 0]} scale={[0.03, 0.05, 0.03]} />
      {u > 0.9 && <mesh geometry={circ} material={M.web} position={[0, 0.375, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.05 + (u - 0.9) * 2} />}</group>
    {M_([X - 2.0, 0.4, Z - 2.4], [0.8, 0.8, 0.7], M.box1)}{M_([X - 1.6, 1.0, Z - 2.6], [0.6, 0.45, 0.5], M.box2)}{M_([X + 2.2, 0.35, Z - 2.6], [0.7, 0.7, 0.6], M.box2)}
    <group position={[X - 1.2, 0, Z - 0.8]} rotation={[0, 0.5, Math.sin(t * 2) * 0.06]}>{M_([0, 0.45, 0], [0.6, 0.06, 0.55], M.chair)}{M_([0, 0.9, -0.26], [0.6, 0.85, 0.06], M.chair)}
      <mesh geometry={box} material={M.chair} position={[0, 0.06, 0]} scale={[0.8, 0.04, 0.6]} /></group>
    <Web p={[X - 2.8, 2.6, Z - 3.3]} s={0.7} /><Web p={[X + 2.6, 2.7, Z - 3.3]} s={0.5} />
  </group>; };

// ---------- BEDROOM: bed along the back wall, moon window, nightstand candle ----------
export const BED_P: V3 = [BEDROOM[0] - 0.5, 0, BEDROOM[2] - 1.9];
export const BedroomSet: React.FC<{t: number}> = ({t}) => { const M = mats(), [X, , Z] = BEDROOM;
  return <group>
    <Shell p={BEDROOM} w={7} d={6} h={3.6} wall={M.wallpaper} floor={M.boards} ceil={M.woodD} />
    <group position={[X + 1.6, 1.9, Z - 2.93]}>{M_([0, 0, 0], [1.3, 1.6, 0.06], M.trimD)}{M_([0, 0, 0.035], [1.1, 1.4, 0.02], M.moonWin, box, [0, 0, 0], false)}{M_([0, 0, 0.05], [0.05, 1.4, 0.02], M.trimD)}{M_([0, 0, 0.05], [1.1, 0.05, 0.02], M.trimD)}</group>
    <group position={BED_P}>{M_([0, 0.25, 0.3], [1.7, 0.5, 2.1], M.bed)}{M_([0, 0.55, 0.45], [1.6, 0.12, 1.7], M.sheet)}{M_([0, 0.65, -0.55], [1.2, 0.18, 0.4], M.sheet)}{M_([0, 0.8, -0.75], [1.8, 1.6, 0.12], M.woodD)}</group>
    <group position={[X - 1.85, 0, Z - 2.3]}>{M_([0, 0.3, 0], [0.5, 0.6, 0.45], M.wood)}<Candle p={[0, 0.6, 0]} t={t} /></group>
  </group>; };

// ---------- BASEMENT: brick walls, rattling pipes, crate table, the loose brick ----------
export const BRICK_P: V3 = [BASEMENT[0] + 1.2, 0.95, BASEMENT[2] - 2.88];
export const TABLE_P: V3 = [BASEMENT[0] - 0.6, 0, BASEMENT[2] - 0.9];
export const BasementSet: React.FC<{t: number; rattle?: number; brick?: number}> = ({t, rattle = 0, brick = 0}) => { const M = mats(), [X, , Z] = BASEMENT, sh = rattle * Math.sin(t * 70) * 0.025;
  const pulled = Math.min(1, brick);
  return <group>
    <Shell p={BASEMENT} w={8} d={6} h={3.2} wall={M.brick} floor={M.stone} ceil={M.woodD} />
    {/* pipes along the back wall + one across the ceiling */}
    {[[2.6, 0.12], [2.25, 0.08]].map(([y, r], i) => <mesh key={i} geometry={cyl} material={i ? M.pipeD : M.pipe} position={[X, y + sh * (i ? -1 : 1), Z - 2.75]} rotation={[0, 0, Math.PI / 2]} scale={[r, 7.6, r]} castShadow />)}
    <mesh geometry={cyl} material={M.rust} position={[X - 2.5 + sh, 1.4, Z - 2.75]} scale={[0.1, 2.4, 0.1]} castShadow />
    {[-3, -1, 1, 3].map((x) => M_([X + x, 2.6, Z - 2.75], [0.2, 0.2, 0.2], M.pipeD, cyl, [0, 0, Math.PI / 2]))}
    {/* furnace */}
    <group position={[X - 3.0, 0, Z - 2.1]}>{M_([0, 0.8, 0], [1.0, 1.6, 0.9], M.pipeD)}{M_([0, 0.6, 0.46], [0.5, 0.4, 0.02], M.ink, box, [0, 0, 0], false)}{M_([0, 2.2, 0], [0.16, 1.3, 0.16], M.pipe, cyl)}</group>
    {/* the loose brick: pulled out toward +z, the dark cavity behind */}
    {M_([BRICK_P[0], BRICK_P[1], BRICK_P[2] - 0.02], [0.34, 0.16, 0.02], M.ink, box, [0, 0, 0], false)}
    {M_([BRICK_P[0], BRICK_P[1] - (pulled > 0.7 ? (pulled - 0.7) * 1.8 : 0), BRICK_P[2] + 0.06 + pulled * 0.32], [0.32, 0.14, 0.14], M.brickLoose, box, [pulled > 0.7 ? (pulled - 0.7) * 3 : 0, 0, 0])}
    {/* crate table + crates */}
    <group position={TABLE_P}>{M_([0, 0.35, 0], [1.4, 0.7, 0.9], M.box1)}{M_([0, 0.72, 0], [1.5, 0.04, 1.0], M.woodD)}</group>
    {M_([X + 2.6, 0.4, Z - 1.8], [0.8, 0.8, 0.8], M.box2)}{M_([X + 2.5, 1.05, Z - 1.9], [0.6, 0.5, 0.6], M.box1)}
    <Web p={[X - 3.85, 2.9, Z - 2.8]} r={[0, Math.PI / 4, 0]} s={0.6} /><Web p={[X + 3.85, 2.95, Z - 2.8]} r={[0, -Math.PI / 4, 0]} s={0.5} />
  </group>; };

/** a candle with a flickering flame */
export const Candle: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => { const M = mats(), fl = 1 + Math.sin(t * 23) * 0.12 + Math.sin(t * 37) * 0.08;
  return <group position={p} scale={s}>{M_([0, 0.005, 0], [0.12, 0.01, 0.12], M.tinD, cyl)}{M_([0, 0.1, 0], [0.035, 0.2, 0.035], M.wax, cyl)}
    <mesh geometry={flameG} material={M.flame} position={[0, 0.24, 0]} scale={[0.018, 0.04 * fl, 0.018]} /><mesh geometry={flameG} material={M.flameO} position={[0, 0.25, 0]} scale={[0.035, 0.07 * fl, 0.035]} /></group>; };
/** the rusty tin box: open 0..1 lifts the lid */
export const TinBox: React.FC<{p: V3; open?: number; s?: number; k?: number}> = ({p, open = 0, s = 1, k = 1}) => { const M = mats(), sc = s * pop(k); if (sc <= 0.001) return null;
  return <group position={p} scale={sc}>{M_([0, 0.07, 0], [0.34, 0.14, 0.22], M.rust)}{M_([0, 0.08, 0.112], [0.3, 0.1, 0.004], M.tinD, box, [0, 0, 0], false)}
    <group position={[0, 0.14, -0.11]} rotation={[-open * 1.9, 0, 0]}>{M_([0, 0.012, 0.11], [0.36, 0.025, 0.23], M.tin)}</group>
    {open > 0.3 && [0, 1, 2].map((i) => M_([0, 0.1 + i * 0.012, 0], [0.28, 0.01, 0.17], M.deed, box, [0, i * 0.15 - 0.15, 0], false))}</group>; };
/** a held / shown deed sheet (0.42 x 0.56 at s 1) */
export const Deed: React.FC<{p: V3; r?: V3; s?: number; k?: number}> = ({p, r = [0, 0, 0], s = 1, k = 1}) => { const sc = s * pop(k); if (sc <= 0.001) return null;
  return <mesh geometry={plane} material={mats().deed} position={p} rotation={r} scale={[0.42 * sc, 0.56 * sc, 1]} />; };
/** the Main Street map: k 0..1 colours the empty lots one by one; stamp 0..1 = OWNER: WALTER */
export const StreetMap: React.FC<{p: V3; r?: V3; s?: number; k: number; stamp?: number}> = ({p, r = [-Math.PI / 2, 0, 0], s = 1, k, stamp = 0}) => {
  const q = Math.round(k * 16) / 16, qs = Math.round(Math.min(1, stamp) * 4) / 4, key = q + ':' + qs; let m = mapCache.get(key); if (!m) { m = mats().mapCanvas(q, qs); mapCache.set(key, m); }
  return <mesh geometry={plane} material={m} position={p} rotation={r} scale={[1.2 * s, 0.75 * s, 1]} receiveShadow />; };
/** a hammer (swing 0..1) */
export const Hammer: React.FC<{p: V3; swing?: number}> = ({p, swing = 0}) => { const M = mats();
  return <group position={p} rotation={[0, 0, -0.4 + Math.sin(swing * Math.PI * 2) * 0.6]}>{M_([0, 0.12, 0], [0.025, 0.26, 0.025], M.wood, cyl)}{M_([0, 0.26, 0], [0.12, 0.045, 0.045], M.hammer)}</group>; };
/** the betting chalkboard on an easel (town sidewalk) */
export const BetBoard: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => { const M = mats();
  return <group position={p} rotation={[0, ry, 0]}>{[-0.42, 0.42].map((x) => M_([x, 0.75, -0.05], [0.06, 1.5, 0.05], M.woodD, box, [0.1, 0, 0]))}
    {M_([0, 1.1, 0], [0.82, 1.02, 0.04], M.woodD)}{M_([0, 1.1, 0.025], [0.76, 0.95, 0.01], M.bets, box, [0, 0, 0], false)}</group>; };
/** a plaque sign over a downtown unit (by its sign text) - re-exported from piggly for CITY HALL */
export const cityHallMat = () => mats().cityHall;
