import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, num} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: niški osnovci protiv petardi.
export const FPS = 30;
export const DUR = 52.2;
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

const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean; kc?: string}> = ({k = 'NIŠ', a, b, size = 150, now, kc = C.red}) => (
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

// poziv na praćenje i lajk (12,7–15,6 s): palac i dugme se „kliknu"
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

// fotografija sa protesta: mutna pozadina + izrez (cx, cy = centar u %, z = uvećanje)
const Pic: React.FC<{dur: number; z: number; cx: number; cy: number}> = ({dur, z, cx, cy}) => {
  const f = useCurrentFrame();
  const k = z * interpolate(f, [0, dur * FPS], [1, 1.07]);
  const w = 1080 * k, h = (w * 414) / 736, H = Math.min(900, 607 * z);
  const src = staticFile('media/protest.jpg');
  const x = Math.min(0, Math.max(1080 - w, 540 - w * cx)), y = Math.min(0, Math.max(H - h, H / 2 - h * cy));
  return (
    <AbsoluteFill style={{background: '#0b0d10', overflow: 'hidden'}}>
      <Img src={src} style={{position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(40px) brightness(.45)'}} />
      <div style={{position: 'absolute', top: 580, left: 0, width: 1080, height: H, overflow: 'hidden', borderTop: `8px solid ${C.volt}`, borderBottom: `8px solid ${C.volt}`}}>
        <Img src={src} style={{position: 'absolute', left: x, top: y, width: w, height: h, maxWidth: 'none'}} />
      </div>
      <div style={{position: 'absolute', top: 600, right: 30, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: '#fff', textShadow: '0 2px 8px #000'}}>Foto: Južne vesti</div>
    </AbsoluteFill>
  );
};

const P = (a: string) => `Ilustracija: ${a} / Pixabay`;
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 2.45, el: <><Pic dur={2.45} z={1.48} cx={0.72} cy={0.5} /><Head a="DECA SU" b="IZAŠLA NA ULICU" size={122} now /></>},
  {s: 2.45, e: 4.75, el: <><Low src="media/pskauc.mp4" dur={2.3} credit={P('moshehar')} /><Head k="NE ZBOG OCENA" a="ZBOG PASA" b="I MAČAKA" size={160} /></>},
  {s: 4.75, e: 8.8, el: <><Pic dur={4.1} z={1} cx={0.5} cy={0.5} /><Head k="PROTEST ĐAKA" a="JUČE U PODNE" b="GLAVNI TRG" size={132} /></>},
  {s: 8.8, e: 10.1, el: <><Pic dur={1.3} z={1.48} cx={0.3} cy={0.8} /><Head k="NJIHOVA PORUKA" a="GLASI:" size={170} /></>},
  {s: 10.1, e: 12.55, el: <><Pic dur={2.5} z={1.48} cx={0.78} cy={0.35} /><Shake><Head k="PAROLA" a="GRANULE," b="NE PETARDE!" size={148} now /></Shake></>},
  {s: 12.55, e: 15.7, el: <><Low src="media/pasjede.mp4" dur={3.2} credit={P('nafees123')} /><Head k="UMESTO PETARDI" a="GRANULE" b="U PARKOVE" size={160} /></>},
  {s: 15.7, e: 18.1, el: <><Low src="media/mackajede.mp4" dur={2.4} credit={P('garycunliffe')} /><Head k="ZA NAPUŠTENE" a="PSE" b="I MAČKE" size={180} /></>},
  {s: 18.1, e: 20.3, el: <><Pic dur={2.2} z={1.48} cx={0.3} cy={0.8} /><Head k="JEDAN ŠESTAK" a="OBJASNIO JE" b="ZAŠTO" size={142} /></>},
  {s: 20.3, e: 22.85, el: <><Low src="media/pssneg.mp4" dur={2.6} credit={P('brixiv')} /><Head k="PSI IMAJU" a="MNOGO JAČI" b="SLUH" size={150} /></>},
  {s: 22.85, e: 24.4, el: <><Low src="media/vatra.mp4" dur={1.6} credit={P('RainMeditateHub')} /><Head k="TEBI" a="ZABAVA" size={210} /></>},
  {s: 24.4, e: 26.0, el: <><Low src="media/psulica.mp4" dur={1.6} credit={P('flutie8211')} /><Head k="NJIMA" a="" b="STRAH" size={240} /></>},
  {s: 26.0, e: 29.1, el: <><Low src="media/macka2.mp4" dur={3.1} credit={P('NickyPe')} /><Head k="A ONDA" a="REČENICA" b="ZA SVE NAS" size={148} /></>},
  {s: 29.1, e: 31.75, el: <><Low src="media/psulica.mp4" dur={2.7} credit={P('flutie8211')} /><Head k="UČENIK ŠESTOG RAZREDA" a="NE MOGU" b="SAMI" size={180} /></>},
  {s: 31.75, e: 33.8, el: <><Pic dur={2.1} z={1.48} cx={0.3} cy={0.8} /><Head k="ZATO" a="MORAMO" b="MI" size={210} /></>},
  {s: 33.8, e: 36.2, el: <><Low src="media/petarda.mp4" dur={2.4} credit={P('Yoniteck')} /><Head k="U OPASNOSTI" a="NISU SAMO" b="ŽIVOTINJE" size={146} /></>},
  {s: 36.2, e: 41.0, el: <><Low src="media/petarda.mp4" dur={3.9} credit={P('Yoniteck')} dim={0.55} /><Head k="POLICIJA: POVREĐENI" a="DECA SU" b="VIŠE OD" size={160} /><Sequence from={40} layout="none"><div style={{position: 'absolute', top: 720, width: 1080, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 380, letterSpacing: -16, color: C.white, textShadow: '0 10px 60px #000'}}>50%</div></Sequence></>},
  {s: 41.0, e: 44.75, el: <><Pic dur={3.8} z={1.48} cx={0.3} cy={0.8} /><Head k="NA TRGU I" a="DRVO PORUKA" b="ZA BARIČ" size={142} /></>},
  {s: 44.75, e: 46.75, el: <><Low src="media/vatra.mp4" dur={2} credit={P('RainMeditateHub')} /><Head k="NOVA GODINA" a="ZA DVA" b="DANA" size={200} /></>},
  {s: 46.75, e: DUR, el: <><Low src="media/pskauc.mp4" dur={5.5} credit={P('moshehar')} /><Head k="NAPIŠI U KOMENTARU" a="PETARDE" b="ILI GRANULE?" size={142} /><End /></>},
];

const X = 6;
const BeatV: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Granule: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {B.map((b, i) => (
      <Sequence key={i} from={Math.round(b.s * FPS)} durationInFrames={Math.round((b.e - b.s) * FPS) + X}>
        <BeatV b={b} i={i} />
      </Sequence>
    ))}
    <Sequence from={Math.round(12.7 * FPS)} durationInFrames={88} layout="none"><Cta /></Sequence>
    <Captions />
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
