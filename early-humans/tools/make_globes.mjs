// Orthographic globe SVGs from Natural Earth (public domain) via world-atlas.
// node tools/make_globes.mjs  -> assets/img/globe-africa.svg, globe-asia.svg
import { geoOrthographic, geoPath, geoGraticule } from 'd3-geo';
import { feature } from 'topojson-client';
import { readFileSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json')));
const land = feature(topo, topo.objects.land);
for (const [name, rot] of [['africa', [-18, -5]], ['asia', [-105, -15]]]) {
  const S = 400, p = geoOrthographic().scale(S / 2 - 4).translate([S / 2, S / 2]).rotate(rot).clipAngle(90);
  const path = geoPath(p);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">
<circle cx="${S/2}" cy="${S/2}" r="${S/2-4}" fill="#5ef0c8"/>
<path d="${path(land)}" fill="#0f9a2c"/>
</svg>`;
  writeFileSync(new URL(`../assets/img/globe-${name}.svg`, import.meta.url), svg);
  if (name === 'africa') console.log('Africa centre at', p([20, 5]).map(Math.round));
  if (name === 'asia') console.log('SE Asia at', p([108, 8]).map(Math.round));
}
