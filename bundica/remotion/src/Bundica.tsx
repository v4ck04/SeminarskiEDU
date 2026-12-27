import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: mačka Bundica.
export const FPS = 30;
export const DUR = 54;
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

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'BUNDICA', a, b, size = 150, now, kc = C.red}) => (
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

const Snow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({length: 70}, (_, i) => {
        const r = 4 + random(`r${i}`) * 10;
        const y = (random(`y${i}`) * 1920 + f * (3 + r * 0.5)) % 1960 - 20;
        const px = random(`x${i}`) * 1080 + Math.sin(f / 25 + i) * 24;
        return <div key={i} style={{position: 'absolute', left: px, top: y, width: r * 2, height: r * 2, borderRadius: r, background: '#fff', opacity: 0.35 + random(`o${i}`) * 0.5, filter: 'blur(1.5px)'}} />;
      })}
    </AbsoluteFill>
  );
};

const Smoke: React.FC<{amt: number}> = ({amt}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: amt}}>
      {Array.from({length: 26}, (_, i) => {
        const r = 200 + random(`sr${i}`) * 260;
        const p = (random(`sp${i}`) + f / (90 + random(`sv${i}`) * 80)) % 1;
        const o = Math.sin(p * Math.PI) * 0.6;
        return <div key={i} style={{position: 'absolute', left: random(`sx${i}`) * 1080 - r + Math.sin(f / 30 + i) * 40, top: 1500 - p * 1500 - r / 2, width: r * 2, height: r * 2, borderRadius: r, background: 'radial-gradient(circle, rgba(165,160,155,.9), rgba(120,115,110,0) 68%)', opacity: o}} />;
      })}
    </AbsoluteFill>
  );
};

// noćno predsoblje: mačka gleda u ulazna vrata, dim ulazi ispod vrata (ilustracija)
const OPEN = 5.9; // s: „Otvara vrata"
const Hall: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const open = interpolate(t, [OPEN, OPEN + 1], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const fill = interpolate(t, [OPEN + 0.9, OPEN + 2.2], [0, 1], clamp);
  const seep = interpolate(t, [0, 4], [0.15, 1], clamp);
  const tail = Math.sin(f / 9) * 14;
  const glow = 0.75 + 0.25 * Math.sin(f / 4) * Math.sin(f / 7);
  const meow = (at: number, x: number, y: number) => {
    const p = interpolate(t, [at, at + 1.2], [0, 1], clamp);
    return p > 0 && p < 1 ? <div style={{position: 'absolute', left: x, top: y - p * 110, opacity: Math.sin(p * Math.PI), fontFamily: F.disp, fontWeight: 900, fontSize: 74, color: C.volt, transform: 'rotate(-7deg)', textShadow: '0 6px 24px #000'}}>MJAU!</div> : null;
  };
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #11131c 0%, #171a26 70%, #0c0d12 70%, #08080b 100%)'}}>
      <div style={{position: 'absolute', left: 300, top: 640, width: 480, height: 704, background: `radial-gradient(circle at 50% 80%, rgba(255,130,40,${glow}), #6b2a10 55%, #2a1410)`, border: '22px solid #2c2a30', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 322, top: 662, width: 436, height: 682, perspective: 1400}}>
        <div style={{width: '100%', height: '100%', background: 'linear-gradient(90deg, #4a3224, #5d4030)', transformOrigin: 'left center', transform: `rotateY(${-78 * open}deg)`, position: 'relative'}}>
          <div style={{position: 'absolute', left: 50, right: 50, top: 50, height: 240, border: '6px solid #3a261b'}} />
          <div style={{position: 'absolute', left: 50, right: 50, bottom: 50, height: 240, border: '6px solid #3a261b'}} />
          <div style={{position: 'absolute', right: 24, top: 330, width: 20, height: 70, borderRadius: 10, background: '#c9a75a'}} />
          <div style={{position: 'absolute', left: 203, top: 120, width: 30, height: 30, borderRadius: 15, background: '#16100c', border: '5px solid #c9a75a'}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 300, top: 1334, width: 480, height: 14, background: `rgba(255,140,50,${glow})`, boxShadow: `0 0 70px 14px rgba(255,120,30,${0.6 * glow})`}} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = (i / 6 + f / 80) % 1;
        return <div key={i} style={{position: 'absolute', left: 280 + i * 80, top: 1270 - p * 260, width: 200, height: 160, borderRadius: 90, background: 'radial-gradient(circle, rgba(180,175,170,.7), rgba(150,145,140,0) 70%)', opacity: seep * Math.sin(p * Math.PI) * 0.8}} />;
      })}
      <svg width={300} height={330} viewBox="0 0 300 330" style={{position: 'absolute', left: 700, top: 1035, overflow: 'visible'}}>
        <path d={`M222 292 Q ${300 + tail} 280 ${285 + tail} 190`} stroke="#33313a" strokeWidth={24} strokeLinecap="round" fill="none" />
        <path d="M92 310 C70 200 100 140 150 140 C215 140 246 220 238 310 Z" fill="#f1ede6" />
        <path d="M165 145 C215 150 244 215 238 295 C205 270 170 210 165 145 Z" fill="#33313a" />
        <ellipse cx={128} cy={100} rx={60} ry={52} fill="#f1ede6" />
        <path d="M78 72 L82 12 L122 50 Q152 46 160 56 L186 22 L186 96 Q180 140 150 146 Q152 96 118 92 Q92 90 78 72 Z" fill="#33313a" />
        <ellipse cx={92} cy={98} rx={7} ry={10} fill={C.volt} />
        <path d="M66 112 L78 108 L76 120 Z" fill="#e58a8a" />
      </svg>
      {meow(0.4, 610, 990)}
      {meow(2.0, 520, 940)}
      {meow(3.4, 640, 1000)}
      <Smoke amt={fill} />
      <AbsoluteFill style={{background: `rgba(120,112,105,${0.35 * fill})`}} />
      <div style={{position: 'absolute', bottom: 120, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 26, color: 'rgba(255,255,255,.5)', letterSpacing: 4}}>ILUSTRACIJA</div>
    </AbsoluteFill>
  );
};

const Night: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0a0d1c, #1a2140 75%, #0b0d18)'}}>
      <div style={{position: 'absolute', left: 640, top: 740, width: 230, height: 230, borderRadius: 115, boxShadow: 'inset -52px 24px 0 0 #f4e7b4', transform: 'rotate(-20deg)'}} />
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 22) % 66) / 66;
        return <div key={i} style={{position: 'absolute', left: 250 + p * 160, top: 1200 - p * 330, fontFamily: F.disp, fontWeight: 900, fontSize: 80 + p * 90, color: '#fff', opacity: Math.sin(p * Math.PI) * 0.9}}>Z</div>;
      })}
    </AbsoluteFill>
  );
};

const Quote: React.FC = () => (
  <div style={{position: 'absolute', top: 250, left: 70, right: 70}}>
    <Pop>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 118, lineHeight: 1, letterSpacing: -3, color: C.white, textShadow: '0 10px 40px rgba(0,0,0,.8)'}}>„Umalo nisam pao <span style={{color: C.volt}}>u nesvest.“</span></div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: 'rgba(255,255,255,.9)', marginTop: 28}}>— Predrag, za Telegraf</div>
    </Pop>
  </div>
);

const T = 'Foto: privatna arhiva / Telegraf';
const PX = 'Snimak: Pixabay (ilustracija)';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 3.8, el: <><Photo src="media/b4.jpg" dur={3.8} full y={10} credit={T} /><Head k="BEOGRAD" a="SPASILA JE" b="CEO ULAZ?" size={150} now /></>},
  {s: 3.8, e: 5.4, el: <><Photo src="media/b2.jpg" dur={1.6} full y={10} credit={T} /><Head k="ZOVE SE" a="BUNDICA" size={180} now /></>},
  {s: 5.4, e: 11.9, el: <><Photo src="media/b1.jpg" dur={6.5} credit={T} /><Snow /><Head k="2016." a="NAŠLI SU JE" b="SMRZNUTU" size={140} /></>},
  {s: 11.9, e: 17.6, el: <><Photo src="media/b2.jpg" dur={5.7} full y={10} credit={T} /><Head k="SAMO PAR MESECI" a="KAO KRZNENA" b="BUNDA" size={132} /></>},
  {s: 17.6, e: 20.3, el: <><Night /><Head k="2 GODINE KASNIJE" a="PREDRAG" b="SPAVA" size={160} /></>},
  {s: 20.3, e: 30.0, el: <><Hall /><Sequence durationInFrames={Math.round(4.6 * FPS)} layout="none"><Head k="PREDSOBLJE" a="GLEDA" b="U VRATA" size={150} /></Sequence><Sequence from={Math.round(7.3 * FPS)} layout="none"><Shake><Head k="OTVORIO JE" a="GUST" b="DIM" size={200} now /></Shake></Sequence></>},
  {s: 30.0, e: 33.1, el: <><AbsoluteFill style={{background: '#1d1b1a'}} /><Smoke amt={1} /><Dark o={0.3} /><Quote /></>},
  {s: 33.1, e: 36.0, el: <><Video src="media/rotacija.mp4" dur={2.9} dim={0.35} credit={PX} /><Head k="BRZO ZATVARA VRATA" a="ZOVE" b="VATROGASCE" size={136} /></>},
  {s: 36.0, e: 39.4, el: <><Video src="media/plamen.mp4" dur={3.4} dim={0.15} credit={PX} /><Head k="STIGLI ZA PAR MINUTA" a="STAN" b="JE GOREO" size={150} /></>},
  {s: 39.4, e: 43.05, el: <><Photo src="media/b4.jpg" dur={3.7} full y={0} credit={T} /><Head k="KROZ ZATVORENA VRATA" a="OSETILA" b="JE PRVA" size={150} /></>},
  {s: 43.05, e: 46.9, el: <><Photo src="media/b1.jpg" dur={3.9} credit={T} /><Head k="PREDRAG I BUNDICA" a="SPASILI SU JE." b="SPASILA JE NJIH." size={106} /></>},
  {s: 46.9, e: DUR, el: <><Photo src="media/b3.jpg" dur={7.1} full y={20} credit={T} /><Dark o={0.2} /><Head k="PIŠITE U KOMENTARIMA" a="A VAŠ" b="LJUBIMAC?" size={150} /><End /></>},
];

const X = 6;
const BeatV: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Bundica: React.FC = () => (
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
