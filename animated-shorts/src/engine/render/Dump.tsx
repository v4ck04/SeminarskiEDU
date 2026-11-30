// ENGINE render/Dump: the Blender bridge. Inside the ThreeCanvas, after each frame is drawn, it walks the three.js scene and
// POSTs to the exporter (tools/blender_export.mjs): new geometries / textures / materials once (content-hashed), then per frame
// the camera, the lights, the background and every visible mesh as [geometryKey, materialKey, flags, 16 world-matrix numbers].
import React, {useEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {delayRender, continueRender} from 'remotion';
import * as THREE from 'three';

const fnv = (bytes: Uint8Array, h = 2166136261) => { for (let i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 16777619) >>> 0; } return h; };
const fnvStr = (s: string, h = 2166136261) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const b64 = (a: ArrayBufferView) => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const r5 = (x: number) => Math.round(x * 1e5) / 1e5;

const GK = new WeakMap<THREE.BufferGeometry, string>(), TK = new WeakMap<object, string>(), MK = new WeakMap<THREE.Material, string>();
const sentG = new Set<string>(), sentT = new Set<string>(), sentM = new Set<string>();
let pending: any = {geoms: [], textures: [], materials: []};

function geomKey(g: THREE.BufferGeometry) {
  let k = GK.get(g); if (k) return k;
  const pos = g.attributes.position as THREE.BufferAttribute; if (!pos) return '';
  let h = fnv(new Uint8Array((pos.array as Float32Array).buffer, (pos.array as Float32Array).byteOffset, (pos.array as Float32Array).byteLength));
  if (g.attributes.uv) h = fnv(new Uint8Array((g.attributes.uv.array as Float32Array).buffer, (g.attributes.uv.array as Float32Array).byteOffset, (g.attributes.uv.array as Float32Array).byteLength), h);
  if (g.index) h = fnv(new Uint8Array(g.index.array.buffer, g.index.array.byteOffset, g.index.array.byteLength), h);
  k = 'g' + h.toString(36) + '_' + pos.count; GK.set(g, k);
  if (!sentG.has(k)) { sentG.add(k);
    const f32 = (a?: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => a ? b64(Float32Array.from({length: a.count * a.itemSize}, (_, i) => a.array[i] as number)) : null;
    pending.geoms.push({k, pos: f32(pos), nor: f32(g.attributes.normal as THREE.BufferAttribute), uv: f32(g.attributes.uv as THREE.BufferAttribute),
      col: g.attributes.color ? f32(g.attributes.color as THREE.BufferAttribute) : null, idx: g.index ? b64(Uint32Array.from(g.index.array as ArrayLike<number>)) : null,
      groups: g.groups.map((q) => [q.start, q.count, q.materialIndex ?? 0])}); }
  return k;
}
function texKey(t: THREE.Texture | null | undefined) {
  if (!t || !t.image) return null; const img: any = t.image;
  let k = TK.get(img); if (k) return k;
  let url = '';
  try {
    if (img instanceof HTMLCanvasElement) url = img.toDataURL('image/png');
    else if (img.width && img.height && (img instanceof HTMLImageElement || img instanceof ImageBitmap)) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d')!.drawImage(img, 0, 0); url = c.toDataURL('image/png'); }
    else if (img.data && img.width) { // DataTexture (rgba or luminance)
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d')!, id = g.createImageData(img.width, img.height), n = img.width * img.height, ch = img.data.length / n;
      for (let i = 0; i < n; i++) { const v = img.data[i * ch]; id.data[i * 4] = v; id.data[i * 4 + 1] = ch > 1 ? img.data[i * ch + 1] : v; id.data[i * 4 + 2] = ch > 2 ? img.data[i * ch + 2] : v; id.data[i * 4 + 3] = ch > 3 ? img.data[i * ch + 3] : 255; }
      g.putImageData(id, 0, 0); url = c.toDataURL('image/png'); }
  } catch { return null; }
  if (!url) return null;
  k = 't' + fnvStr(url).toString(36) + '_' + url.length.toString(36); TK.set(img, k);
  if (!sentT.has(k)) { sentT.add(k); pending.textures.push({k, png: url.slice(url.indexOf(',') + 1)}); }
  return k;
}
const hex = (c?: THREE.Color) => (c ? '#' + c.getHexString() : null);
function matKey(m: THREE.Material) {
  const a: any = m, map = a.map as THREE.Texture | undefined;
  const rec = {type: m.type, color: hex(a.color), emissive: hex(a.emissive), emI: a.emissiveIntensity ?? 0, map: texKey(map),
    rep: map ? [r5(map.repeat.x), r5(map.repeat.y)] : null, off: map ? [r5(map.offset.x), r5(map.offset.y)] : null, rot: map ? r5(map.rotation) : 0,
    wrap: map ? map.wrapS === THREE.RepeatWrapping : false, nearest: map ? map.magFilter === THREE.NearestFilter : false,
    opacity: r5(a.opacity ?? 1), transparent: !!a.transparent, alphaTest: a.alphaTest ?? 0, side: a.side ?? 0, depthWrite: a.depthWrite !== false,
    toneMapped: a.toneMapped !== false, wire: !!a.wireframe, vcol: !!a.vertexColors, fog: a.fog !== false, visible: m.visible};
  const s = JSON.stringify(rec), cachedKey = MK.get(m);
  const k = 'm' + fnvStr(s).toString(36);
  if (cachedKey !== k) MK.set(m, k);
  if (!sentM.has(k)) { sentM.add(k); pending.materials.push({k, ...rec}); }
  return k;
}
const _m = new THREE.Matrix4(), _i = new THREE.Matrix4();
const mat16 = (m: THREE.Matrix4) => m.elements.map(r5);

export const Dump: React.FC<{f: number; url: string}> = ({f, url}) => {
  const {scene, camera} = useThree();
  useEffect(() => {
    const h = delayRender('dump ' + f);
    const run = async () => {
      scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
      const meshes: any[] = [], lights: any[] = [];
      scene.traverseVisible((o: any) => {
        if (o.isLight) { const L: any = {type: o.type, color: hex(o.color), i: o.intensity, pos: o.getWorldPosition(new THREE.Vector3()).toArray().map(r5)};
          if (o.isDirectionalLight) L.target = o.target.getWorldPosition(new THREE.Vector3()).toArray().map(r5); if (o.isHemisphereLight) L.ground = hex(o.groundColor);
          if (o.isPointLight || o.isSpotLight) { L.dist = o.distance; L.decay = o.decay; } lights.push(L); return; }
        if (!o.isMesh || !o.geometry) return;
        const mats: THREE.Material[] = Array.isArray(o.material) ? o.material : [o.material]; if (!mats[0] || mats.every((q) => !q.visible)) return;
        const gk = geomKey(o.geometry); if (!gk) return;
        const mk = mats.map(matKey).join(','), fl = (o.castShadow ? 1 : 0) | (o.receiveShadow ? 2 : 0) | (o.frustumCulled === false ? 4 : 0);
        if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _i); _m.multiplyMatrices(o.matrixWorld, _i); meshes.push([gk, mk, fl, ...mat16(_m)]); } }
        else meshes.push([gk, mk, fl, ...mat16(o.matrixWorld)]);
      });
      const cam: any = camera as THREE.PerspectiveCamera, bg = scene.background instanceof THREE.Color ? hex(scene.background) : null;
      const body = JSON.stringify({f, ...pending, frame: {f, cam: {m: mat16(cam.matrixWorld), fov: cam.fov, aspect: cam.aspect, near: cam.near, far: cam.far}, bg, lights, meshes}});
      pending = {geoms: [], textures: [], materials: []};
      await fetch(url, {method: 'POST', mode: 'no-cors', headers: {'Content-Type': 'text/plain'}, body});
      continueRender(h);
    };
    requestAnimationFrame(() => requestAnimationFrame(() => { run().catch((e) => { console.error('dump failed', e); continueRender(h); }); }));
  }, [f]);
  return null;
};
