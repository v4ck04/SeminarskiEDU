import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';
import W from './words.json';

// Vertikalni Short 1080×1920: mačak koji je spasao Srđana.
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
        Čekao me je. <span style={{color: C.volt}}>Njemu sam zahvalan najviše na svetu.</span>
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: 'rgba(255,255,255,.85)', marginTop: 24}}>— Srđan, Barič</div>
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

const K = 'Foto: Kurir TV';
const T = 'Foto: Telegraf';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 4.0, el: <><Photo src="media/macak-krug.jpg" dur={4} full y={10} credit={K} /><Head k="BARIČ" a="SPASAO MU" b="ŽIVOT" size={150} now /></>},
  {s: 4.0, e: 10.6, el: <><Video src="media/dron-b.mp4" dur={6.6} dim={0.5} /><Head k="TE NOĆI" a="SVI SU" b="SPAVALI" size={140} /></>},
  {s: 10.6, e: 16.1, el: <Shake><Photo src="media/macak-krug.jpg" dur={5.5} credit={K} /><Head k="„KAO PIVSKA FLAŠA O POD”" a="ODJEDNOM," b="BUKA" size={150} now /></Shake>},
  {s: 16.1, e: 23.6, el: <><Photo src="media/srdjan-krug.jpg" dur={7.5} credit={K} /><Head k="SRĐAN" a="ZATVORIO JE" b="PROZORE" size={130} /></>},
  {s: 23.6, e: 27.9, el: <Count />},
  {s: 27.9, e: 34.6, el: <Shake><Photo src="media/soba.jpg" dur={6.7} credit={K} /><Head a="SVE SE" b="ZATRESLO" size={150} now /></Shake>},
  {s: 34.6, e: 39.9, el: <><Video src="media/dron-d.mp4" dur={5.3} dim={0.55} /><Head k="BEZ OGREBOTINE" a="ALI MAČKA" b="NIJE BILO" size={140} /></>},
  {s: 39.9, e: 43.6, el: <><Photo src="media/baric-ulica.jpg" dur={3.7} credit="Foto: Nova.rs" /><Head k="2 DANA KASNIJE" a="VRATIO SE" b="KUĆI" size={150} /></>},
  {s: 43.6, e: 45.8, el: <><Photo src="media/soba.jpg" dur={2.2} gray={1} credit={K} /><Head a="KUĆE" b="VIŠE NEMA" size={150} now /></>},
  {s: 45.8, e: 48.2, el: <><Photo src="media/zagrljaj1.jpg" dur={2.4} full y={0} credit={T} /><Head a="ČEKAO" b="GA JE" size={160} /></>},
  {s: 48.2, e: 52.8, el: <><Photo src="media/zagrljaj2.jpg" dur={4.6} full y={20} credit={T} /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.8) 0%, rgba(0,0,0,.55) 55%, rgba(0,0,0,0) 75%)'}} /><Quote /></>},
  {s: 52.8, e: DUR, el: <><Photo src="media/zagrljaj3.jpg" dur={5.2} full y={10} credit={T} /><Head k="PODELI" a="ZAGRLITE" b="SVOG LJUBIMCA" size={118} /><End /></>},
];

const X = 6;
const Beat: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Macak: React.FC = () => (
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
