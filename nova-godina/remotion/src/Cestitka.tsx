import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, getInputProps, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';

// Novogodišnja čestitka 1080×1920 za slanje i deljenje.
export const FPS = 30;
export const DUR = 33.4;
const GOLD = '#F3D38A';
const SER = 'PlayfairC';
const SCR = 'VibesC';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const EXT = 'U+0100-02FF,U+1E00-1EFF';
if (typeof document !== 'undefined') {
  const h = delayRender('fontovi');
  const list: [string, string, string][] = [[SER, 'playfair-display', '600'], [SCR, 'great-vibes', '400']];
  Promise.all(list.flatMap(([fam, file, weight]) => [
    new FontFace(fam, `url(${staticFile(`fonts/${file}-latin.woff2`)})`, {weight, unicodeRange: 'U+0000-00FF,U+2000-206F'}),
    new FontFace(fam, `url(${staticFile(`fonts/${file}-latin-ext.woff2`)})`, {weight, unicodeRange: EXT}),
  ]).map((f) => f.load().then((l) => (document.fonts as unknown as {add: (x: FontFace) => void}).add(l)))).then(() => continueRender(h));
}

const goldText: React.CSSProperties = {background: 'linear-gradient(180deg,#FFF3CF 0%,#F3D38A 45%,#C9963C 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 6px 22px rgba(0,0,0,.65))'};

const Dust: React.FC<{n?: number; o?: number}> = ({n = 46, o = 1}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o}}>
      {Array.from({length: n}).map((_, i) => {
        const sp = 0.5 + random(`s${i}`) * 1.3;
        const y = 1960 - ((random(`y${i}`) * 2000 + f * sp) % 2000);
        const x = random(`x${i}`) * 1080 + Math.sin(f / 40 + i) * 22;
        const a = 0.25 + 0.6 * Math.abs(Math.sin(f / (18 + random(`t${i}`) * 26) + i));
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`r${i}`) * 4.5} fill={GOLD} opacity={a} />;
      })}
    </svg>
  );
};

const Snow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 70}).map((_, i) => {
        const d = random(`d${i}`);
        const y = ((random(`a${i}`) * 2000 + f * (1.4 + d * 3.4)) % 2000) - 40;
        return <circle key={i} cx={random(`b${i}`) * 1080 + Math.sin(f / 36 + i) * 26} cy={y} r={1.5 + d * 5} fill="#fff" opacity={0.25 + d * 0.5} />;
      })}
    </svg>
  );
};

const Frame: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect x={38} y={38} width={1004} height={1844} rx={26} fill="none" stroke={GOLD} strokeWidth={3} opacity={0.75} />
    <rect x={52} y={52} width={976} height={1816} rx={18} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.5} />
  </svg>
);

const Vid: React.FC<{src: string; dur: number; dim?: number; blur?: number}> = ({src, dur, dim = 0.1, blur = 0}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#0a0808'}}>
      <OffthreadVideo src={staticFile(`media/${src}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(f, [0, dur * FPS], [1.04, 1.13])})`, filter: `brightness(${1 - dim}) saturate(1.05) sepia(.12) blur(${blur}px)`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(8,4,2,.72) 100%)'}} />
    </AbsoluteFill>
  );
};

// redovi želje; svaki se pojavljuje kad ga glas izgovori (d = sekunda u kadru)
type Line = {t: string; d: number; gold?: boolean; size?: number};
const Wish: React.FC<{lines: Line[]; top: number}> = ({lines, top}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top, left: 80, width: 920, textAlign: 'center'}}>
      {lines.map((l, i) => {
        const p = interpolate(f, [l.d * FPS, l.d * FPS + 16], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        return (
          <div key={i} style={{fontFamily: SER, fontWeight: 600, fontSize: l.size ?? 104, lineHeight: 1.16, opacity: p, transform: `translateY(${(1 - p) * 34}px)`, ...(l.gold ? goldText : {color: '#FFF8EA', textShadow: '0 4px 26px rgba(0,0,0,.85), 0 2px 6px rgba(0,0,0,.6)'})}}>{l.t}</div>
        );
      })}
    </div>
  );
};

const Shade: React.FC<{at: 'top' | 'bottom' | 'mid'}> = ({at}) => (
  <AbsoluteFill style={{background: at === 'top' ? 'linear-gradient(180deg,rgba(10,5,3,.78),rgba(10,5,3,.45) 32%,transparent 52%)' : at === 'bottom' ? 'linear-gradient(0deg,rgba(10,5,3,.85),rgba(10,5,3,.5) 32%,transparent 54%)' : 'rgba(10,5,3,.3)'}} />
);

const BG = 'radial-gradient(ellipse at 50% 42%, #5a1520 0%, #2d0a12 55%, #140408 100%)';

// koverta: pečat puca (1,5 s), poklopac se diže, čestitka izlazi
const Envelope: React.FC = () => {
  const f = useCurrentFrame();
  const inn = spring({frame: f + 8, fps: FPS, config: {damping: 14, stiffness: 90}});
  const open = interpolate(f, [46, 66], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const up = interpolate(f, [62, 92], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const seal = interpolate(f, [40, 50], [1, 0], clamp);
  const pulse = 1 + 0.05 * Math.sin(f / 5);
  const flapY = 330 * (1 - 2 * open);
  const flap = <path d={`M0 0 L430 ${flapY} L860 0 Z`} fill={open > 0.5 ? '#d9b877' : '#f0dcb4'} stroke="#c49a4e" strokeWidth={3} strokeLinejoin="round" />;
  return (
    <AbsoluteFill style={{background: BG}}>
      <Dust />
      <div style={{position: 'absolute', top: 330, width: 1080, textAlign: 'center', fontFamily: SER, fontWeight: 600, fontSize: 84, lineHeight: 1.2, opacity: interpolate(f, [0, 1, 62, 74], [1, 1, 1, 0], clamp), ...goldText}}>Stigla ti je<br />čestitka</div>
      <svg width={860} height={1200} viewBox="0 -600 860 1200" style={{position: 'absolute', left: 110, top: 280, overflow: 'visible', transform: `translateY(${(1 - inn) * 120}px) scale(${0.9 + 0.1 * inn})`}}>
        <rect x={0} y={0} width={860} height={580} rx={16} fill="#caa35c" />
        {open > 0.5 && flap}
        <g transform={`translate(0 ${-430 * up})`}>
          <rect x={50} y={30} width={760} height={520} rx={12} fill="#FFF9EC" />
          <rect x={72} y={52} width={716} height={476} rx={8} fill="none" stroke="#c9a255" strokeWidth={3} />
          <text x={430} y={190} textAnchor="middle" fontFamily={SER} fontWeight={600} fontSize={66} fill="#5a1520">Ova čestitka je</text>
          <text x={430} y={330} textAnchor="middle" fontFamily={SCR} fontSize={150} fill="#a8752a">za tebe</text>
        </g>
        <path d="M0 14 L430 340 L860 14 V564 Q860 580 844 580 H16 Q0 580 0 564 Z" fill="#ecd6aa" stroke="#c49a4e" strokeWidth={3} strokeLinejoin="round" />
        <path d="M6 574 L360 288 M854 574 L500 288" stroke="#c49a4e" strokeWidth={3} />
        {open <= 0.5 && flap}
        <g transform={`translate(430 320) scale(${pulse * (0.6 + 0.4 * seal)})`} opacity={seal}>
          <circle r={74} fill="#9c1d2c" /><circle r={58} fill="none" stroke="#d6606b" strokeWidth={3} />
          <path d="M0 34 C-46 2 -36 -34 -14 -32 C-4 -31 0 -22 0 -18 C0 -22 4 -31 14 -32 C36 -34 46 2 0 34 Z" fill="#f6cdb0" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const a = interpolate(f, [2, 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const y = spring({frame: f - 26, fps: FPS, config: {damping: 13, stiffness: 80}});
  const send = interpolate(f, [124, 142], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const beat = 1 + 0.03 * Math.sin(f / 6);
  return (
    <AbsoluteFill>
      <Vid src="prskalica" dur={9.5} dim={0.62} blur={10} />
      <Dust n={90} />
      <div style={{position: 'absolute', top: 430, width: 1080, textAlign: 'center', fontFamily: SCR, fontSize: 182, lineHeight: 1.1, padding: '20px 0', opacity: a, transform: `scale(${0.92 + 0.08 * a})`, ...goldText}}>Srećna Nova</div>
      <div style={{position: 'absolute', top: 690, width: 1080, textAlign: 'center', fontFamily: SER, fontWeight: 600, fontSize: 350, lineHeight: 1.1, letterSpacing: -4, fontVariantNumeric: 'lining-nums', fontFeatureSettings: '"lnum"', opacity: Math.min(1, y), transform: `scale(${0.8 + 0.2 * y})`, ...goldText}}>2027</div>
      <div style={{position: 'absolute', top: 1235, left: 130, width: 820, opacity: send, transform: `translateY(${(1 - send) * 40}px) scale(${beat})`, background: GOLD, borderRadius: 60, padding: '34px 20px', textAlign: 'center', fontFamily: SER, fontWeight: 600, fontSize: 56, lineHeight: 1.2, color: '#3a0d14', boxShadow: '0 16px 60px rgba(243,211,138,.35)'}}>Pošalji ovo nekome<br />koga voliš ♥</div>
      <div style={{position: 'absolute', bottom: 110, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: send * 0.85}}>
        <Img src={staticFile('logo.png')} style={{width: 50, height: 50, borderRadius: 25}} />
        <span style={{fontFamily: SER, fontWeight: 600, fontSize: 32, letterSpacing: 5, color: '#FFF3CF'}}>ŠPIJUNKA</span>
      </div>
    </AbsoluteFill>
  );
};

type Beat = {s: number; e: number; el: React.ReactNode};
const B: Beat[] = [
  {s: 0, e: 4.75, el: <Envelope />},
  {s: 4.75, e: 8.05, el: <><Vid src="kuca" dur={3.5} /><Shade at="bottom" /><Snow /><Wish top={1250} lines={[{t: 'Neko je pomislio', d: 0.15}, {t: 'na tebe', d: 1.0, gold: true, size: 140}]} /></>},
  {s: 8.05, e: 11.15, el: <><Vid src="sveca" dur={3.3} /><Shade at="top" /><Dust /><Wish top={230} lines={[{t: 'Neka te prati', d: 0.8}, {t: 'zdravlje', d: 1.75, gold: true, size: 170}]} /></>},
  {s: 11.15, e: 12.95, el: <><Vid src="kuca" dur={2} /><Shade at="bottom" /><Snow /><Wish top={1290} lines={[{t: 'Mir u kući', d: 0.05, gold: true, size: 150}]} /></>},
  {s: 12.95, e: 14.1, el: <><Vid src="sto" dur={1.4} /><Shade at="top" /><Dust /><Wish top={260} lines={[{t: 'Pun sto', d: 0.05, gold: true, size: 170}]} /></>},
  {s: 14.1, e: 15.85, el: <><Vid src="macka" dur={2} dim={-0.15} /><Shade at="top" /><Dust /><Wish top={250} lines={[{t: 'i još punije', d: 0.05}, {t: 'srce', d: 0.75, gold: true, size: 200}]} /></>},
  {s: 15.85, e: 18.6, el: <><Vid src="ruke" dur={3} /><Shade at="bottom" /><Snow /><Wish top={1270} lines={[{t: 'Ljudi koji ostaju', d: 0.1, gold: true, size: 112}, {t: 'i kad je teško', d: 1.15}]} /></>},
  {s: 18.6, e: 21.5, el: <><Vid src="sneg" dur={3.2} dim={0.05} /><Shade at="bottom" /><Wish top={1230} lines={[{t: 'Sve loše neka ostane', d: 0.4, size: 90}, {t: 'u staroj godini', d: 1.6, size: 90}]} /></>},
  {s: 21.5, e: 24.55, el: <><Vid src="prskalica" dur={3.4} /><Shade at="bottom" /><Dust /><Wish top={1270} lines={[{t: 'A ono najlepše', d: 0.1}, {t: 'tek neka dođe', d: 1.15, gold: true, size: 124}]} /></>},
  {s: 24.55, e: DUR, el: <Finale />},
];

const X = 10;
const Fade: React.FC<{len: number; last: boolean; first: boolean; children: React.ReactNode}> = ({len, last, first, children}) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, X], [0, 1], clamp);
  return <AbsoluteFill style={{opacity: last ? o * interpolate(f, [len - 8, len - 1], [1, 0.85], clamp) : o}}>{children}</AbsoluteFill>;
};

export const Cestitka: React.FC = () => {
  const {muzika} = getInputProps() as {muzika?: boolean};
  return (
    <AbsoluteFill style={{background: '#140408'}}>
      {B.map((b, i) => {
        const from = Math.round(b.s * FPS), last = i === B.length - 1;
        const len = Math.round(b.e * FPS) - from + (last ? 0 : X);
        return <Sequence key={i} from={from} durationInFrames={len}><Fade len={len} first={i === 0} last={last}>{b.el}</Fade></Sequence>;
      })}
      <Frame />
      <Audio src={staticFile(muzika ? 'mix-muzika.wav' : 'mix.wav')} />
    </AbsoluteFill>
  );
};
