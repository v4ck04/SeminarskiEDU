import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, F, num} from './theme';

// Pravi vertikalni Short (1080×1920): slika preko celog ekrana od prvog kadra.
export const FPS = 30;
export const DUR = 49.5;

// rečenice skripte i vreme iz transkripta glasa (s)
const LINES: [number, number, string][] = [
  [0.0, 5.38, 'Novac koji je izgoreo ili se oštetio u eksploziji u Bariču ne morate da bacite.'],
  [6.14, 10.88, 'Narodna banka Srbije odlučila je da se zamena takvog novca ne naplaćuje.'],
  [11.7, 17.28, 'Dinarske novčanice menjaju se ako je sačuvano najmanje 51 odsto novčanice.'],
  [17.9, 23.78, 'Isto važi i za oštećene evre i drugu stranu valutu, ako ispunjavaju uslove za zamenu.'],
  [24.28, 27.52, 'Novac spakujte posebno i odnesite u banku.'],
  [27.52, 31.52, 'Zamena važi do kraja avgusta 2027.'],
  [32.54, 37.88, 'Bez provizije su i sve uplate za pomoć Bariču, na račun države i Crvenog krsta.'],
  [38.58, 44.28, 'Na državni račun je za samo dva dana stiglo više od 350 miliona dinara.'],
  [45.0, 47.16, 'Pošaljite ovo nekome iz Bariča.'],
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
    <div style={{position: 'absolute', top: 1330, left: 50, right: 50, textAlign: 'center', fontFamily: F.disp, fontWeight: 900, fontSize: 82, lineHeight: 1.1, letterSpacing: -1, textTransform: 'uppercase'}}>
      {g.map((w, j) => (
        <span key={j} style={{color: w === cur ? C.volt : C.white, textShadow: '0 4px 0 rgba(0,0,0,.9), 0 8px 30px rgba(0,0,0,.9)'}}>
          {w.w.replace(/[.,:;]$/, '')}{' '}
        </span>
      ))}
    </div>
  );
};

// pozadinski snimak preko celog ekrana, sa sporim zumom
const BG: React.FC<{src: string; dur: number; from?: number; dim?: number; rate?: number; img?: boolean}> = ({src, dur, from = 0, dim = 0.55, rate = 1, img}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.08, 1.2]);
  const st: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: `brightness(${1 - dim}) contrast(1.08) saturate(.9)`};
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      {img ? <Img src={staticFile(src)} style={st} /> : <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * FPS)} playbackRate={rate} muted style={st} />}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.75) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 55%, rgba(0,0,0,.8) 100%)'}} />
    </AbsoluteFill>
  );
};

const Pop: React.FC<{d?: number; children: React.ReactNode}> = ({d = 0, children}) => {
  const f = useCurrentFrame() + (d < 0 ? 100 : 0);
  const {fps} = useVideoConfig();
  const s = spring({frame: f - d, fps, config: {damping: 14, stiffness: 180}});
  return <div style={{opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) scale(${0.9 + 0.1 * s})`, transformOrigin: 'left center'}}>{children}</div>;
};

// naslov gore: mali natpis + 1–2 velika reda
const Head: React.FC<{k?: string; a: string; b?: string; size?: number; now?: boolean}> = ({k = 'BARIČ · 16. 12. 2026.', a, b, size = 150, now}) => (
  <div style={{position: 'absolute', top: 230, left: 70, right: 70}}>
    <Pop d={now ? -1 : 0}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, background: C.red, color: C.white, fontFamily: F.sans, fontWeight: 800, fontSize: 32, letterSpacing: 4, padding: '10px 20px'}}>{k}</div>
    </Pop>
    <Pop d={now ? -1 : 4}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -4, color: C.white, marginTop: 24, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>{a}</div>
    </Pop>
    {b && (
      <Pop d={now ? -1 : 9}>
        <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -4, color: C.volt, textShadow: '0 10px 40px rgba(0,0,0,.7)'}}>{b}</div>
      </Pop>
    )}
  </div>
);

const Credit: React.FC<{t: string}> = ({t}) => (
  <div style={{position: 'absolute', top: 1230, right: 50, fontFamily: F.sans, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,.7)', letterSpacing: 1}}>{t}</div>
);

// novčanica koja se puni do 51%
const Note51: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [12, 60], [0, 51], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top: 720, left: 90, width: 900}}>
      <div style={{position: 'relative', width: 900, height: 430, borderRadius: 18, background: '#2a2622', border: '6px solid rgba(255,255,255,.85)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, width: `${p}%`, background: C.volt}} />
        <div style={{position: 'absolute', inset: 22, border: '3px dashed rgba(0,0,0,.35)', borderRadius: 10}} />
        <div style={{position: 'absolute', left: 50, top: 40, fontFamily: F.disp, fontWeight: 900, fontSize: 64, color: 'rgba(0,0,0,.55)'}}>RSD</div>
        <div style={{position: 'absolute', right: 50, bottom: 30, fontFamily: F.disp, fontWeight: 900, fontSize: 64, color: 'rgba(255,255,255,.35)'}}>RSD</div>
        <div style={{position: 'absolute', left: `${p}%`, top: 0, bottom: 0, width: 8, background: C.white, opacity: p > 1 ? 1 : 0}} />
      </div>
      <div style={{marginTop: 24, fontFamily: F.sans, fontWeight: 700, fontSize: 38, color: C.white, textAlign: 'center'}}>toliko novčanice mora da ostane</div>
    </div>
  );
};

// koverta → banka
const Envelope: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [10, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 760, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 50}}>
      <svg width={330} height={230} viewBox="0 0 330 230">
        <rect x={6} y={6} width={318} height={218} rx={14} fill={C.paper} stroke={C.ink} strokeWidth={8} />
        <path d="M10 14 L165 130 L320 14" fill="none" stroke={C.ink} strokeWidth={8} />
      </svg>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 120, color: C.volt, opacity: a, transform: `translateX(${(1 - a) * -40}px)`}}>→</div>
      <svg width={260} height={260} viewBox="0 0 260 260" style={{opacity: a}}>
        <path d="M130 14 L246 74 L14 74 Z" fill={C.white} />
        {[40, 90, 140, 190].map((x) => <rect key={x} x={x} y={88} width={30} height={120} fill={C.white} />)}
        <rect x={14} y={218} width={232} height={28} fill={C.white} />
      </svg>
    </div>
  );
};

const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const v = interpolate(f, [8, 110], [0, 352542829], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center'}}>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 132, color: C.volt, letterSpacing: -3, textShadow: '0 10px 40px rgba(0,0,0,.8)', fontVariantNumeric: 'tabular-nums'}}>{num(v)}</div>
      <div style={{fontFamily: F.disp, fontWeight: 900, fontSize: 64, color: C.white, marginTop: 6}}>dinara za 2 dana</div>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,.75)', marginTop: 14}}>namenski račun Vlade Srbije</div>
    </div>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [30, 45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: a}}>
      <Img src={staticFile('logo.png')} style={{width: 170, height: 170, borderRadius: 85}} />
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 36, letterSpacing: 6, color: C.white, marginTop: 20}}>ŠPIJUNKA</div>
    </div>
  );
};

type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 6.0, el: <><BG src="media/dron-b.mp4" dur={6} dim={0.35} /><Head a="IZGOREO" b="NOVAC?" size={170} now /><Credit t="Snimak: društvene mreže" /></>},
  {s: 6.0, e: 11.4, el: <><BG src="media/p130240.mp4" dur={5.4} dim={0.2} /><Head k="NARODNA BANKA SRBIJE" a="ZAMENA" b="BESPLATNA" /></>},
  {s: 11.4, e: 17.6, el: <><BG src="media/p189039.mp4" dur={6.2} dim={0.7} /><Head k="DINARI" a="51%" size={210} /><Note51 /></>},
  {s: 17.6, e: 24.0, el: <><BG src="media/p64212.mp4" dur={6.4} dim={0.45} rate={0.7} /><Head k="I STRANI NOVAC" a="EVRI" b="TAKOĐE" /></>},
  {s: 24.0, e: 27.5, el: <><BG src="media/dron-d.mp4" from={2} dur={3.5} dim={0.75} /><Head k="KAKO" a="SPAKUJ" b="POSEBNO" /><Envelope /></>},
  {s: 27.5, e: 32.2, el: <><BG src="media/dron-c.mp4" dur={4.7} dim={0.55} /><Head k="ROK ZA ZAMENU" a="31. 8." b="2027." size={190} /><Credit t="Snimak: društvene mreže" /></>},
  {s: 32.2, e: 38.3, el: <><BG src="media/dron-d.mp4" from={4} dur={6.1} dim={0.5} /><Head k="DRŽAVA I CRVENI KRST" a="UPLATE" b="BEZ PROVIZIJE" size={130} /><Credit t="Snimak: društvene mreže" /></>},
  {s: 38.3, e: 44.7, el: <><BG src="media/dron-b.mp4" from={6} dur={6.4} dim={0.7} /><Head k="POMOĆ BARIČU" a="ZA 2 DANA" size={130} /><Counter /></>},
  {s: 44.7, e: DUR, el: <><BG src="media/dron-c.mp4" from={2} dur={4.8} dim={0.6} /><Head k="PODELI" a="POŠALJI" b="NEKOME IZ BARIČA" size={120} /><End /></>},
];

const X = 6; // preklop (kadrova) za prelaz

const Beat: React.FC<{b: Beat; i: number}> = ({b, i}) => {
  const f = useCurrentFrame();
  const d = Math.round((b.e - b.s) * FPS) + X;
  const a = i === 0 ? 1 : interpolate(f, [0, X], [0, 1], {extrapolateRight: 'clamp'});
  const punch = i === 0 ? 1 : interpolate(f, [0, X + 4], [1.06, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const out = interpolate(f, [d - X, d], [1, 1], {extrapolateLeft: 'clamp'});
  return <AbsoluteFill style={{opacity: a * out, transform: `scale(${punch})`}}>{b.el}</AbsoluteFill>;
};

export const Novac: React.FC = () => (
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
