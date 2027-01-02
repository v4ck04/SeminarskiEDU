import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import words from './words.json';
export const FPS = 30;
export const DUR = 334.5;
const D = '"Inter Display", Inter, sans-serif', S = 'Inter, sans-serif', M = '"JetBrains Mono", monospace';
const BG = '#0B0E13', PAPER = '#EDE6D8', AMB = '#F2A33A', RED = '#E0452F', MUT = '#8E96A3', GRN = '#62B98A', LINE = '#27303C';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const eo = Easing.out(Easing.cubic);
// sva vremena u kadrovima su apsolutna (sekunde od početka videa)
const Start = createContext(0);
const useT = () => useContext(Start) + useCurrentFrame() / FPS;
const on = (t: number, at: number, d = 0.45) => interpolate(t, [at, at + d], [0, 1], {...cl, easing: eo});

const At: React.FC<{at: number; x?: number; y?: number; w?: number; dy?: number; dx?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, x = 0, y = 0, w, dy = 30, dx = 0, style, children}) => {
  const p = on(useT(), at);
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: p, transform: `translate(${(1 - p) * dx}px,${(1 - p) * dy}px)`, ...style}}>{children}</div>;
};
const H: React.FC<{s?: number; c?: string; children: React.ReactNode}> = ({s = 90, c = PAPER, children}) => <div style={{fontFamily: D, fontWeight: 800, fontSize: s, lineHeight: 1.06, letterSpacing: -s * 0.02, color: c, textShadow: '0 4px 30px rgba(0,0,0,.7)'}}>{children}</div>;
const P: React.FC<{s?: number; c?: string; w?: number; children: React.ReactNode}> = ({s = 36, c = '#C9CFD8', w = 500, children}) => <div style={{fontFamily: S, fontWeight: w, fontSize: s, lineHeight: 1.35, color: c}}>{children}</div>;
const Src: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', left: 110, top: 850, fontFamily: S, fontWeight: 500, fontSize: 26, color: MUT}}>Izvor: {t}</div>;

const Grid: React.FC = () => <AbsoluteFill style={{background: BG}}><AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%,#18202B,transparent 70%)'}} /></AbsoluteFill>;
const Vid: React.FC<{src: string; dim?: number; rate?: number; from?: number; stock?: boolean; loopless?: boolean}> = ({src, dim = 0.45, rate = 1, from = 0, stock}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: BG, overflow: 'hidden'}}><OffthreadVideo src={staticFile(`media/${src}.mp4`)} startFrom={from} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + f * 0.00025})`}} /><AbsoluteFill style={{background: BG, opacity: dim}} /><AbsoluteFill style={{background: 'linear-gradient(180deg,transparent 55%,rgba(11,14,19,.85))'}} /><Tag t={stock ? 'ilustracija' : 'Barič, decembar 2026.'} /></AbsoluteFill>;
};
const Tag: React.FC<{t: string}> = ({t}) => <div style={{position: 'absolute', right: 50, top: 44, fontFamily: S, fontWeight: 600, fontSize: 24, color: '#fff', background: 'rgba(0,0,0,.55)', padding: '8px 16px', borderRadius: 6}}>{t}</div>;
const Pic: React.FC<{src: string; dim?: number; z?: [number, number]; d: number}> = ({src, dim = 0.4, z = [1.02, 1.16], d}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: BG, overflow: 'hidden'}}><Img src={staticFile(`media/${src}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${interpolate(f, [0, d * FPS], z, cl)})`}} /><AbsoluteFill style={{background: BG, opacity: dim}} /><Tag t="Barič pre eksplozije" /></AbsoluteFill>;
};

// telefon koji zvoni u mraku
const Ring: React.FC<{at: number; end: number; name: string; sub: string; x: number; miss?: boolean; ok?: boolean}> = ({at, end, name, sub, x, miss, ok}) => {
  const t = useT(); const p = on(t, at); const live = t > at && t < end; const sh = live ? Math.sin(t * 55) * 5 * (Math.sin(t * 5) > -0.2 ? 1 : 0) : 0;
  const c = t >= end ? (miss ? RED : ok ? GRN : AMB) : AMB;
  return <div style={{position: 'absolute', left: x, top: 190, width: 400, height: 620, opacity: p, transform: `translate(${sh}px,${(1 - p) * 60}px) rotate(${sh * 0.25}deg)`, borderRadius: 54, background: '#141A22', border: `6px solid ${LINE}`, boxShadow: live ? '0 0 140px rgba(242,163,58,.35)' : 'none', textAlign: 'center', paddingTop: 110, boxSizing: 'border-box'}}>
    <P s={30} c={MUT}>{sub}</P><div style={{marginTop: 18}}><H s={58}>{name}</H></div>
    <div style={{margin: '90px auto 0', width: 130, height: 130, borderRadius: 65, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${live ? 1 + 0.07 * Math.sin(t * 9) : 1})`}}><svg width={66} height={66} viewBox="0 0 24 24" style={{transform: t >= end && miss ? 'rotate(135deg)' : undefined}}><path fill={BG} d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1z" /></svg></div>
    {t >= end && (miss || ok) && <div style={{marginTop: 30}}><P s={34} c={c} w={700}>{miss ? 'Nema odgovora' : 'Javio se'}</P></div>}
  </div>;
};
// beton koji pada (crtež)
const Rubble: React.FC<{at: number; o?: number}> = ({at, o = 1}) => {
  const t = useT();
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: o}}>{Array.from({length: 34}).map((_, i) => {
    const w = 120 + random(`w${i}`) * 230, h = 60 + random(`h${i}`) * 110, x = random(`x${i}`) * 1900 - 60, row = Math.floor(i / 9), y1 = 980 - row * 78 - random(`y${i}`) * 50;
    const p = interpolate(t, [at + random(`d${i}`) * 0.5, at + 0.55 + random(`d${i}`) * 0.5], [0, 1], {...cl, easing: Easing.in(Easing.quad)}); const y = -260 + (y1 + 260) * p;
    return <rect key={i} x={x} y={y} width={w} height={h} fill={['#2A313B', '#353D48', '#1F252E', '#414A56'][i % 4]} transform={`rotate(${(random(`r${i}`) - 0.5) * 70 * p} ${x + w / 2} ${y + h / 2})`} />;
  })}</svg>;
};
// seizmogram: crta sa udarima
const Seismo: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(); const n = Math.floor(interpolate(t, [at, end], [0, 1700], cl)); const hits = [110, 260, 380, 520, 600, 760, 890, 1010, 1180, 1330, 1500];
  let d = 'M110 560'; for (let x = 0; x < n; x += 4) { let a = (random(`s${x}`) - 0.5) * 9; hits.forEach((h, i) => { const k = x - h; if (k >= 0 && k < 90) a += Math.sin(k * 0.9) * (90 + random(`a${i}`) * 170) * Math.exp(-k / 24); }); d += ` L${110 + x} ${560 + a}`; }
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}><path d={d} fill="none" stroke={RED} strokeWidth={4} /></svg>;
};
const Night: React.FC = () => {
  const t = useT();
  return <><Grid />{t < 48 ? <>
    <At at={32.5} x={110} y={170}><div style={{fontFamily: M, fontWeight: 800, fontSize: 290, color: AMB, lineHeight: 1}}>03:14</div><P s={46}>Prva dojava: požar u fabrici „Prva iskra"</P></At>
    <At at={39.8} x={110} y={590}><H s={64}>Vladimir Lazarević</H><P s={38} c={MUT}>dežurni električar</P></At>
    {['zove portira', 'isključuje struju', 'izlazi da pomogne'].map((x, i) => <At key={x} at={[42.5, 43.6, 46][i]} x={930} y={590 + i * 62}><P s={42} c={PAPER} w={600}>{x}</P></At>)}
  </> : <>
    <At at={48.1} x={110} y={90}><div style={{fontFamily: M, fontWeight: 800, fontSize: 170, color: RED, lineHeight: 1}}>03:38</div></At>
    <At at={51} x={760} y={110}><H s={78}>više od 10 detonacija</H><P s={42}>za 15 minuta</P></At><Seismo at={48.6} end={56.5} />
    {['Beograd', 'Valjevo', 'Gornji Milanovac'].map((x, i) => <At key={x} at={55 + i * 0.7} x={110 + i * 420} y={770}><P s={44} c={AMB} w={700}>{x}</P></At>)}
  </>}</>;
};
const Collapse: React.FC = () => {
  const t = useT(); const fall = t > 61.5; const k = fall ? Math.max(0, 1 - (t - 61.5) / 0.9) : 0;
  return <AbsoluteFill style={{transform: `translate(${Math.sin(t * 70) * 24 * k}px,${Math.cos(t * 83) * 18 * k}px)`}}><Grid />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{!fall && <g><rect x={1180} y={420} width={420} height={480} fill="#2A313B" /><rect x={1160} y={396} width={460} height={34} fill="#414A56" /><rect x={1330} y={660} width={120} height={240} fill={AMB} opacity={0.85} /><path d="M1390 470l-34 66h28l-14 54 52-76h-30l18-44z" fill={AMB} /></g>}
      <rect x={0} y={900} width={1920} height={180} fill="#161C24" />
      {t < 61 && <g transform={`translate(${interpolate(t, [57.7, 60.9], [260, 1390], cl)} ${790 + Math.abs(Math.sin(t * 11)) * -14})`}><circle cx={0} cy={-8} r={24} fill={PAPER} /><path d="M-20 24h40l8 86h-20l-8-40-8 40h-20z" fill={PAPER} /></g>}</svg>
    {fall && <Rubble at={61.3} />}<At at={57.8} x={110} y={170}><H s={84}>Trči ka trafostanici</H></At></AbsoluteFill>;
};
const Road: React.FC = () => {
  const t = useT(); const p = interpolate(t, [76.3, 82], [0, 1], {...cl, easing: Easing.inOut(Easing.quad)}); const x = 210 + 1400 * p;
  return <><Vid src="zar" stock dim={0.62} /><svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}><line x1={210} y1={600} x2={1610} y2={600} stroke="#56606E" strokeWidth={8} strokeDasharray="26 22" /><line x1={210} y1={600} x2={x} y2={600} stroke={AMB} strokeWidth={10} /><circle cx={210} cy={600} r={18} fill={PAPER} /><circle cx={1610} cy={600} r={30 + 8 * Math.sin(t * 7)} fill={RED} /><circle cx={x} cy={600} r={22} fill={AMB} /></svg>
    <At at={76} x={150} y={650}><P s={40} c={PAPER} w={600}>kuća</P></At><At at={76} x={1500} y={650}><P s={40} c={PAPER} w={600}>„Prva iskra"</P></At><At at={76.2} x={110} y={170}><H s={110}>20 kilometara nazad</H></At><At at={80.2} x={110} y={310}><H s={70} c={AMB}>„kao na vrata pakla"</H><P s={32} c={MUT}>Nikola Vasić, za Kurir</P></At></>;
};

// uvod u pitanje
const Q: React.FC<{n: number; a: string; b: string; at: number}> = ({n, a, b, at}) => <><Grid />
  <At at={at} x={110} y={150} dy={0} dx={-120}><div style={{fontFamily: D, fontWeight: 900, fontSize: 720, lineHeight: 0.95, letterSpacing: -40, color: RED}}>{n}</div></At>
  <At at={at + 1.2} x={680} y={330} w={1140}><H s={118}>{a}</H><H s={118} c={AMB}>{b}</H></At>
  <div style={{position: 'absolute', left: 690, top: 760, display: 'flex', gap: 18}}>{[1, 2, 3, 4, 5].map((i) => <div key={i} style={{width: 130, height: 10, background: i <= n ? RED : LINE}} />)}</div></>;

const Chain: React.FC = () => {
  const t = useT(); const c = [[560, 560], [900, 390], [960, 690], [1260, 320], [1300, 560], [1340, 790], [1620, 430], [1660, 700]];
  return <><Grid /><svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{c.map(([x, y], i) => { const a = i === 0 ? 106.3 : 110.2 + i * 0.28; const p = on(t, a, 0.35); const q = c[i < 3 ? 0 : i < 6 ? (i === 3 ? 1 : i === 4 ? 2 : 2) : 4]; return <g key={i}>{i > 0 && <line x1={q[0]} y1={q[1]} x2={q[0] + (x - q[0]) * p} y2={q[1] + (y - q[1]) * p} stroke={AMB} strokeWidth={6} />}<rect x={x - 80} y={y - 55} width={160} height={110} fill={p > 0.5 ? RED : '#1C232D'} stroke={p > 0.5 ? AMB : '#3A4452'} strokeWidth={4} />{p > 0 && p < 1 && <circle cx={x} cy={y} r={160 * p} fill="none" stroke={AMB} strokeWidth={10 * (1 - p)} />}</g>; })}
    <rect x={480} y={505} width={160} height={110} fill={on(t, 106.3) > 0.5 ? RED : '#1C232D'} stroke={AMB} strokeWidth={4} /><text x={560} y={582} textAnchor="middle" fontFamily={D} fontWeight={900} fontSize={62} fill={PAPER}>T3</text></svg>
    <At at={107.2} x={110} y={670} w={640}><H s={54}>Objekat T3</H><P>ovde se suši eksploziv</P></At><At at={113} x={110} y={130}><H s={76}>Gde je počelo nije isto što i <span style={{color: AMB}}>zašto</span></H></At><At at={113} x={1580} y={850} dy={0}><P s={26} c={MUT}>šematski prikaz</P></At><Src t="direktor Stanoje Biočanin, za RTS" /></>;
};
const Three: React.FC = () => {
  const c = [['Grom', 120.2, 'M30 0L0 60h26l-14 50 50-70H36L54 0z'], ['Tehnološka greška', 121.1, 'M0 90h110M55 0l50 90H5zM55 32v28M55 70v6'], ['Sabotaža', 122.4, 'M55 0a55 55 0 1 0 .1 0M55 25v60M25 55h60']] as [string, number, string][];
  return <><Grid /><At at={117.7} x={110} y={130}><H s={84}>Tri mogućnosti</H></At>{c.map(([n, a, d], i) => <At key={n} at={a} x={110 + i * 590} y={330} w={520}><div style={{height: 380, background: '#151B24', borderTop: `8px solid ${AMB}`, padding: 44, boxSizing: 'border-box'}}><svg width={120} height={120} viewBox="-5 -5 120 120"><path d={d} fill={i === 0 ? AMB : 'none'} stroke={AMB} strokeWidth={i === 0 ? 0 : 8} /></svg><div style={{marginTop: 60}}><H s={58}>{n}</H></div></div></At>)}<At at={123.3} x={110} y={760}><H s={60} c={RED}>Zvaničnog odgovora nema</H></At><At at={125.5} x={1000} y={772}><P>Istragu vodi Tužilaštvo za organizovani kriminal</P></At></>;
};
const Warn: React.FC = () => {
  const t = useT(); const it: [string, string, string, number][] = [['kraj 2025.', 'Stotine tona preko dozvoljenog', 'prema BIRN-u', 136], ['januar 2026.', 'Hitno rešenje', 'prema Blicu', 156.5], ['mart 2026.', 'Detaljno rešenje', 'prema Blicu', 158], ['12. decembar', 'Eksplozije', '', 158.9]];
  const p = interpolate(t, [136, 143, 156.5, 159], [0.02, 0.2, 0.45, 1], cl);
  return <><Grid /><At at={134.2} x={110} y={120}><H s={76}>Upozorenja pre eksplozije</H></At><div style={{position: 'absolute', left: 110, top: 390, width: 1700 * p, height: 8, background: RED}} />
    {it.map(([d, a, b, at], i) => <At key={d} at={at} x={110 + i * 440} y={300} w={400}><P s={36} c={i === 3 ? RED : AMB} w={700}>{d}</P><div style={{width: 30, height: 30, borderRadius: 15, background: i === 3 ? RED : AMB, margin: '29px 0 26px'}} /><H s={44}>{a}</H><P s={30} c={MUT}>{b}</P></At>)}
    {t < 156 && <><At at={143.6} x={550} y={440} w={560}><P s={44} c={PAPER} w={700}>Napolju: kontejneri i džakovi</P></At><At at={147} x={550} y={580} w={1200}><H s={60} c={RED}>„Neposredna opasnost od eksplozije”</H></At><At at={150} x={550} y={690}><P s={40}>Upotreba nekoliko objekata zabranjena</P></At></>}</>;
};
const Two: React.FC<{title: string; ta: number; l: [string, string, string, number]; r: [string, string, string, number]; foot?: [string, number]; src: string}> = ({title, ta, l, r, foot, src}) => <><Grid /><At at={ta} x={110} y={110}><H s={72}>{title}</H></At>{[l, r].map(([who, role, txt, at], i) => <At key={who} at={at} x={110 + i * 870} y={260} w={830} dx={i ? 80 : -80} dy={0}><div style={{minHeight: 430, background: i ? '#151B24' : PAPER, padding: 54, boxSizing: 'border-box'}}><H s={60} c={i ? PAPER : '#14181F'}><span style={{textShadow: 'none'}}>{txt}</span></H><div style={{marginTop: 46}}><P s={38} c={i ? AMB : '#9A2A1A'} w={700}>{who}</P><P s={30} c={i ? MUT : '#5B5548'}>{role}</P></div></div></At>)}{foot && <At at={foot[1]} x={110} y={768}><H s={56} c={AMB}>{foot[0]}</H></At>}<Src t={src} /></>;
const Said: React.FC = () => <><Vid src="dron-b" dim={0.72} /><At at={171.7} x={110} y={200}><P s={46} c={PAPER}>Ko je znao?</P></At><At at={176.4} x={110} y={320}><H s={230} c={RED}>„Svi su znali”</H></At><At at={177} x={118} y={620}><P s={40} c={PAPER}>Stanoje Biočanin, direktor fabrike, za BIRN</P></At></>;
const Tons: React.FC = () => {
  const t = useT(); const n = Math.round(interpolate(t, [197.5, 201], [0, 50], cl));
  return <><Grid /><At at={196.4} x={110} y={120}><H s={150} c={RED}>oko 500 tona</H><P s={46} c={PAPER}>više nego što propisi dozvoljavaju, tvrdi sindikat</P></At><svg width={1700} height={360} style={{position: 'absolute', left: 110, top: 440}}>{Array.from({length: 50}).map((_, i) => <rect key={i} x={(i % 17) * 100} y={Math.floor(i / 17) * 118} width={84} height={100} fill={i < n ? RED : '#1A212B'} />)}</svg><At at={198} x={1180} y={805} dy={0}><P s={28} c={MUT}>jedan blok = 10 tona</P></At><Src t="Granski sindikat metalaca „Nezavisnost”, prema Kuriru" /></>;
};
const Days: React.FC = () => {
  const d: [string, string, string, string, number, string][] = [['PETAK', '11.', 'Stiže dozvola za izvoz', '480 tona', 208.4, GRN], ['SUBOTA', '12.', 'Eksplozije', 'pre zore', 213.3, RED], ['PONEDELJAK', '14.', 'Zakazan prvi transport', '16 tona', 216.4, MUT]];
  return <><Grid /><At at={206} x={110} y={110}><H s={76}>Dozvola je stigla prekasno</H></At>{d.map(([a, b, c, e, at, col]) => <At key={a} at={at} x={110 + ['PETAK', 'SUBOTA', 'PONEDELJAK'].indexOf(a) * 590} y={270} w={520}><div style={{background: PAPER, height: 520}}><div style={{background: col, padding: '18px 36px', fontFamily: S, fontWeight: 800, fontSize: 38, color: BG}}>{a}</div><div style={{padding: '10px 36px', fontFamily: D, fontWeight: 900, fontSize: 210, lineHeight: 1.05, color: '#14181F'}}>{b}</div><div style={{padding: '0 36px', fontFamily: S, fontWeight: 600, fontSize: 38, color: '#3B372E'}}>{c}</div><div style={{padding: '0 36px', fontFamily: S, fontWeight: 800, fontSize: 46, color: '#14181F'}}>{e}</div></div></At>)}<Src t="Kurir" /></>;
};
const Sab: React.FC = () => {
  const c: [string, string, string, number][] = [['AP', 'Anonimni izvori: obaveštajne službe sumnjaju na rusku vojnu službu', AMB, 254.2], ['Moskva', 'Odbacuje optužbe', PAPER, 263.2], ['Stručnjak', 'Procena nije dokaz. Greška i kvar se ne mogu isključiti', GRN, 267.9]];
  return <><Grid />{c.map(([a, b, col, at], i) => <At key={a} at={at} x={110} y={130 + i * 195} w={1700} dx={-60} dy={0}><div style={{display: 'flex', alignItems: 'center', gap: 50, borderBottom: `3px solid ${LINE}`, height: 175}}><div style={{width: 400}}><H s={80} c={col}>{a}</H></div><div style={{width: 1220}}><P s={44} c={PAPER} w={600}>{b}</P></div></div></At>)}<At at={276.3} x={110} y={745}><div style={{display: 'inline-block', background: RED, padding: '10px 30px'}}><H s={60}>Sumnja, ne odgovor</H></div></At><Src t="AP; Stiv Sojers za RTS, preko Kurira" /></>;
};
const Candles: React.FC = () => {
  const t = useT();
  return <><Grid /><svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{Array.from({length: 21}).map((_, i) => { const x = 160 + (i % 11) * 160 + (i > 10 ? 80 : 0), y = i > 10 ? 690 : 450; const o = on(t, 304 + i * 0.09, 0.5); const fl = 1 + 0.12 * Math.sin(t * 9 + i * 2); return <g key={i} opacity={o}><circle cx={x} cy={y - 30} r={70} fill={AMB} opacity={0.1 * fl} /><path d={`M${x} ${y - 62 * fl} C${x + 20} ${y - 28} ${x + 14} ${y} ${x} ${y} C${x - 14} ${y} ${x - 20} ${y - 28} ${x} ${y - 62 * fl}Z`} fill={AMB} /><rect x={x - 14} y={y + 8} width={28} height={110} fill={PAPER} /></g>; })}</svg><At at={305.2} x={110} y={110}><H s={120}>21 život manje</H></At></>;
};
const FIVE = ['Šta je izazvalo prvu eksploziju?', 'Šta je urađeno posle upozorenja?', 'Zašto je eksploziv još bio tu?', 'Šta je rečeno vatrogascima?', 'Da li je bila sabotaža?'];
const List: React.FC<{at: number; step: number; end?: boolean}> = ({at, step, end}) => <><Grid />{FIVE.map((q, i) => <At key={q} at={at + i * step} x={110} y={90 + i * 138} dx={-60} dy={0}><div style={{display: 'flex', alignItems: 'center', gap: 44}}><div style={{width: 90, fontFamily: D, fontWeight: 900, fontSize: 116, lineHeight: 1.1, color: RED}}>{i + 1}</div><H s={62}>{q}</H></div></At>)}{end && <At at={326.5} x={1330} y={300} w={480}><div style={{background: PAPER, padding: 44}}><H s={62} c="#14181F"><span style={{textShadow: 'none'}}>Napiši broj u komentaru</span></H></div></At>}</>;
const Follow: React.FC<{at: number; left?: boolean}> = ({at, left}) => {
  const t = useT(); const p = on(t, at) * (1 - on(t, at + 4.2)); const y = t > at + 1.7;
  return <div style={{position: 'absolute', ...(left ? {left: 110, top: 640} : {right: 70, top: 120}), opacity: p, transform: `translateX(${(1 - p) * (left ? -300 : 300)}px)`, display: 'flex', alignItems: 'center', gap: 24, background: '#151B24', padding: '20px 30px', borderRadius: 18, border: `2px solid ${LINE}`}}><Img src={staticFile('logo.png')} style={{width: 90, height: 90, borderRadius: 45}} /><H s={46}>ŠPIJUNKA</H><div style={{fontFamily: S, fontWeight: 700, fontSize: 36, padding: '16px 30px', borderRadius: 40, background: y ? '#3A4452' : RED, color: '#fff', transform: `scale(${interpolate(t, [at + 1.55, at + 1.7, at + 1.9], [1, 0.88, 1], cl)})`}}>{y ? 'Pratiš ✓' : 'Zaprati'}</div></div>;
};
const Hook: React.FC = () => { const t = useT(); return <><AbsoluteFill style={{background: '#050608'}} /><AbsoluteFill style={{background: 'radial-gradient(circle at 72% 55%,rgba(242,163,58,.3),transparent 45%)', opacity: on(t, 7.3) * (0.7 + 0.3 * Math.sin(t * 9))}} /><Rubble at={-3} o={0.35 + 0.65 * on(t, 7.3)} /><At at={-1} x={110} y={170} w={1100}><H s={132}>Zatrpan pod betonom</H></At><Ring at={7.3} end={99} name="Nikola" sub="službeni telefon" x={1240} /><At at={13.8} x={110} y={480} w={980}><H s={74} c={AMB}>Poziv mu je spasao život</H></At><Follow at={12.6} left /></>; };

const B: {s: number; e: number; el: React.ReactNode; cut?: boolean}[] = [
  {s: 0, e: 17.1, el: <Hook />},
  {s: 17.1, e: 21, el: <><Vid src="dron-c" dim={0.45} /><At at={17.4} x={110} y={210}><H s={300} c={RED}>21</H><H s={80}>nije imao tu sreću</H></At></>},
  {s: 21, e: 24.4, el: <><Vid src="dron-d" dim={0.4} /><At at={21.1} x={110} y={240}><H s={170}>Tri nedelje</H><H s={170} c={AMB}>posle Bariča</H></At></>},
  {s: 24.4, e: 28.8, el: <List at={24.5} step={0.55} />},
  {s: 28.8, e: 32.3, el: <><Pic src="baric-iz-vazduha" d={4} /><At at={29} x={110} y={280}><H s={130}>12. decembar</H><P s={48} c={PAPER}>Barič kod Obrenovca</P></At></>},
  {s: 32.3, e: 37, el: <Night />}, {s: 37, e: 39.6, el: <Vid src="kamion-noc" stock dim={0.25} />}, {s: 39.6, e: 57.6, el: <Night />},
  {s: 57.6, e: 64.2, el: <Collapse />},
  {s: 64.2, e: 75.8, el: <><Grid /><At at={64.3} x={110} y={200} w={480}><H s={92}>Nikola Vasić</H><P s={38} c={MUT}>upravo mu je predao smenu</P></At><Ring at={68.1} end={70.6} name="Vladimir" sub="privatni telefon" x={690} miss /><Ring at={71.5} end={73.2} name="Vladimir" sub="službeni telefon" x={1230} ok /></>},
  {s: 75.8, e: 83.2, el: <Road />},
  {s: 83.2, e: 91, el: <><Vid src="dron-b" dim={0.4} /><At at={88.2} x={110} y={330}><H s={130}>Izvukao ga je</H></At></>},
  {s: 91, e: 99.4, el: <><Pic src="baric-iz-vazduha" d={9} z={[1.2, 1.06]} dim={0.45} /><At at={91.2} x={110} y={280} w={1000}><H s={110}>Živ i kod kuće</H><P s={46} c={PAPER}>oporavlja se uz sina</P></At></>},
  {s: 99.4, e: 103.5, el: <Q n={1} a="Šta je izazvalo" b="prvu eksploziju?" at={99.5} />},
  {s: 103.5, e: 117.5, el: <Chain />}, {s: 117.5, e: 129.6, el: <Three />},
  {s: 129.6, e: 134, el: <Q n={2} a="Šta je urađeno" b="posle upozorenja?" at={129.7} />},
  {s: 134, e: 159.7, el: <Warn />},
  {s: 159.7, e: 171.5, el: <Two title="Da li je opasnost otklonjena?" ta={159.9} l={['Mile Jelić', 'državni sekretar Ministarstva odbrane, u Skupštini', 'Otklonjeno je skoro sve, osim jedne mere', 160.5]} r={['Mile Jelić, kasnije', 'u odgovoru za BIRN', 'Samo sam preneo informacije rukovodstva fabrike', 166.8]} src="BIRN (izjave prepričane)" />},
  {s: 171.5, e: 178.1, el: <Said />},
  {s: 178.1, e: 182.2, el: <Q n={3} a="Zašto je eksploziv" b="još bio tu?" at={178.2} />},
  {s: 182.2, e: 196.2, el: <Two title="Da li je bilo mesta?" ta={182.4} l={['Fabrika', 'direktor javno tražio magacine još 2018.', 'Nemamo gde da ga skladištimo', 183.2]} r={['Ministarstvo odbrane', 'posle eksplozije', 'Obezbedili smo dovoljno prostora', 191]} src="Kurir (izjave prepričane)" />},
  {s: 196.2, e: 203.2, el: <Tons />}, {s: 203.2, e: 206, el: <Vid src="dron-pozar" stock dim={0.5} />}, {s: 206, e: 219.4, el: <Days />},
  {s: 219.4, e: 223.3, el: <Q n={4} a="Šta je rečeno" b="vatrogascima?" at={219.6} />},
  {s: 223.3, e: 240.3, el: <Two title="Dva sećanja na isti trenutak" ta={223.5} l={['Dragan Miković', 'načelnik vatrogasne uprave, prema svojim informacijama', 'Rečeno im je da je bezbedno i da mogu da gase', 226.5]} r={['Vladimir Lazarević', 'stajao pored vatrogasaca', 'Još su čekali odobrenje', 232.2]} foot={['Ko je šta rekao, mora da utvrdi istraga', 238]} src="Blic preko Kurira; Mondo (izjave prepričane)" />},
  {s: 240.3, e: 250.5, el: <><Vid src="sveca-gasi" stock dim={0.3} /><At at={241.4} x={110} y={320}><H s={120}>Vladimir Garić</H><P s={46} c={PAPER}>vatrogasac, poginuo u Bariču</P></At></>},
  {s: 250.5, e: 254, el: <Q n={5} a="Da li je bila" b="sabotaža?" at={250.6} />},
  {s: 254, e: 281.3, el: <Sab />},
  {s: 281.3, e: 284.8, el: <Vid src="dron-d" dim={0.25} from={100} />},
  {s: 284.8, e: 295.2, el: <><Grid /><At at={285} x={110} y={110}><P s={40} c={MUT}>Milojko Brzaković, bivši direktor Zastava oružja</P></At><At at={289} x={110} y={240}><P s={56}>Količina eksploziva</P><H s={130}>nije uzrok</H></At><At at={292.3} x={110} y={500}><P s={56}>ali objašnjava</P><H s={130} c={RED}>ovolike posledice</H></At><Src t="N1 (izjava prepričana)" /></>},
  {s: 295.2, e: 303.8, el: <><Pic src="prva-iskra-2015" d={9} dim={0.35} /><At at={299} x={110} y={270} w={1300}><H s={104}>Zašto pored kuća?</H></At></>},
  {s: 303.8, e: 307.9, el: <Candles />},
  {s: 307.9, e: 314.5, el: <><Vid src="dron-c" dim={0.5} /><At at={308.1} x={110} y={200}><H s={200} c={AMB}>1.700+</H><H s={70}>povređenih</H></At><At at={311} x={110} y={560}><H s={62}>Gotovo nijedna kuća nije ostala čitava</H></At></>},
  {s: 314.5, e: 324, el: <><Vid src="dron-b" dim={0.55} rate={0.75} /><At at={314.8} x={110} y={220} w={1600}><H s={104}>On nije ostavio kolegu.</H></At><At at={319.2} x={110} y={440} w={1600}><H s={104} c={AMB}>Ne ostavimo pitanja bez odgovora.</H></At></>},
  {s: 324, e: DUR, el: <><List at={324} step={0.2} end /><Follow at={328.1} /></>},
];
// titl: cele misli do ~46 znakova
type W = {w: string; st: number; en: number; li: string};
const C: W[][] = []; (words as W[]).forEach((w) => { const c = C[C.length - 1]; if (!c || c[c.length - 1].li !== w.li || c.map((x) => x.w).join(' ').length + w.w.length > 46) C.push([w]); else c.push(w); });
const Subs: React.FC = () => {
  const t = useCurrentFrame() / FPS; let i = -1; C.forEach((c, k) => { if (t >= c[0].st - 0.05) i = k; }); if (i < 0) return null; const c = C[i]; if (t > c[c.length - 1].en + 0.7) return null;
  return <div style={{position: 'absolute', left: 0, width: 1920, top: 930, textAlign: 'center'}}><span style={{fontFamily: S, fontWeight: 700, fontSize: 48, color: '#fff', background: 'rgba(5,6,8,.78)', padding: '10px 26px', borderRadius: 8}}>{c.map((x) => x.w).join(' ')}</span></div>;
};
const X = 8;
const Fade: React.FC<{first: boolean; children: React.ReactNode}> = ({first, children}) => <AbsoluteFill style={{opacity: first ? 1 : interpolate(useCurrentFrame(), [0, X], [0, 1], cl)}}>{children}</AbsoluteFill>;
export const Tri: React.FC = () => <AbsoluteFill style={{background: BG}}>
  {B.map((x, i) => { const a = Math.round(x.s * FPS); return <Sequence key={i} from={a} durationInFrames={Math.round(x.e * FPS) - a + (i === B.length - 1 ? 0 : X)}><Start.Provider value={x.s}><Fade first={i === 0}>{x.el}</Fade></Start.Provider></Sequence>; })}
  <Subs /><Img src={staticFile('logo.png')} style={{position: 'absolute', left: 40, top: 30, width: 58, height: 58, borderRadius: 29}} /><Audio src={staticFile('mix.wav')} /></AbsoluteFill>;
