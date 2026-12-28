import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, num} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: sove utine i novogodišnja rasveta u Kikindi.
export const FPS = 30;
export const DUR = 58.2;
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
          {w.w.replace(/[.,:;„"“”]/g, '')}{' '}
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
        <div style={{position: 'absolute', top: 520, left: 0, width: 1080, height: 1400, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 90px)'}}>
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${50 + y}% 0%`, transform: `scale(${z})`, transformOrigin: '50% 20%', filter: flt}} />
        </div>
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

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'KIKINDA', a, b, size = 150, now, kc = C.red}) => (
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


const Count: React.FC<{to: number; from?: number; len?: number; size?: number; top?: number; unit?: string}> = ({to, from = 0, len = 1.2, size = 300, top = 640, unit}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [0, len * FPS], [from, to], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top, left: 40, right: 40, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, color: C.volt, textShadow: '0 12px 50px rgba(0,0,0,.85)'}}>
      <div style={{fontSize: size, lineHeight: 1, letterSpacing: -6, fontVariantNumeric: 'tabular-nums'}}>{num(Math.round(v))}</div>
      {unit && <div style={{fontSize: 60, color: C.white, letterSpacing: -1, marginTop: 10}}>{unit}</div>}
    </div>
  );
};

// poziv na praćenje i lajk (14,3–17,2 s): palac i dugme se „kliknu"
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inn = spring({frame: f, fps, config: {damping: 12, stiffness: 170}});
  const out = interpolate(f, [80, 87], [1, 0], clamp);
  const press = (at: number) => 1 - 0.14 * Math.max(0, 1 - Math.abs(f - at) / 5);
  const liked = f >= 24;
  const followed = f >= 44;
  return (
    <div style={{position: 'absolute', top: 960, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center', opacity: Math.min(1, inn * 1.4) * out, transform: `translateY(${(1 - inn) * 120}px)`}}>
      <div style={{width: 150, height: 150, borderRadius: 75, background: liked ? C.volt : C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press(24)}) rotate(${liked ? Math.sin((f - 24) / 2.5) * 14 * Math.max(0, 1 - (f - 24) / 18) : 0}deg)`, boxShadow: '0 16px 50px rgba(0,0,0,.6)'}}>
        <svg width={84} height={84} viewBox="0 0 24 24"><path d="M2 10h4v11H2zM8 21h9.5a2.5 2.5 0 0 0 2.4-1.8l2-7A2.5 2.5 0 0 0 19.500 9H14.500l.8-4.200A2.300 2.300 0 0 0 11 3.500L8 10z" fill={C.ink} /></svg>
      </div>
      <div style={{height: 150, padding: '0 54px', borderRadius: 75, background: followed ? C.white : C.red, color: followed ? C.ink : C.white, display: 'flex', alignItems: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 76, letterSpacing: -2, transform: `scale(${press(44)})`, boxShadow: '0 16px 50px rgba(0,0,0,.6)'}}>{followed ? 'PRATIŠ ✓' : 'ZAPRATI'}</div>
    </div>
  );
};


// snimak ispod naslova: mutna kopija u pozadini, oštar kadar od 520 px naniže
const Low: React.FC<{src: string; dur: number; credit: string; dim?: number}> = ({src, dur, credit, dim = 0}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.02, 1.12]);
  return (
    <AbsoluteFill style={{background: '#0b0d10', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} muted style={{position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(40px) brightness(.4)'}} />
      <div style={{position: 'absolute', top: 520, left: 0, width: 1080, height: 1400, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 90px)'}}>
        <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.06)`}} />
      </div>
      <Shade />
      <div style={{position: 'absolute', top: 1290, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.85)', textShadow: '0 2px 8px #000'}}>{credit}</div>
    </AbsoluteFill>
  );
};

// trg se gasi: treperenje pa mrak (off = sekunda gašenja u kadru)
const LightsOff: React.FC<{off: number}> = ({off}) => {
  const f = useCurrentFrame();
  const t = f / FPS - off;
  const b = t < -0.3 ? 1 : t < 0 ? (Math.floor(f / 2) % 2 ? 1 : 0.35) : 0.1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: `brightness(${b}) saturate(${t < 0 ? 1 : 0.2})`}}><Photo src="media/pnov.jpg" dur={2.7} full /></AbsoluteFill>
    </AbsoluteFill>
  );
};

// pravilo: rasveta najmanje 5 m od stabla sa sovama
const Rule: React.FC = () => {
  const f = useCurrentFrame();
  const l = interpolate(f, [30, 62], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const on = Math.floor(f / 9) % 2;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0d1424, #1a2438 70%, #10151f 70%, #0b0e14)'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <rect x={236} y={960} width={36} height={385} fill="#4b3527" />
        <circle cx={254} cy={830} r={170} fill="#23462f" /><circle cx={160} cy={920} r={120} fill="#2a5438" /><circle cx={350} cy={925} r={115} fill="#2a5438" />
        <g transform="translate(254 880)">
          <path d="M-44 -66 L-30 -34 H30 L44 -66 Q58 -20 50 40 Q40 86 0 88 Q-40 86 -50 40 Q-58 -20 -44 -66 Z" fill="#a87f4f" />
          <path d="M-26 20 Q0 90 26 20 Z" fill="#d8bd8f" />
          <circle cx={-20} cy={-14} r={19} fill="#e9d6ae" /><circle cx={20} cy={-14} r={19} fill="#e9d6ae" />
          <circle cx={-20} cy={-14} r={12} fill="#F08A1C" /><circle cx={20} cy={-14} r={12} fill="#F08A1C" />
          <circle cx={-20} cy={-14} r={6} fill="#111" /><circle cx={20} cy={-14} r={6} fill="#111" />
          <path d="M-6 0 L6 0 L0 14 Z" fill="#222" />
        </g>
        <rect x={848} y={800} width={14} height={545} fill="#5b6470" />
        <path d="M855 810 Q940 900 1080 850" stroke="#8a93a0" strokeWidth={5} fill="none" />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={870 + i * 48} cy={[832, 866, 877, 872, 858][i]} r={15} fill={(i + on) % 2 ? C.volt : '#fff3c4'} style={{filter: 'drop-shadow(0 0 16px #F2C200)'}} />)}
        <line x1={254} y1={1180} x2={254 + 601 * l} y2={1180} stroke={C.volt} strokeWidth={9} strokeDasharray="24 14" />
        <line x1={254} y1={1145} x2={254} y2={1215} stroke={C.volt} strokeWidth={9} />
        {l > 0.98 && <line x1={855} y1={1145} x2={855} y2={1215} stroke={C.volt} strokeWidth={9} />}
      </svg>
      <div style={{position: 'absolute', top: 1040, left: 380, width: 440, textAlign: 'center', opacity: l, fontFamily: F.disp, fontWeight: 900, fontSize: 110, letterSpacing: -4, color: C.white}}>5 m</div>
    </AbsoluteFill>
  );
};

const G = 'Snimak: Gojko G / YouTube';
const N = 'Foto: R. Šegrt / Novosti';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 5.0, el: <><Low src="media/s5.mp4" dur={5} credit={G} /><Head a="BEZ LAMPICA" b="ZBOG NJE" size={138} now /></>},
  {s: 5.0, e: 7.1, el: <><Low src="media/s4.mp4" dur={2.1} credit="Snimak: The Urban Birder World" /><Head k="OVO JE" a="SOVA" b="UTINA" size={180} /></>},
  {s: 7.1, e: 10.7, el: <><Low src="media/s1.mp4" dur={3.6} credit="Snimak: Olga_Fil / Pixabay" /><Head k="SVAKE ZIME" a="STOTINE" b="U CENTRU" size={160} /></>},
  {s: 10.7, e: 15.1, el: <><Low src="media/s6.mp4" dur={4.4} credit={G} dim={0.35} /><Head k="PREBROJANE 2009." a="SOVA:" size={150} /><Sequence from={48} layout="none"><Count to={743} size={380} top={600} len={1.6} /></Sequence></>},
  {s: 15.1, e: 18.6, el: <><Low src="media/s2.mp4" dur={3.5} credit={G} /><Head k="GRADSKO ZIMOVALIŠTE" a="NAJVEĆE" b="NA SVETU" size={160} /></>},
  {s: 18.6, e: 21.4, el: <><Photo src="media/pnov.jpg" dur={2.8} full credit={N} /><Head k="OVE ZIME" a="GRAD OKAČIO" b="LAMPICE" size={136} /></>},
  {s: 21.4, e: 23.4, el: <><Photo src="media/pkur.jpg" dur={2} full credit="Foto: Kurir" /><Head k="MINISTARSTVU" a="STIGLA" b="PRIJAVA" size={160} /></>},
  {s: 23.4, e: 25.8, el: <><Photo src="media/pnov.jpg" dur={2.4} full credit={N} /><Dark o={0.35} /><Head k="INSPEKCIJA" a="NALOG:" size={160} /><Stamp t="SKLONITI" d={24} /></>},
  {s: 25.8, e: 28.45, el: <><LightsOff off={2.0} /><Head k="SUBOTA UVEČE" a="TRG SE" b="UGASIO" size={170} /></>},
  {s: 28.45, e: 32.6, el: <><Photo src="media/pkur.jpg" dur={4.2} full credit="Foto: Kurir" gray={0.7} /><Dark o={0.3} /><Head k="REAKCIJE" a="DECA OSTAJU" b="BEZ PRAZNIKA" size={122} /></>},
  {s: 32.6, e: 34.25, el: <><Low src="media/s4.mp4" dur={1.7} credit="Snimak: The Urban Birder World" /><Shake><Head k="ALI" a="EVO" b="OBRTA" size={200} now /></Shake></>},
  {s: 34.25, e: 39.4, el: <><Rule /><Head k="GRADSKO PRAVILO" a="NAJMANJE" b="5 METARA" size={156} /></>},
  {s: 39.4, e: 42.55, el: <><Photo src="media/pkur.jpg" dur={3.2} full credit="Foto: Kurir" /><Head k="KAŽE ORNITOLOG" a="GRAD NIJE" b="POŠTOVAO SEBE" size={118} /></>},
  {s: 42.55, e: 45.55, el: <><Photo src="media/pnov.jpg" dur={3} full credit={N} /><Head k="LAMPICE" a="NISU NAJVEĆI" b="PROBLEM" size={132} /></>},
  {s: 45.55, e: 49.2, el: <><AbsoluteFill style={{filter: 'brightness(.6) saturate(.5) hue-rotate(120deg)'}}><Video src="media/polja.mp4" dur={3.7} dim={0.3} credit="" /></AbsoluteFill><Head k="NOĆU" a="SOVE LOVE" b="PO NJIVAMA" size={142} /></>},
  {s: 49.2, e: 52.1, el: <><Low src="media/vatromet.mp4" dur={2.9} credit="Snimak: Kmeel_com / Pixabay" /><Head k="PRAVI PROBLEM" a="PETARDE" b="I VATROMET" size={146} /></>},
  {s: 52.1, e: DUR, el: <><Low src="media/s5.mp4" dur={6.1} credit={G} /><Head k="PIŠITE U KOMENTARIMA" a="LAMPICE" b="ILI SOVE?" size={160} /><End /></>},
];

const X = 6;
const BeatV: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Sove: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={Math.round(b.s * FPS)} durationInFrames={Math.round((b.e - b.s) * FPS) + X}>
        <BeatV b={b} i={i} />
      </Sequence>
    ))}
    <Sequence from={Math.round(14.3 * FPS)} durationInFrames={88} layout="none"><Cta /></Sequence>
    <Captions />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
