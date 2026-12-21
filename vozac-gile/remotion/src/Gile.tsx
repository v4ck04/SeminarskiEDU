import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: vozač Gile i autobus kod Mladenovca.
export const FPS = 30;
export const DUR = 57.4;
const WORDS = W as {w: string; st: number; en: number; li: number}[];

const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = WORDS.findIndex((w) => w.st <= t && t < w.en + 0.3);
  if (i < 0) return null;
  const cur = WORDS[i];
  const lw = WORDS.filter((w) => w.li === cur.li);
  const k = lw.indexOf(cur);
  const g = lw.slice(Math.floor(k / 3) * 3, Math.floor(k / 3) * 3 + 3);
  return (
    <div style={{position: 'absolute', top: 1360, left: 50, right: 50, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 80, lineHeight: 1.1, letterSpacing: -1, textTransform: 'uppercase'}}>
      {g.map((w, j) => (
        <span key={j} style={{color: w === cur ? C.volt : C.white, textShadow: '0 4px 0 rgba(0,0,0,.9), 0 8px 30px rgba(0,0,0,.9)'}}>
          {w.w.replace(/[.,:;„"]/g, '')}{' '}
        </span>
      ))}
    </div>
  );
};

const Shade: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.78) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,.85) 100%)'}} />
);

// mala fotografija: mutna kopija preko celog ekrana + oštra slika u sredini
const Photo: React.FC<{src: string; dur: number; gray?: number; credit?: string; full?: boolean; y?: number}> = ({src, dur, gray = 0, credit, full, y = 0}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.04, 1.14]);
  const flt = `grayscale(${gray}) contrast(1.05)`;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={staticFile(src)} style={{position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: `blur(40px) brightness(.45) ${flt}`}} />
      {full ? (
        <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: `50% ${30 + y}%`, transform: `scale(${z})`, filter: flt}} />
      ) : (
        <div style={{position: 'absolute', top: 610, left: 40, right: 40, height: 700, overflow: 'hidden', borderRadius: 10, boxShadow: '0 30px 80px rgba(0,0,0,.7)'}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: flt}} />
        </div>
      )}
      <Shade />
      {credit && <div style={{position: 'absolute', top: full ? 1270 : 1290, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.75)'}}>{credit}</div>}
    </AbsoluteFill>
  );
};

const Video: React.FC<{src: string; dur: number; dim?: number; credit?: string; start?: number}> = ({src, dur, dim = 0.5, credit = 'Snimak: društvene mreže', start = 0}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.08, 1.2]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} startFrom={start * FPS} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.08)`}} />
      <Shade />
      <div style={{position: 'absolute', top: 1270, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.75)'}}>{credit}</div>
    </AbsoluteFill>
  );
};

const Pop: React.FC<{d?: number; children: React.ReactNode}> = ({d = 0, children}) => {
  const f = useCurrentFrame() + (d < 0 ? 100 : 0);
  const {fps} = useVideoConfig();
  const s = spring({frame: f - Math.max(0, d), fps, config: {damping: 14, stiffness: 180}});
  return <div style={{opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`, transformOrigin: 'left center'}}>{children}</div>;
};

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'MLADENOVAC', a, b, size = 150, now, kc = C.red}) => (
  <div style={{position: 'absolute', top: 220, left: 70, right: 70}}>
    <Pop d={now ? -1 : 0}>
      <div style={{display: 'inline-block', background: kc, color: C.white, fontFamily: F.sans, fontWeight: 800, fontSize: 32, letterSpacing: 4, padding: '10px 20px'}}>{k}</div>
    </Pop>
    <Pop d={now ? -1 : 4}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -4, color: C.white, marginTop: 22, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>{a}</div>
    </Pop>
    {b && (
      <Pop d={now ? -1 : 9}>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -4, color: C.volt, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>{b}</div>
      </Pop>
    )}
  </div>
);

const End: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [40, 55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1110, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, opacity: a}}>
      <Img src={staticFile('logo.png')} style={{width: 90, height: 90, borderRadius: 45}} />
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.white}}>ŠPIJUNKA</div>
    </div>
  );
};

const Shake: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 14], [1, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.3) * 22 * k}px, ${Math.cos(f * 3.1) * 16 * k}px)`}}>{children}</AbsoluteFill>;
};


const fade = (f: number, d: number, l = 10) => interpolate(f, [d, d + l], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Stamp: React.FC<{t: string; d?: number; top?: number; size?: number}> = ({t, d = 10, top = 840, size = 150}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - d, fps, config: {damping: 9, stiffness: 220}});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `rotate(-12deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2), border: `12px solid ${C.red}`, color: C.red, fontFamily: F.disp, fontWeight: 900, fontSize: size, letterSpacing: 6, padding: '6px 40px', background: 'rgba(0,0,0,.35)'}}>{t}</div>
    </div>
  );
};


const Dark: React.FC<{o?: number}> = ({o = 0.55}) => <AbsoluteFill style={{background: `rgba(5,5,8,${o})`}} />;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Giletov portret u krugu (izvorna slika je mala)
const Face: React.FC<{top?: number; size?: number; d?: number}> = ({top = 760, size = 520, d = 0}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - d, fps: FPS, config: {damping: 13, stiffness: 150}});
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, s * 1.5), transform: `scale(${0.85 + 0.15 * s})`}}>
      <div style={{width: size, height: size, borderRadius: size / 2, overflow: 'hidden', border: `10px solid ${C.volt}`, boxShadow: '0 30px 90px rgba(0,0,0,.8)'}}>
        <Img src={staticFile('media/gile.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '55% 35%', transform: `scale(${1.05 + 0.05 * (f / 150)})`}} />
      </div>
    </div>
  );
};

// šema: zaleđen vazduh u sistemu kočnica (ilustracija)
const Frost: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [10, 90], [0, 1], clamp);
  const flakes = [0, 1, 2, 3, 4];
  return (
    <div style={{position: 'absolute', top: 760, left: 90, right: 90, height: 420}}>
      <div style={{position: 'absolute', top: 180, left: 0, right: 0, height: 60, borderRadius: 30, background: `linear-gradient(90deg, #4a5560, ${p > 0.5 ? '#bfe6ff' : '#4a5560'})`, boxShadow: `0 0 ${60 * p}px rgba(160,220,255,${p})`}} />
      {flakes.map((i) => {
        const a = interpolate(f, [10 + i * 12, 30 + i * 12], [0, 1], clamp);
        return <div key={i} style={{position: 'absolute', top: 120 + (i % 2) * 90, left: 60 + i * 170, fontSize: 110, color: '#d8f1ff', opacity: a, transform: `rotate(${f * 2 + i * 30}deg) scale(${a})`, textShadow: '0 0 30px #8fd4ff'}}>❄</div>;
      })}
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 5, color: 'rgba(255,255,255,.75)'}}>SISTEM VAZDUHA · ILUSTRACIJA</div>
    </div>
  );
};

// animirana mapa putanje autobusa (šematski)
const Path: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // tačke putanje: put -> između kombija i auta -> igralište -> ograda
  const pts: [number, number][] = [[140, 520], [420, 600], [540, 760], [560, 1000], [600, 1260]];
  const p = interpolate(t, [0.3, 9.2], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const seg = p * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(seg));
  const k = seg - i;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k;
  const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k;
  const ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) * 180 / Math.PI;
  const lab = (at: number, txt: string, lx: number, ly: number) => {
    const s = spring({frame: f - at * FPS, fps: FPS, config: {damping: 14, stiffness: 170}});
    return <div style={{position: 'absolute', left: lx, top: ly, opacity: s, transform: `scale(${0.8 + 0.2 * s})`, fontFamily: F.sans, fontWeight: 800, fontSize: 36, letterSpacing: 3, color: C.white, background: 'rgba(0,0,0,.6)', padding: '6px 14px'}}>{txt}</div>;
  };
  const hit = t > 9.2;
  return (
    <AbsoluteFill style={{background: '#121417'}}>
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px)', backgroundSize: '60px 60px'}} />
      {/* put */}
      <div style={{position: 'absolute', left: -100, top: 470, width: 1300, height: 130, background: '#2b2f35', transform: 'rotate(8deg)'}} />
      <div style={{position: 'absolute', left: -100, top: 530, width: 1300, height: 0, borderTop: '6px dashed #e0c25a', transform: 'rotate(8deg)'}} />
      {/* kombi i auto */}
      <div style={{position: 'absolute', left: 330, top: 690, width: 110, height: 170, background: '#cfd4da', borderRadius: 14}} />
      <div style={{position: 'absolute', left: 640, top: 700, width: 100, height: 150, background: '#5f7fa8', borderRadius: 14}} />
      {/* igralište */}
      <div style={{position: 'absolute', left: 300, top: 900, width: 500, height: 280, border: '6px solid rgba(255,255,255,.55)', background: 'rgba(63,178,127,.18)'}} />
      <div style={{position: 'absolute', left: 300, top: 1036, width: 500, height: 0, borderTop: '4px solid rgba(255,255,255,.4)'}} />
      {/* ograda */}
      <div style={{position: 'absolute', left: 200, top: 1290, width: 700, height: 26, background: hit ? C.red : '#9aa0a6', boxShadow: hit ? `0 0 50px ${C.red}` : 'none'}} />
      {/* trag */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="2000" strokeDashoffset={2000 * (1 - p)} opacity={0.8} />
      </svg>
      {/* autobus */}
      <div style={{position: 'absolute', left: x - 50, top: y - 100, width: 100, height: 200, transform: `rotate(${ang - 90}deg)`, transformOrigin: '50% 50%'}}>
        <div style={{width: '100%', height: '100%', background: '#D0392B', borderRadius: 18, border: '4px solid #fff', boxShadow: '0 10px 40px rgba(0,0,0,.7)'}} />
      </div>
      {lab(0.2, 'PUT', 60, 420)}
      {lab(1.7, 'KOMBI', 290, 880 - 230)}
      {lab(2.6, 'AUTO', 640, 640)}
      {lab(5.0, 'IGRALIŠTE · PRAZNO', 330, 1200)}
      {lab(9.2, 'BETONSKA OGRADA', 300, 1340)}
      <div style={{position: 'absolute', bottom: 120, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 28, color: 'rgba(255,255,255,.55)', letterSpacing: 3}}>ŠEMATSKI PRIKAZ PREMA SVEDOCIMA</div>
    </AbsoluteFill>
  );
};

const Comments: React.FC = () => {
  const f = useCurrentFrame();
  const c = (at: number, txt: string, top: number) => {
    const s = spring({frame: f - at * FPS, fps: FPS, config: {damping: 14, stiffness: 170}});
    return (
      <div style={{position: 'absolute', top, left: 70, right: 70, opacity: s, transform: `translateY(${(1 - s) * 40}px)`, background: 'rgba(255,255,255,.96)', borderRadius: 26, padding: '26px 32px', boxShadow: '0 20px 60px rgba(0,0,0,.6)'}}>
        <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 26, color: '#777'}}>komentar čitaoca · Novosti</div>
        <div style={{fontFamily: F.disp, fontWeight: 800, fontSize: 52, color: '#111', marginTop: 8, lineHeight: 1.1}}>{txt}</div>
      </div>
    );
  };
  return (
    <>
      {c(0.3, 'Ko zna šta bi bilo da čika Gile nije iskusan i dobar vozač.', 640)}
      {c(2.6, 'Heroju orden 🎖️', 980)}
    </>
  );
};

const VS = 'Snimak: društvene mreže';
const PH = 'Foto: mediji / privatna arhiva';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 4.1, el: <><Video src="media/snimak.mp4" dur={4.1} dim={0.55} credit={VS} /><Head k="MLADENOVAC" a="40 PUTNIKA." b="NIZBRDICA." size={130} now /><Face top={720} size={500} d={-30} /></>},
  {s: 4.1, e: 7.3, el: <><Video src="media/snimak.mp4" dur={3.2} dim={0.4} start={3} credit={VS} /><Head k="U AUTOBUSU" a="I DOSTA" b="DECE" size={170} /></>},
  {s: 7.3, e: 13.8, el: <><Video src="media/snimak.mp4" dur={6.5} dim={0.7} start={5} credit={PH} /><Head k="DRAGIŠA „GILE“" a="20 GODINA" b="ISTI PUT" size={150} /><Face top={760} size={540} /></>},
  {s: 13.8, e: 16.4, el: <Shake><AbsoluteFill style={{background: '#0a0505'}} /><Head k="TOG JUTRA" a="AUTOBUS GA" b="NE SLUŠA" size={140} /></Shake>},
  {s: 16.4, e: 22.1, el: <><AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #18232c, #050608 75%)'}} /><Head k="PREMA REČIMA SINA" a="ZALEDIO SE" b="VAZDUH" size={150} /><Frost /></>},
  {s: 22.1, e: 33.7, el: <><Path /><Head k="IZLEĆE SA PUTA" a="" size={10} /></>},
  {s: 33.7, e: 36.0, el: <Shake><Photo src="media/autobus.jpg" dur={2.3} full y={0} credit={PH} /><Head k="UDAR" a="STAKLO" b="POPUCALO" size={150} now /></Shake>},
  {s: 36.0, e: 39.0, el: <><Photo src="media/ograda.jpg" dur={3} full credit={PH} /><Dark o={0.3} /><Head k="OGRADA OBORENA" a="PLAČ I" b="ZAPOMAGANJE" size={130} /></>},
  {s: 39.0, e: 40.7, el: <><Video src="media/snimak.mp4" dur={1.7} dim={0.55} start={6} credit={VS} /><Stamp t="NIKO NIJE POGINUO" d={2} size={92} top={820} /></>},
  {s: 40.7, e: 44.5, el: <><Video src="media/snimak.mp4" dur={3.8} dim={0.75} start={2} credit={PH} /><Head k="VRAT I KIČMA" a="OPORAVLJA SE" b="KOD KUĆE" size={120} /><Face top={760} size={480} /></>},
  {s: 44.5, e: 49.0, el: <><Photo src="media/autobus.jpg" dur={4.5} full /><Dark o={0.7} /><Head k="CEO MLADENOVAC" a="PRIČA O" b="NJEMU" size={140} /><Comments /></>},
  {s: 49.0, e: 51.3, el: <><Photo src="media/ograda.jpg" dur={2.3} full /><Dark o={0.65} /><Head k="ISTRAGA" a="UZROK JOŠ" b="NIJE UTVRĐEN" size={120} now /></>},
  {s: 51.3, e: DUR, el: <><Photo src="media/autobus.jpg" dur={6.1} full /><Dark o={0.72} /><Head k="PIŠITE U KOMENTARIMA" a="ZASLUŽUJE LI" b="ORDEN?" size={130} /><Face top={680} size={400} /><End /></>},
];

const X = 6;
const BeatV: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Gile: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={Math.round(b.s * FPS)} durationInFrames={Math.round((b.e - b.s) * FPS) + X}>
        <BeatV b={b} i={i} />
      </Sequence>
    ))}
    <Captions />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
