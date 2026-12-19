import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: tri životinje iz Bariča.
export const FPS = 30;
export const DUR = 65.0;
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

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'BARIČ', a, b, size = 150, now, kc = C.red}) => (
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

const Quote: React.FC = () => {
  const f = useCurrentFrame();
  const a = fade(f, 6, 14);
  return (
    <div style={{position: 'absolute', top: 230, left: 70, right: 70, opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 220, lineHeight: 0.6, color: C.volt}}>“</div>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: -2, color: C.white, textShadow: '0 10px 40px rgba(0,0,0,.8)'}}>
        Ne znam kako, ali znam da je ovo <span style={{color: C.volt}}>pravo malo čudo.</span>
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: 'rgba(255,255,255,.85)', marginTop: 24}}>— devojka (22), Barič</div>
    </div>
  );
};

const Count: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.max(0, 15 - Math.floor(f / 6.5));
  const s = 1 + 0.08 * Math.exp(-((f % 6.5) / 2));
  return (
    <AbsoluteFill style={{background: '#0A0A0C', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{marginTop: -260, textAlign: 'center'}}>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 420, lineHeight: 1, color: n <= 3 ? C.red : C.white, transform: `scale(${s})`, fontVariantNumeric: 'tabular-nums'}}>{n}</div>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 46, letterSpacing: 8, color: C.volt}}>SEKUNDI</div>
      </div>
    </AbsoluteFill>
  );
};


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

// ilustrovana ptica (nema fotografije papagaja iz treće priče)
const BirdShape: React.FC<{flap: number; c?: string}> = ({flap, c = '#E9E4D8'}) => (
  <svg width={260} height={220} viewBox="0 0 260 220">
    <path d="M150 40 C170 10 200 6 214 22 C200 22 192 30 190 40" fill={C.volt} />
    <ellipse cx={170} cy={70} rx={38} ry={34} fill={C.volt} />
    <circle cx={182} cy={62} r={6} fill="#111" />
    <circle cx={190} cy={80} r={9} fill="#E0663A" />
    <path d="M205 70 L228 78 L205 86 Z" fill="#9A8F7A" />
    <ellipse cx={120} cy={120} rx={78} ry={46} fill={c} />
    <path d="M60 130 L0 190 L30 196 L80 150 Z" fill="#A9A396" />
    <g style={{transformOrigin: '130px 110px', transform: `rotate(${flap}deg)`}}>
      <path d="M90 110 C120 40 170 40 175 110 Z" fill="#BDB6A6" />
    </g>
  </svg>
);

const FlyOut: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [20, 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const x = interpolate(p, [0, 1], [300, 1250]);
  const y = 900 - 520 * p + Math.sin(f / 5) * 20;
  return (
    <div style={{position: 'absolute', left: x - 130, top: y - 110, transform: `scale(${1 - 0.4 * p}) rotate(${-15 * p}deg)`}}>
      <BirdShape flap={Math.sin(f / 2.2) * 35} />
    </div>
  );
};

const Clock: React.FC = () => {
  const f = useCurrentFrame();
  const h = interpolate(f, [0, 95], [3 + 10 / 60, 13], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
  const land = spring({frame: f - 120, fps: FPS, config: {damping: 13, stiffness: 120}});
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <>
      <div style={{position: 'absolute', top: 650, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 250, color: C.white, fontVariantNumeric: 'tabular-nums', textShadow: '0 10px 40px rgba(0,0,0,.8)'}}>{pad(hh)}:{pad(mm)}</div>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, letterSpacing: 6, color: C.volt}}>SKORO 10 SATI</div>
      </div>
      <div style={{position: 'absolute', left: 410, top: interpolate(land, [0, 1], [-300, 1040]), opacity: f > 118 ? 1 : 0}}>
        <BirdShape flap={f < 150 ? Math.sin(f / 2.2) * 35 : 0} />
      </div>
    </>
  );
};

const Trio: React.FC<{d?: number; top?: number}> = ({d = 0, top = 820}) => {
  const f = useCurrentFrame();
  const it = (i: number, el: React.ReactNode, lab: string) => {
    const a = spring({frame: f - d - i * 7, fps: FPS, config: {damping: 13, stiffness: 160}});
    return (
      <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        <div style={{width: 270, height: 270, borderRadius: 135, overflow: 'hidden', border: `8px solid ${C.volt}`, background: '#1b1b1e', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.7)'}}>{el}</div>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 46, color: C.white, textShadow: '0 4px 20px rgba(0,0,0,.9)'}}>{lab}</div>
      </div>
    );
  };
  const img = (s: string, pos = '50% 40%') => <Img src={staticFile(s)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />;
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, display: 'flex', justifyContent: 'space-between'}}>
      {it(0, img('media/lufi.jpg', '50% 30%'), 'LUFI')}
      {it(1, img('media/macak-krug.jpg'), 'MAČAK')}
      {it(2, <div style={{transform: 'scale(.9) translateX(-10px)'}}><BirdShape flap={0} /></div>, 'PAPAGAJ')}
    </div>
  );
};

const Dark: React.FC<{o?: number}> = ({o = 0.55}) => <AbsoluteFill style={{background: `rgba(5,5,8,${o})`}} />;
const LK = 'Foto: Fejsbuk / Kurir';
const K = 'Foto: Kurir TV';
const T = 'Foto: Telegraf';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 5.6, el: <><Video src="media/dron-b.mp4" dur={5.6} dim={0.55} /><Head k="BARIČ" a="LJUDI SU SPAVALI." b="ŽIVOTINJE SU ZNALE." size={100} now /><Trio d={-40} top={700} /></>},
  {s: 5.6, e: 11.7, el: <><Photo src="media/lufi.jpg" dur={6.1} full y={8} credit={LK} /><Head k="1 · LUFI" a="PROBUDIO" b="STEFANA" size={150} /></>},
  {s: 11.7, e: 16.4, el: <Shake><Photo src="media/krov.jpg" dur={4.7} credit="Foto: Kurir / privatna arhiva" /><Head a="KUĆA SE" b="URUŠILA" size={150} now /></Shake>},
  {s: 16.4, e: 18.7, el: <><Photo src="media/lufi.jpg" dur={2.3} full gray={1} y={8} /><Head a="OD TADA" b="GA NEMA" size={150} now /><Stamp t="NESTAO" d={4} /></>},
  {s: 18.7, e: 26.3, el: <><Photo src="media/macak-krug.jpg" dur={7.6} full y={10} credit={K} /><Head k="2 · MAČAK" a="PROBUDIO" b="SRĐANA" size={150} /></>},
  {s: 26.3, e: 30.0, el: <Count />},
  {s: 30.0, e: 35.5, el: <><Photo src="media/zagrljaj1.jpg" dur={5.5} full credit={T} /><Head k="2 DANA KASNIJE" a="ČEKAO" b="GA JE" size={160} /></>},
  {s: 35.5, e: 42.0, el: <><Photo src="media/krov-tg.jpg" dur={6.5} full credit="Foto: Telegraf (ilustracija ptice)" /><Dark o={0.35} /><Head k="3 · PAPAGAJ" a="IZLETEO JE" b="NAPOLJE" size={140} /><FlyOut /></>},
  {s: 42.0, e: 45.4, el: <><Video src="media/dron-d.mp4" dur={3.4} dim={0.5} /><Head a="BEŽALI SU" b="DA SE SPASU" size={140} now /></>},
  {s: 45.4, e: 50.9, el: <><Photo src="media/krov-tg.jpg" dur={5.5} full credit={T} /><Dark o={0.55} /><Head k="KADA SU SE VRATILI" a="ON JE" b="BIO TU" size={150} /><Clock /></>},
  {s: 50.9, e: 55.8, el: <><Photo src="media/krov-tg.jpg" dur={4.9} full credit={T} /><Dark o={0.65} /><Quote /></>},
  {s: 55.8, e: DUR, el: <><Photo src="media/zagrljaj2.jpg" dur={9.2} full y={20} credit={T} /><Dark o={0.6} /><Head k="PIŠITE U KOMENTARIMA" a="KOJA VAS JE" b="DIRNULA?" size={130} /><Trio d={6} top={640} /><End /></>},
];

const X = 6;
const Beat: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Tri: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={Math.round(b.s * FPS)} durationInFrames={Math.round((b.e - b.s) * FPS) + X}>
        <Beat b={b} i={i} />
      </Sequence>
    ))}
    <Captions />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
