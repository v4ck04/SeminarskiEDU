// ENGINE kit "ten" (09_ten): the rooms the ten-dollar bill travels through, each at its own origin (z -200):
//   FARM (0) barn, pigpen with a pig, haystacks, windmill, chickens   LOBBY (40) hotel front desk, bell, register, key board, stairs,
//   IOU board, palm, clock, chandelier   HALL (80) upstairs corridor with numbered doors   BUTCHER (120) glass case, hanging sausages
//   and hams, chopping block, scale   FEED (160) sacks, barrels, platform scale, lantern   TAILOR (200) sewing machine, mannequin, spools.
// + the bill (front/back canvas), the IOU board (paid 0..1). Geometries + materials built ONCE (never inside render).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawPlaque} from '../../look/draw';
import {pop, type V3} from '../../core/clock';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', HAND = '"Patrick Hand", "Comic Sans MS", cursive', SERIF = 'Georgia, "Times New Roman", serif';
export const FARM: V3 = [0, 0, -200], LOBBY: V3 = [40, 0, -200], HALL: V3 = [80, 0, -200], BUTCHER: V3 = [120, 0, -200], FEED: V3 = [160, 0, -200], TAILOR: V3 = [200, 0, -200];
const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 18), plane = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 24), sph = new THREE.SphereGeometry(1, 16, 12);
const cone4 = new THREE.ConeGeometry(1, 1, 4), cone = new THREE.ConeGeometry(1, 1, 10), torus = new THREE.TorusGeometry(1, 0.25, 8, 16), skyG = new THREE.SphereGeometry(140, 24, 12), prism = new THREE.CylinderGeometry(1, 1, 1, 3);
const toon = (c: string, o: THREE.MeshToonMaterialParameters = {}) => lookToon({color: c, ...o});
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const plq = (l: [string, number, string?][], o: Parameters<typeof drawPlaque>[1]) => lookToon({map: drawPlaque(l, o), emissive: '#1a1410'});
const pat = (w: number, h: number, f: (g: CanvasRenderingContext2D, r: () => number) => void, rep?: [number, number], seed = 3) => { const c = cv(w, h); f(c.getContext('2d')!, R(seed)); return lookToon({map: tex(c, rep)}); };

function billCanvas(back: boolean) {
  const c = cv(512, 224), g = c.getContext('2d')!; g.fillStyle = back ? '#7fae8a' : '#d8e4c4'; g.fillRect(0, 0, 512, 224);
  g.strokeStyle = '#2f5a3a'; g.lineWidth = 10; g.strokeRect(6, 6, 500, 212); g.lineWidth = 2; g.strokeRect(20, 20, 472, 184);
  g.fillStyle = '#2f5a3a'; g.font = `900 64px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [x, y] of [[56, 52], [456, 52], [56, 172], [456, 172]]) g.fillText('10', x, y);
  if (!back) { g.beginPath(); g.ellipse(256, 112, 62, 74, 0, 0, 7); g.fillStyle = '#b8cca8'; g.fill(); g.strokeStyle = '#2f5a3a'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#2f5a3a'; g.beginPath(); g.arc(256, 96, 24, 0, 7); g.fill(); g.fillRect(226, 120, 60, 44); g.font = `700 18px ${SERIF}`; g.fillText('THE UNITED STATES OF AMERICA', 256, 30); g.fillText('TEN DOLLARS', 256, 200); }
  else { g.font = `900 92px ${SERIF}`; g.fillText('TEN', 256, 116); }
  return c;
}
function iouCanvas(paid: boolean, seed: number) {
  const c = cv(256, 200), g = c.getContext('2d')!, r = R(seed); g.fillStyle = ['#fbf3e0', '#f6e7b4', '#fde2d0', '#e8f0e0'][seed % 4]; g.fillRect(0, 0, 256, 200);
  g.fillStyle = INK; g.font = `700 40px ${HAND}`; g.textAlign = 'center'; g.fillText('I.O.U.', 128, 52); g.font = `30px ${HAND}`;
  g.fillText(['$2 meat', '$3 pig', '$2 grain', '$3 suit', '$1 room', '50¢ eggs'][seed % 6], 128, 110); g.fillRect(40, 130 + r() * 4, 176, 3);
  if (paid) { g.save(); g.translate(128, 120); g.rotate(-0.3); g.strokeStyle = '#1f8a3a'; g.lineWidth = 9; g.strokeRect(-100, -38, 200, 76); g.fillStyle = '#1f8a3a'; g.font = `900 52px ${FONT}`; g.fillText('PAID', 0, 18); g.restore(); }
  return c;
}

let MM: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const sky = (top: string, mid: string, bot: string) => { const c = cv(16, 256), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
    return new THREE.MeshBasicMaterial({map: tex(c), side: THREE.BackSide, fog: false, depthWrite: false}); };
  const checker = pat(256, 256, (g) => { g.fillStyle = '#ece4d4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a3a48'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); }, [10, 8]);
  const wpaper = (a: string, b: string, seed: number) => pat(256, 256, (g, r) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256);
    for (let y = 16; y < 256; y += 64) for (let x = 16; x < 256; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(r() * 256, r() * 256, 40, 30); } }, [5, 2], seed);
  const planks = (c1: string, seed: number, rep: [number, number] = [6, 6]) => pat(256, 256, (g, r) => { g.fillStyle = c1; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(40,25,15,.35)'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 70; i++) { g.fillStyle = r() > 0.5 ? 'rgba(40,25,15,.18)' : 'rgba(255,240,210,.08)'; g.fillRect(r() * 256, r() * 256, 30 + r() * 70, 1.5); } }, rep, seed);
  const tiles = pat(256, 256, (g) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c8c4ba'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [8, 4]);
  const dirt = pat(256, 256, (g, r) => { g.fillStyle = '#b08a5a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2000; i++) { g.fillStyle = r() > 0.5 ? 'rgba(90,60,30,.25)' : 'rgba(240,210,160,.2)'; g.fillRect(r() * 256, r() * 256, 2, 2); }
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(110,140,60,.4)'; g.fillRect(r() * 256, r() * 256, 3, 8); } }, [20, 20], 9);
  const mud = pat(128, 128, (g, r) => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(40,25,10,.4)'; g.beginPath(); g.ellipse(r() * 128, r() * 128, 6 + r() * 10, 3 + r() * 5, 0, 0, 7); g.fill(); } }, [2, 2], 21);
  const barn = pat(256, 256, (g) => { g.fillStyle = '#a8322a'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 0; x < 256; x += 24) g.fillRect(x, 0, 3, 256); }, [4, 2]);
  const sack = (t: string) => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#d8c49a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,90,50,.25)'; for (let i = 0; i < 256; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); }
    g.fillStyle = '#8a3a22'; g.font = `900 52px ${FONT}`; g.textAlign = 'center'; g.fillText(t, 128, 150); g.strokeStyle = '#2f5a3a'; g.lineWidth = 6; g.strokeRect(30, 90, 196, 84); return lookToon({map: tex(c)}); };
  const chalk = (lines: string[]) => { const c = cv(512, 640), g = c.getContext('2d')!; g.fillStyle = '#26332e'; g.fillRect(0, 0, 512, 640); g.strokeStyle = '#8a5a32'; g.lineWidth = 22; g.strokeRect(11, 11, 490, 618);
    g.fillStyle = '#f4f0e6'; g.font = `700 54px ${HAND}`; g.textAlign = 'center'; lines.forEach((l, i) => g.fillText(l, 256, 100 + i * 95)); return lookToon({map: tex(c), emissive: '#101814'}); };
  const keys = (() => { const c = cv(512, 384), g = c.getContext('2d')!; g.fillStyle = '#6a3a22'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#3a2214'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 370);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 70 + k * 120, y = 70 + r * 110; g.fillStyle = '#d9a84a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillRect(x - 3, y, 6, 36);
      g.fillStyle = '#f6e7b4'; g.fillRect(x - 22, y + 36, 44, 30); g.fillStyle = INK; g.font = `900 22px ${FONT}`; g.textAlign = 'center'; g.fillText(String(r * 4 + k + 1), x, y + 60); } return lookToon({map: tex(c)}); })();
  const register = (() => { const c = cv(512, 320), g = c.getContext('2d')!; g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#c8c0b0'; g.fillRect(252, 0, 8, 320); g.fillStyle = INK; g.font = `30px ${HAND}`;
    ['Guests', 'Mr. Pike', 'Mrs. Hale', '—', '—'].forEach((t, i) => g.fillText(t, 30, 50 + i * 52)); ['Rooms', '3', '5', '', ''].forEach((t, i) => g.fillText(t, 290, 50 + i * 52)); return lookToon({map: tex(c)}); })();
  const clockFace = (() => { const c = cv(256, 256), g = c.getContext('2d')!; g.fillStyle = '#fbf3e0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.fillStyle = INK;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 4, 8, 8); } g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(178, 140); g.stroke(); return lookToon({map: tex(c)}); })();
  return {
    skyDust: sky('#d8b480', '#ecd2a0', '#f4e4c4'), skyNight: sky('#060a1c', '#16224a', '#2a3460'),
    checker, dirt, mud, barn, tiles, keys, register, clockFace,
    wpLobby: wpaper('#2f5a4a', '#376a58', 31), wpTailor: wpaper('#d8a0a8', '#e2b0b6', 33), wpHall: wpaper('#8a5a3a', '#965f3e', 35),
    floorWood: planks('#8a5a32', 41), wallWood: planks('#9a6a3e', 43, [4, 3]), floorFeed: planks('#7a5432', 45),
    sackFeed: sack('FEED'), sackGrain: sack('GRAIN'), sackSeed: sack('SEED'),
    meatBoard: chalk(['PRICES', 'CHOPS 15¢', 'HAM 20¢', 'SAUSAGE 9¢']), feedBoard: chalk(['FEED & SEED', 'GRAIN 4¢ lb', 'OATS 3¢ lb', 'NO CREDIT']),
    ink: toon(INK), wood: toon('#7a4a2a'), woodD: toon('#4a2e1e'), woodL: toon('#b07a48'), brass: toon('#d9a84a', {emissive: '#3a2a08'}), white: toon('#f8f4ea'), cream: toon('#f4ead6'),
    green: toon('#3f6a32'), leaf: toon('#4f8a3a'), pot: toon('#a8582a'), red: toon('#c8432a'), meat: toon('#c8584a'), meatD: toon('#9a3a32'), fat: toon('#f4dcc8'), sausage: toon('#a84a32'), ham: toon('#b8603a'),
    steel: toon('#b8c0c8'), steelD: toon('#707884'), glass: new THREE.MeshToonMaterial({color: '#d8eef4', transparent: true, opacity: 0.25, depthWrite: false}), pig: toon('#f4a8a8'), pigD: toon('#d88888'),
    hay: toon('#e8c060'), hayD: toon('#c89a40'), roof: toon('#4a3a3a'), trim: toon('#f4ead6'), fence: toon('#a88a60'), chick: toon('#f8f4ea'), comb: toon('#d8322a'), beak: toon('#f2b234'),
    barrel: toon('#8a5a32'), hoop: toon('#3a3640'), lantern: toon('#f8d080', {emissive: '#a07020'}), lamp: toon('#f8e0a0', {emissive: '#8a6a20'}), rug: toon('#8a2a2a'), rugB: toon('#3a4a6a'),
    machine: toon('#1e1e26'), gold: toon('#d9a84a', {emissive: '#3a2a08'}), suit: toon('#4a4a5a'), dummy: toon('#e8d8b8'), spools: ['#c8432a', '#2f6f73', '#f2b234', '#8a5ab0', '#3f8a4a', '#2a5f9a'].map((c) => toon(c)),
    fabric: ['#c8432a', '#3a4a6a', '#e8c060', '#6a8a5a'].map((c) => toon(c)), mirror: toon('#bcd4e4', {emissive: '#304050'}), door: toon('#5a3420'), doorN: toon('#f6e7b4'), sconce: toon('#f8e0a0', {emissive: '#a07020'}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.25, depthWrite: false}),
    billF: lookToon({map: tex(billCanvas(false)), emissive: '#1a2a1a', side: THREE.FrontSide}), billB: lookToon({map: tex(billCanvas(true)), emissive: '#1a2a1a', side: THREE.FrontSide}),
    iou: [0, 1, 2, 3, 4, 5].map((i) => lookToon({map: tex(iouCanvas(false, i)), emissive: '#202020'})), iouPaid: [0, 1, 2, 3, 4, 5].map((i) => lookToon({map: tex(iouCanvas(true, i)), emissive: '#202020'})), cork: toon('#b8885a'),
    hotelSign: plq([['HOTEL DUSTVILLE', 1.3, '#f6e7b4'], ['ROOMS · BATHS · MEALS', 0.6, '#f2b234']], {w: 1024, h: 288, bg: '#5a2a22', border: '#f6e7b4', rivets: true}),
    nums: [1, 2, 3, 4, 5, 6].map((n) => plq([[String(n), 1, '#241726']], {w: 128, h: 128, bg: '#d9a84a', border: '#241726'})),
  };
}
const mats = () => (MM ??= makeMats());
export const tenMats = mats;
const M_ = (p: V3, s: V3, m: THREE.Material, g: THREE.BufferGeometry = box, r: V3 = [0, 0, 0], sh = true) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={sh} receiveShadow />;
const Shell: React.FC<{p: V3; w: number; d: number; h: number; wall: THREE.Material; floor: THREE.Material; ceil?: THREE.Material; wains?: THREE.Material}> = ({p, w, d, h, wall, floor, ceil, wains}) =>
  <group position={p}>{M_([0, -0.05, 0], [w, 0.1, d], floor)}{M_([0, h / 2, -d / 2], [w, h, 0.12], wall, box, [0, 0, 0], false)}
    {[-1, 1].map((sx) => <group key={sx}>{M_([sx * w / 2, h / 2, 0], [0.12, h, d], wall, box, [0, 0, 0], false)}
      {wains && M_([sx * (w / 2 - 0.07), 0.55, 0], [0.04, 1.1, d], wains, box, [0, 0, 0], false)}</group>)}
    {wains && <>{M_([0, 0.55, -d / 2 + 0.07], [w, 1.1, 0.04], wains, box, [0, 0, 0], false)}{M_([0, 1.12, -d / 2 + 0.09], [w, 0.06, 0.05], mats().woodD, box, [0, 0, 0], false)}</>}
    {ceil && M_([0, h + 0.05, 0], [w, 0.1, d], ceil, box, [0, 0, 0], false)}</group>;

/** the ten-dollar bill (0.30 x 0.13 m), flutter 0..1 bends it a little */
export const Bill: React.FC<{p: V3; r?: V3; s?: number; k?: number}> = ({p, r = [0, 0, 0], s = 1, k = 1}) => { const M = mats(), sc = s * pop(k); if (sc <= 0.001) return null;
  return <group position={p} rotation={r} scale={sc}><mesh geometry={plane} material={M.billF} scale={[0.3, 0.13, 1]} position={[0, 0, 0.001]} /><mesh geometry={plane} material={M.billB} scale={[0.3, 0.13, 1]} rotation={[0, Math.PI, 0]} position={[0, 0, -0.001]} /></group>; };

// ---------- LOBBY ----------
export const DESK: V3 = [LOBBY[0] + 0.6, 0, LOBBY[2] - 1.6];
export const BELL: V3 = [DESK[0] - 0.9, 0.9, DESK[2] + 0.1];
export const STAIR_X = LOBBY[0] - 3.6;
export const LobbySet: React.FC<{paid?: number; t?: number}> = ({paid = 0}) => { const M = mats(), [X, , Z] = LOBBY;
  return <group>
    <Shell p={LOBBY} w={9} d={7} h={3.9} wall={M.wpLobby} floor={M.checker} ceil={M.woodD} wains={M.wallWood} />
    {M_([X + 0.6, 0.012, Z - 0.1], [3.4, 0.02, 2.2], M.rug, box, [0, 0, 0], false)}{M_([X + 0.6, 0.016, Z - 0.1], [3.0, 0.02, 1.8], M.rugB, box, [0, 0, 0], false)}
    {/* front desk: body, top, panels, bell, register, pen stand */}
    <group position={DESK}>{M_([0, 0.42, 0], [3.2, 0.84, 0.7], M.wood)}{M_([0, 0.87, 0], [3.35, 0.06, 0.82], M.woodD)}
      {[-1.2, -0.4, 0.4, 1.2].map((x) => M_([x, 0.42, 0.36], [0.62, 0.6, 0.02], M.woodL, box, [0, 0, 0], false))}
      {M_([-0.9, 0.94, 0.1], [0.08, 0.08, 0.08], M.brass, sph)}{M_([-0.9, 0.905, 0.1], [0.07, 0.01, 0.07], M.woodD, cyl)}
      <mesh geometry={plane} material={M.register} position={[-0.15, 0.905, 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 0.31, 1]} />
      {M_([0.6, 0.95, 0.05], [0.03, 0.12, 0.03], M.ink, cyl)}{M_([1.1, 1.0, 0], [0.22, 0.18, 0.2], M.brass, cyl)}</group>
    <group position={[X + 0.6, 2.0, Z - 3.42]}>{M_([0, 0, 0], [1.6, 1.2, 0.05], M.keys, box, [0, 0, 0], false)}</group>
    {M_([X + 0.6, 3.15, Z - 3.42], [2.8, 0.7, 0.05], M.hotelSign, box, [0, 0, 0], false)}
    <group position={[X + 3.0, 2.8, Z - 3.43]}>{M_([0, 0, 0], [0.5, 0.5, 0.06], M.clockFace, cyl, [Math.PI / 2, 0, 0], false)}{M_([0, 0, -0.01], [0.55, 0.55, 0.05], M.woodD, cyl, [Math.PI / 2, 0, 0], false)}</group>
    {/* staircase up along the left wall toward the back */}
    {Array.from({length: 12}, (_, i) => <group key={i}>{M_([STAIR_X, 0.14 + i * 0.27, Z + 0.6 - i * 0.3], [1.1, 0.08, 0.34], M.woodL)}{M_([STAIR_X, (i * 0.27 + 0.14) / 2, Z + 0.6 - i * 0.3], [1.08, i * 0.27 + 0.14, 0.32], M.woodD, box, [0, 0, 0], false)}</group>)}
    <mesh geometry={box} material={M.wood} position={[STAIR_X + 0.56, 2.15, Z - 1.05]} rotation={[Math.atan2(3.0, 3.3), 0, 0]} scale={[0.07, 0.07, 4.4]} castShadow />
    {Array.from({length: 6}, (_, i) => M_([STAIR_X + 0.56, 0.75 + i * 0.54, Z + 0.55 - i * 0.6], [0.04, 0.95, 0.04], M.wood))}
    {/* palm, bench, IOU cork board on the right wall, chandelier */}
    <group position={[X + 4.0, 0, Z + 1.2]}>{M_([0, 0.22, 0], [0.26, 0.44, 0.26], M.pot, cyl)}{[0, 1.3, 2.5, 3.8, 5.0].map((a, i) => <mesh key={i} geometry={cone} material={M.leaf} position={[Math.sin(a) * 0.25, 1.0, Math.cos(a) * 0.25]} rotation={[Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9]} scale={[0.08, 0.9, 0.2]} castShadow />)}</group>
    <group position={[X + 4.15, 0, Z - 1.6]}>{M_([0, 0.42, 0], [0.45, 0.06, 1.6], M.woodL)}{M_([0.18, 0.75, 0], [0.06, 0.6, 1.6], M.wood)}{[-0.7, 0.7].map((z) => M_([0, 0.2, z], [0.4, 0.4, 0.06], M.woodD))}</group>
    <group position={[X + 4.42, 1.9, Z + 0.2]} rotation={[0, -Math.PI / 2, 0]}>{M_([0, 0, -0.02], [1.6, 1.1, 0.04], M.cork, box, [0, 0, 0], false)}{M_([0, 0, -0.03], [1.7, 1.2, 0.03], M.woodD, box, [0, 0, 0], false)}
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={plane} material={(i / 6) < paid ? M.iouPaid[i] : M.iou[i]} position={[-0.5 + (i % 3) * 0.5, 0.22 - Math.floor(i / 3) * 0.46, 0.005 + i * 0.001]} rotation={[0, 0, (i % 2 ? 0.08 : -0.06)]} scale={[0.42, 0.33, 1]} />)}</group>
    <group position={[X + 0.6, 3.4, Z - 0.4]}>{M_([0, 0.25, 0], [0.02, 0.5, 0.02], M.ink, cyl)}{M_([0, 0, 0], [0.45, 0.04, 0.45], M.brass, cyl)}{[0, 1, 2, 3, 4, 5].map((i) => M_([Math.sin(i) * 0.4, 0.1, Math.cos(i) * 0.4], [0.06, 0.12, 0.06], M.lamp, sph, [0, 0, 0], false))}</group>
  </group>; };

// ---------- HALL upstairs: corridor along -z, doors on both walls ----------
export const HallSet: React.FC = () => { const M = mats(), [X, , Z] = HALL;
  return <group>
    <Shell p={[X, 0, Z - 1]} w={2.8} d={10} h={3.2} wall={M.wpHall} floor={M.floorWood} ceil={M.woodD} wains={M.wallWood} />
    {M_([X, 0.012, Z - 1], [1.1, 0.02, 9.6], M.rug, box, [0, 0, 0], false)}
    {[0, 1, 2].map((i) => [-1, 1].map((sx) => <group key={i + ':' + sx} position={[X + sx * 1.33, 0, Z + 2.2 - i * 3.0]} rotation={[0, -sx * Math.PI / 2, 0]}>
      {M_([0, 1.05, 0], [0.95, 2.1, 0.06], M.door)}{M_([0, 1.05, -0.01], [1.1, 2.25, 0.04], M.woodD)}{M_([0.33, 1.0, 0.05], [0.05, 0.05, 0.05], M.brass, sph)}
      {M_([0, 1.75, 0.04], [0.2, 0.2, 0.01], M.nums[i * 2 + (sx > 0 ? 1 : 0)], box, [0, 0, 0], false)}
      {M_([0.9, 1.9, 0.08], [0.12, 0.2, 0.12], M.sconce, sph)}</group>))}
    <group position={[X, 1.7, Z - 5.93]}>{M_([0, 0, 0], [1.2, 1.4, 0.06], M.woodD)}{M_([0, 0, 0.035], [1.0, 1.2, 0.02], M.mirror, box, [0, 0, 0], false)}</group>
  </group>; };

// ---------- BUTCHER: glass case counter, sausages + hams on a rail, chopping block ----------
export const BUTCH_COUNTER: V3 = [BUTCHER[0], 0, BUTCHER[2] - 1.0];
export const ButcherSet: React.FC<{t: number}> = ({t}) => { const M = mats(), [X, , Z] = BUTCHER;
  return <group>
    <Shell p={BUTCHER} w={7} d={6} h={3.4} wall={M.tiles} floor={M.checker} ceil={M.woodD} />
    <group position={BUTCH_COUNTER}>{M_([0, 0.35, 0], [3.6, 0.7, 0.7], M.white)}{M_([0, 0.71, 0], [3.7, 0.04, 0.8], M.steel)}{M_([0, 0.95, 0.2], [3.6, 0.45, 0.02], M.glass, box, [0, 0, 0], false)}
      {M_([0, 1.18, 0], [3.6, 0.03, 0.42], M.steel)}
      {[-1.4, -0.9, -0.4, 0.1, 0.6, 1.1, 1.5].map((x, i) => M_([x, 0.79, 0.05], [0.36, 0.08, 0.28], i % 3 === 1 ? M.fat : i % 2 ? M.meatD : M.meat, box, [0, i * 0.3, 0]))}
      <group position={[1.3, 0.73, -0.2]}>{M_([0, 0.1, 0], [0.18, 0.2, 0.14], M.steelD)}{M_([0, 0.24, 0], [0.26, 0.02, 0.26], M.steel, cyl)}{M_([0, 0.14, 0.075], [0.09, 0.09, 0.01], M.white, cyl, [Math.PI / 2, 0, 0], false)}</group></group>
    {M_([X, 2.5, Z - 2.55], [5.6, 0.05, 0.05], M.steelD, cyl, [0, 0, Math.PI / 2])}
    {Array.from({length: 9}, (_, i) => { const x = X - 2.4 + i * 0.6, sw = Math.sin(t * 2 + i) * 0.05;
      return <group key={i} position={[x, 2.5, Z - 2.55]} rotation={[0, 0, sw]}>{M_([0, -0.12, 0], [0.01, 0.24, 0.01], M.ink, cyl)}
        {i % 3 === 0 ? M_([0, -0.5, 0], [0.16, 0.3, 0.13], M.ham, sph) : [0, 1, 2].map((k) => M_([0, -0.3 - k * 0.2, 0], [0.04, 0.1, 0.04], M.sausage, sph))}</group>; })}
    <group position={[X + 2.4, 0, Z - 2.1]}>{M_([0, 0.38, 0], [0.42, 0.76, 0.42], M.woodL, cyl)}<mesh geometry={box} material={M.steel} position={[0.05, 0.85, 0]} rotation={[0, 0.4, 0.5]} scale={[0.3, 0.14, 0.02]} castShadow />{M_([-0.06, 0.92, 0.05], [0.025, 0.14, 0.025], M.woodD, cyl, [0, 0, 0.5])}</group>
    {M_([X - 2.4, 2.0, Z - 2.93], [0.9, 1.1, 0.04], M.meatBoard, box, [0, 0, 0], false)}
  </group>; };

// ---------- FARM: barn, pigpen + pig, haystacks, windmill, chickens ----------
export const PEN: V3 = [FARM[0] + 1.6, 0, FARM[2] - 1.0];
export const FarmSet: React.FC<{t: number; night?: boolean}> = ({t, night}) => { const M = mats(), [X, , Z] = FARM;
  return <group>
    <mesh geometry={skyG} material={night ? M.skyNight : M.skyDust} position={[X, 0, Z]} renderOrder={-10} />
    <mesh geometry={plane} material={M.dirt} rotation={[-Math.PI / 2, 0, 0]} position={[X, 0, Z]} scale={[80, 60, 1]} receiveShadow />
    {/* barn */}
    <group position={[X - 4.5, 0, Z - 6]}>{M_([0, 2.0, 0], [5.4, 4.0, 5], M.barn)}<mesh geometry={prism} material={M.roof} position={[0, 4.9, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[1.9, 5.2, 3.2]} castShadow />
      {M_([0, 1.3, 2.52], [2.0, 2.6, 0.04], M.barn)}{[0.6, -0.6].map((r) => M_([0, 1.3, 2.56], [0.12, 3.1, 0.03], M.trim, box, [0, 0, r]))}{M_([0, 1.3, 2.55], [2.1, 2.7, 0.02], M.trim, box, [0, 0, 0], false)}
      {M_([0, 3.6, 2.53], [0.8, 0.7, 0.04], M.ink)}</group>
    {/* pigpen fence + mud + trough */}
    <group position={PEN}>{M_([0, 0.012, 0], [3.0, 0.02, 2.6], M.mud, box, [0, 0, 0], false)}
      {[[-1.5, 0, 0.06, 2.6], [1.5, 0, 0.06, 2.6], [0, -1.3, 3.0, 0.06], [0, 1.3, 3.0, 0.06]].map(([x, z, w, d], i) => <group key={i}>{[0.35, 0.75].map((y) => M_([x, y, z], [w, 0.08, d], M.fence))}</group>)}
      {[[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3], [0, 1.3], [0, -1.3]].map(([x, z], i) => M_([x, 0.45, z], [0.1, 0.9, 0.1], M.woodD))}
      <group position={[-0.8, 0, -0.8]}>{M_([0, 0.15, 0], [0.9, 0.3, 0.35], M.woodD)}{M_([0, 0.29, 0], [0.8, 0.02, 0.25], M.mud, box, [0, 0, 0], false)}</group></group>
    <Pig p={[PEN[0] + 0.2, 0, PEN[2] + 0.2]} t={t} />
    {[[X - 0.8, Z - 2.6], [X + 4.6, Z - 3.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>{M_([0, 0.6, 0], [0.9, 0.7, 0.9], M.hay, sph)}{M_([0.6, 0.35, 0.3], [0.6, 0.45, 0.6], M.hayD, sph)}</group>)}
    {/* windmill */}
    <group position={[X + 6.5, 0, Z - 7]}>{[-1, 1].map((s) => <mesh key={s} geometry={box} material={M.woodD} position={[s * 0.4, 2.6, 0]} rotation={[0, 0, s * 0.12]} scale={[0.08, 5.2, 0.08]} castShadow />)}
      <group position={[0, 5.3, 0.3]} rotation={[0, 0, t * 1.4]}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <mesh key={i} geometry={box} material={M.steel} rotation={[0, 0, (i * Math.PI) / 4]} position={[Math.cos((i * Math.PI) / 4) * 0.55, Math.sin((i * Math.PI) / 4) * 0.55, 0]} scale={[0.9, 0.16, 0.02]} castShadow />)}</group>
      {M_([0, 5.3, -0.4], [0.06, 0.6, 0.9], M.steelD)}</group>
    {[[X - 1.6, Z + 0.6], [X - 2.3, Z + 1.3], [X + 3.6, Z + 0.4]].map(([x, z], i) => <Chicken key={i} p={[x, 0, z]} t={t + i * 1.7} />)}
    {Array.from({length: 18}, (_, i) => { const x = X - 9 + i; return <group key={i}>{M_([x, 0.5, Z + 4], [0.08, 1.0, 0.08], M.fence)}</group>; })}
    {M_([X, 0.75, Z + 4], [18, 0.06, 0.05], M.fence)}{M_([X, 0.35, Z + 4], [18, 0.06, 0.05], M.fence)}
  </group>; };
export const Pig: React.FC<{p: V3; t: number; ry?: number}> = ({p, t, ry = 0.6}) => { const M = mats(), b = Math.abs(Math.sin(t * 3)) * 0.02;
  return <group position={[p[0], p[1] + b, p[2]]} rotation={[0, ry, 0]}>{M_([0, 0.005 - b, 0], [0.4, 0.3, 1], M.blob, circ, [-Math.PI / 2, 0, 0], false)}
    {M_([0, 0.38, 0], [0.42, 0.28, 0.3], M.pig, sph)}{M_([0.42, 0.42, 0], [0.18, 0.17, 0.17], M.pig, sph)}{M_([0.58, 0.4, 0], [0.06, 0.06, 0.06], M.pigD, cyl, [0, 0, Math.PI / 2])}
    {[0.05, -0.05].map((z) => M_([0.64, 0.41, z], [0.012, 0.012, 0.012], M.ink, sph, [0, 0, 0], false))}{[0.08, -0.08].map((z) => M_([0.5, 0.5, z], [0.02, 0.02, 0.02], M.ink, sph, [0, 0, 0], false))}
    {[0.09, -0.09].map((z) => <mesh key={z} geometry={cone} material={M.pigD} position={[0.4, 0.6, z]} rotation={[0, 0, -0.5]} scale={[0.05, 0.1, 0.03]} />)}
    {[[0.25, 0.15], [0.25, -0.15], [-0.25, 0.15], [-0.25, -0.15]].map(([x, z], i) => M_([x, 0.12, z], [0.05, 0.24, 0.05], M.pigD, cyl))}
    <mesh geometry={torus} material={M.pigD} position={[-0.44, 0.46, 0]} rotation={[0, Math.PI / 2, t * 4]} scale={0.05} /></group>; };
const Chicken: React.FC<{p: V3; t: number}> = ({p, t}) => { const M = mats(), peck = Math.max(0, Math.sin(t * 4)) * 0.4;
  return <group position={p} rotation={[0, t * 0.3, 0]}>{M_([0, 0.16, 0], [0.12, 0.1, 0.09], M.chick, sph)}<group position={[0.1, 0.24, 0]} rotation={[0, 0, -peck]}>{M_([0, 0, 0], [0.05, 0.05, 0.05], M.chick, sph)}
    {M_([0, 0.05, 0], [0.025, 0.03, 0.01], M.comb, box)}{M_([0.05, -0.005, 0], [0.025, 0.012, 0.012], M.beak, box)}</group>{[0.03, -0.03].map((z) => M_([0, 0.04, z], [0.006, 0.08, 0.006], M.beak, cyl))}</group>; };

// ---------- FEED store ----------
export const FEED_COUNTER: V3 = [FEED[0] + 1.2, 0, FEED[2] - 1.4];
export const FeedSet: React.FC = () => { const M = mats(), [X, , Z] = FEED, sacks = [M.sackFeed, M.sackGrain, M.sackSeed];
  return <group>
    <Shell p={FEED} w={8} d={6} h={3.6} wall={M.wallWood} floor={M.floorFeed} ceil={M.woodD} />
    {/* sack pyramids */}
    {[[-2.6, -2.2], [-1.0, -2.3]].map(([ox, oz], gi) => <group key={gi} position={[X + ox, 0, Z + oz]}>
      {[[-0.5, 0.2, 0], [0.0, 0.2, 0], [0.5, 0.2, 0], [-0.25, 0.58, 0], [0.25, 0.58, 0], [0, 0.95, 0]].map(([x, y, z], i) => <mesh key={i} geometry={sph} material={sacks[(i + gi) % 3]} position={[x, y, z]} scale={[0.27, 0.2, 0.22]} castShadow receiveShadow />)}</group>)}
    {[[2.9, -2.3], [3.4, -1.5], [2.7, -0.6]].map(([x, z], i) => <group key={i} position={[X + x, 0, Z + z]}>{M_([0, 0.45, 0], [0.32, 0.9, 0.32], M.barrel, cyl)}{[0.15, 0.75].map((y) => M_([0, y, 0], [0.33, 0.04, 0.33], M.hoop, cyl))}{M_([0, 0.91, 0], [0.3, 0.02, 0.3], M.hay, cyl)}</group>)}
    <group position={FEED_COUNTER}>{M_([0, 0.42, 0], [2.0, 0.84, 0.7], M.woodL)}{M_([0, 0.86, 0], [2.1, 0.05, 0.8], M.woodD)}
      <group position={[-0.6, 0.88, 0]}>{M_([0, 0.02, 0], [0.4, 0.04, 0.3], M.steelD)}{M_([0, 0.2, -0.12], [0.04, 0.36, 0.04], M.steelD)}{M_([0, 0.38, -0.1], [0.16, 0.16, 0.03], M.white, cyl, [Math.PI / 2, 0, 0])}</group>
      {M_([0.6, 1.0, 0], [0.1, 0.18, 0.1], M.lantern, cyl)}{M_([0.6, 1.12, 0], [0.12, 0.04, 0.12], M.hoop, cyl)}</group>
    {M_([X + 1.2, 2.0, Z - 2.93], [1.0, 1.25, 0.04], M.feedBoard, box, [0, 0, 0], false)}
    <group position={[X - 3.0, 0, Z - 0.5]}>{M_([0, 0.35, 0], [0.9, 0.08, 0.6], M.wood)}{[[-0.4, 0.3], [0.4, -0.3]].map(([x, z], i) => M_([x, 0.18, z], [0.14, 0.14, 0.04], M.hoop, cyl, [Math.PI / 2, 0, 0]))}{M_([0.6, 0.6, 0], [0.04, 0.6, 0.04], M.woodD, cyl, [0, 0, -0.6])}
      <mesh geometry={sph} material={M.sackGrain} position={[0, 0.58, 0]} scale={[0.27, 0.2, 0.22]} castShadow /></group>
  </group>; };

// ---------- TAILOR (Mabel) ----------
export const MACHINE: V3 = [TAILOR[0] - 1.0, 0, TAILOR[2] - 1.6];
export const TailorSet: React.FC<{t: number}> = ({t}) => { const M = mats(), [X, , Z] = TAILOR;
  return <group>
    <Shell p={TAILOR} w={7} d={6} h={3.4} wall={M.wpTailor} floor={M.floorWood} ceil={M.woodD} wains={M.wallWood} />
    <group position={MACHINE}>{M_([0, 0.38, 0], [1.2, 0.06, 0.6], M.woodL)}{[-0.5, 0.5].map((x) => M_([x, 0.19, 0], [0.06, 0.38, 0.5], M.machine))}
      <group position={[0, 0.42, 0]}>{M_([0, 0.08, 0], [0.5, 0.16, 0.18], M.machine)}{M_([-0.2, 0.25, 0], [0.12, 0.34, 0.16], M.machine)}{M_([0.05, 0.38, 0], [0.55, 0.12, 0.16], M.machine)}
        {M_([0.25, 0.2, 0], [0.03, 0.2 + Math.sin(t * 20) * 0.02, 0.03], M.steel, cyl)}{M_([-0.36, 0.38, 0], [0.09, 0.03, 0.09], M.gold, cyl, [Math.PI / 2, 0, 0])}{M_([0.05, 0.38, 0.085], [0.4, 0.02, 0.005], M.gold, box, [0, 0, 0], false)}</group>
      <mesh geometry={plane} material={M.fabric[1]} position={[0.1, 0.415, 0.1]} rotation={[-Math.PI / 2, 0, 0.2]} scale={[0.6, 0.4, 1]} /></group>
    {/* mannequin with the suit */}
    <group position={[X + 1.8, 0, Z - 2.0]}>{M_([0, 0.03, 0], [0.25, 0.03, 0.25], M.woodD, cyl)}{M_([0, 0.5, 0], [0.025, 0.9, 0.025], M.woodD, cyl)}{M_([0, 1.1, 0], [0.44, 0.62, 0.24], M.suit, box)}{M_([0, 1.42, 0], [0.5, 0.06, 0.26], M.suit, box)}{M_([0, 1.5, 0], [0.06, 0.1, 0.06], M.dummy, cyl)}{M_([0, 1.6, 0], [0.12, 0.12, 0.12], M.dummy, sph)}{[-0.08, 0.08].map((x) => M_([x, 1.24, 0.125], [0.07, 0.3, 0.01], M.machine, box, [0, 0, x > 0 ? -0.35 : 0.35], false))}{[0.98, 0.88].map((y) => M_([0, y, 0.125], [0.025, 0.025, 0.01], M.gold, sph, [0, 0, 0], false))}
      {M_([0, 1.25, 0.122], [0.09, 0.28, 0.01], M.white, box, [0, 0, 0], false)}{M_([0, 1.2, 0.13], [0.035, 0.18, 0.01], M.red, box, [0, 0, 0], false)}</group>
    {/* spools wall + fabric bolts + mirror */}
    <group position={[X, 2.05, Z - 2.92]}>{M_([0, 0, -0.02], [2.2, 1.0, 0.04], M.woodD, box, [0, 0, 0], false)}
      {Array.from({length: 18}, (_, i) => M_([-0.9 + (i % 9) * 0.225, 0.22 - Math.floor(i / 9) * 0.45, 0.08], [0.06, 0.13, 0.06], M.spools[i % 6], cyl))}</group>
    {[0, 1, 2, 3].map((i) => <mesh key={i} geometry={cyl} material={M.fabric[i]} position={[X + 2.9, 0.75, Z - 0.6 + i * 0.35]} rotation={[0, 0, 0.15]} scale={[0.12, 1.5, 0.12]} castShadow />)}
    <group position={[X - 3.4, 1.4, Z - 0.6]} rotation={[0, Math.PI / 2, 0]}>{M_([0, 0, 0], [0.8, 1.9, 0.05], M.woodD)}{M_([0, 0, 0.03], [0.68, 1.75, 0.02], M.mirror, box, [0, 0, 0], false)}</group>
  </group>; };
