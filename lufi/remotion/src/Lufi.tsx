import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from './theme';

// Vertikalni Short 1080×1920: papagaj Lufi iz Bariča. Slika preko celog ekrana od prvog kadra.
export const FPS = 30;
export const DUR = 44.5;

const LINES: [number, number, string][] = [
  [0.0, 3.5, 'Ova mala ptica spasla je život čoveku u Bariču.'],
  [4.08, 10.58, 'Te noći Stefan je spavao, kada je njegov papagaj Lufi osetio prvi udar i probudio ga.'],
  [11.14, 13.96, 'Stefan je izašao iz kuće da vidi šta se dešava.'],
  [14.52, 17.56, 'Tada je sve eksplodiralo, i kuća se urušila.'],
  [18.4, 22.5, '„Da nije bilo njega, danas ne bih bio živ", napisao je Stefan.'],
  [23.28, 27.1, 'Jutro posle video je Lufija živog, ali preplašenog.'],
  [27.54, 28.88, 'Nije uspeo da ga uhvati.'],
  [28.88, 30.44, 'Od tada ga nema.'],
  [31.02, 32.92, 'Lufi se odaziva na svoje ime.'],
  [33.44, 37.66, 'Ako ste ga videli u Bariču ili oko Obrenovca, detalji su u opisu.'],
  [38.2, 39.1, 'Podelite ovo.'],
  [39.48, 42.38, 'Možda baš vi pomognete da se Lufi vrati kući.'],
];

const WORDS = LINES.flatMap(([s, e, text], li) => {
  const ws = text.split(/\s+/);
  const total = ws.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  return ws.map((w) => {
    const st = s + ((e - s) * acc) / total;
    acc += w.length + 1;
    return {w, st, en: s + ((e - s) * acc) / total, li};
  });
});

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

const Video: React.FC<{src: string; dur: number; dim?: number}> = ({src, dur, dim = 0.5}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.08, 1.2]);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.08)`}} />
      <Shade />
      <div style={{position: 'absolute', top: 1270, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.75)'}}>Snimak: društvene mreže</div>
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

const Quote: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [6, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 230, left: 70, right: 70, opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 220, lineHeight: 0.6, color: C.volt}}>“</div>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 92, lineHeight: 1.02, letterSpacing: -2, color: C.white, textShadow: '0 10px 40px rgba(0,0,0,.8)'}}>
        Da nije bilo njega, <span style={{color: C.volt}}>danas ne bih bio živ.</span>
      </div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: 'rgba(255,255,255,.85)', marginTop: 24}}>— Stefan, Barič</div>
    </div>
  );
};

const Stamp: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 12, fps, config: {damping: 9, stiffness: 220}});
  return (
    <div style={{position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `rotate(-12deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, s * 2), border: `12px solid ${C.red}`, color: C.red, fontFamily: F.disp, fontWeight: 900, fontSize: 170, letterSpacing: 6, padding: '6px 40px', background: 'rgba(0,0,0,.35)'}}>NESTAO</div>
    </div>
  );
};

const Info: React.FC = () => {
  const f = useCurrentFrame();
  const a = (d: number) => interpolate(f, [d, d + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const row = (d: number, k: string, v: string) => (
    <div style={{opacity: a(d), transform: `translateX(${(1 - a(d)) * -40}px)`, display: 'flex', gap: 24, alignItems: 'baseline', marginTop: 18}}>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: C.volt, width: 210}}>{k}</div>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 54, color: C.white}}>{v}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: 820, left: 60, right: 60, background: 'rgba(10,10,12,.82)', borderLeft: `10px solid ${C.volt}`, padding: '30px 36px 40px'}}>
      {row(4, 'IME', 'Lufi')}
      {row(12, 'IZGLED', 'siva nimfa, žuta glava')}
      {row(20, 'NESTAO', 'Barič, 12. 12.')}
      {row(28, 'OKOLINA', 'Barič i Obrenovac')}
    </div>
  );
};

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

const K = 'Foto: Kurir / privatna arhiva';
type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 3.9, el: <><Photo src="media/lufi.jpg" dur={3.9} full y={5} credit="Foto: Fejsbuk / Kurir" /><Head a="SPASAO MU" b="ŽIVOT" size={150} now /></>},
  {s: 3.9, e: 10.9, el: <><Video src="media/dron-b.mp4" dur={7} dim={0.45} /><Head k="TE NOĆI" a="PRVI UDAR." b="LUFI GA BUDI." size={118} /></>},
  {s: 10.9, e: 14.3, el: <><Photo src="media/kuca-spolja.jpg" dur={3.4} credit={K} /><Head a="IZAŠAO JE" b="IZ KUĆE" size={140} /></>},
  {s: 14.3, e: 16.2, el: <Shake><Photo src="media/krov.jpg" dur={1.9} credit={K} /><Head a="KUĆA SE" b="URUŠILA" size={150} now /></Shake>},
  {s: 16.2, e: 18.1, el: <><Photo src="media/zid.jpg" dur={1.9} credit={K} /><Head a="KUĆA SE" b="URUŠILA" size={150} now /></>},
  {s: 18.1, e: 23.0, el: <><Photo src="media/lufi.jpg" dur={4.9} full y={10} credit="Foto: Fejsbuk / Kurir" /><Quote /></>},
  {s: 23.0, e: 27.4, el: <><Photo src="media/hodnik.jpg" dur={4.4} credit={K} /><Head k="JUTRO POSLE" a="VIDEO GA" b="JE ŽIVOG" size={140} /></>},
  {s: 27.4, e: 30.8, el: <><Photo src="media/lufi.jpg" dur={3.4} full gray={1} y={10} /><Head a="OD TADA" b="GA NEMA" size={150} /><Stamp /></>},
  {s: 30.8, e: 38.0, el: <><Photo src="media/lufi.jpg" dur={7.2} full y={8} /><Head k="TRAŽI SE" kc={C.volt} a="ODAZIVA SE" b="NA „LUFI”" size={120} /><Info /></>},
  {s: 38.0, e: DUR, el: <><Photo src="media/lufi.jpg" dur={6.5} full y={4} /><Head k="PODELI" a="POMOZI DA SE" b="VRATI KUĆI" size={118} /><End /></>},
];

const X = 6;
const Beat: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <AbsoluteFill style={{opacity: a, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Lufi: React.FC = () => (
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
