// Boje iz samog računa za struju: zelena, plava i crvena zona, papir računa, žuta struje.
export const C = {
  paper: '#F3EFE6',
  paper2: '#E6DFD1',
  ink: '#15171A',
  mute: '#6B665C',
  volt: '#F2C200',
  green: '#2F8A4F',
  blue: '#2C64B0',
  red: '#D0392B',
  white: '#FFFFFF',
};
export const F = {
  sans: 'Inter, "Inter Display", sans-serif',
  disp: '"Inter Display", Inter, sans-serif',
  mono: '"JetBrains Mono", monospace',
};
// srpski format broja: 4.100 / 21,8
export const num = (v: number, dec = 0) => {
  const s = v.toFixed(dec);
  const [i, d] = s.split('.');
  const ii = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return d ? `${ii},${d}` : ii;
};
