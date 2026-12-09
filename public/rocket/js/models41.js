// Season 2 · the Moon: lunar ground, starry sky, Earth, and the Moon bases built by the community
import * as THREE from 'three';
import * as MD from './models24.js';

const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const L = (a, b, t) => a + (b - a) * t;
  return L(L(hsh(xi, yi), hsh(xi + 1, yi), u), L(hsh(xi, yi + 1), hsh(xi + 1, yi + 1), u), v); };
const fbm = (x, y, o = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= .5; } return s; };

function regTex(size = 1024) { const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); const id = g.createImageData(size, size); const r = rng(7);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const n = fbm(x / 48, y / 48, 5) * .75 + hsh(x, y) * .25; const v = 92 + n * 115; const o = (y * size + x) * 4; id.data[o] = v; id.data[o + 1] = v * .99; id.data[o + 2] = v * .97; id.data[o + 3] = 255; }
  g.putImageData(id, 0, 0);
  for (let i = 0; i < 260; i++) { const x = r() * size, y = r() * size, rr = 3 + Math.pow(r(), 3) * 40; const gr = g.createRadialGradient(x - rr * .2, y - rr * .2, rr * .1, x, y, rr); gr.addColorStop(0, 'rgba(40,40,40,.35)'); gr.addColorStop(.75, 'rgba(70,70,70,.15)'); gr.addColorStop(.9, 'rgba(235,235,235,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

export function addMoonWorld(S, o = {}) {
  const CX = 50, FLAT = o.flat || 230, SZ = 9000, N = o.seg || 200;
  const cr = []; const r = rng(91); for (let i = 0; i < 160; i++) { const rr = 15 + Math.pow(r(), 3) * 260; const a = r() * 6.283, d = FLAT + 60 + r() * 3800; cr.push([CX + Math.cos(a) * d, Math.sin(a) * d, rr, rr * .18]); }
  const H = (x, z) => { const d = Math.hypot(x - CX, z); const k = Math.min(1, Math.max(0, (d - FLAT) / 400)); let h = (fbm(x * .004, z * .004, 4) - .5) * 70 * k + (fbm(x * .03, z * .03, 3) - .5) * 4 * k;
    for (const [cx, cz, rr, dd] of cr) { const q = Math.hypot(x - cx, z - cz) / rr; if (q < 1) h -= dd * (1 - q * q); else if (q < 1.6) h += dd * .45 * Math.exp(-Math.pow((q - 1) / .2, 2)); } return h; };
  const geo = new THREE.PlaneGeometry(SZ, SZ, N, N); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position; const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + CX, z = pos.getZ(i); const h = H(x, z); pos.setY(i, h); const v = .5 + (fbm(x * .01 + 40, z * .01, 3) - .5) * .25; cols.set([v, v * .99, v * .97], i * 3); }
  geo.translate(CX, 0, 0); geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const tx = regTex(o.tex || 1024); tx.repeat.set(160, 160);
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, vertexColors: true, roughness: 1, metalness: 0 })); ground.receiveShadow = true; S.add(ground);
  // boulders
  const rk = []; for (let i = 0; i < (o.rocks || 300); i++) { const sz = .4 + Math.pow(r(), 4) * 9; const a = r() * 6.283, d = 140 + Math.pow(r(), .7) * 900; const x = CX + Math.cos(a) * d, z = Math.sin(a) * d;
    const g = new THREE.IcosahedronGeometry(sz, 1); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const f = .7 + .5 * hsh(j, i); p.setXYZ(j, p.getX(j) * f, p.getY(j) * f * .6, p.getZ(j) * f); }
    g.computeVertexNormals(); g.rotateY(r() * 6); g.translate(x, H(x, z) + sz * .2, z); rk.push(g); }
  const rm = new THREE.Mesh(MD.merge(rk), new THREE.MeshStandardMaterial({ color: 0x77746e, roughness: 1, flatShading: true })); rm.castShadow = true; rm.receiveShadow = true; S.add(rm);
  // stars
  const sp = []; for (let i = 0; i < 4500; i++) { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); if (u < -.05) continue; sp.push(Math.cos(a) * s * 20000, u * 20000, Math.sin(a) * s * 20000); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, depthWrite: false })));
  // Earth
  const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512; const eg = ec.getContext('2d'); const id = eg.createImageData(1024, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) { const n = fbm(x / 90, y / 70, 5); const lat = Math.abs(y - 256) / 256; const o2 = (y * 1024 + x) * 4; let c;
    if (lat > .86) c = [235, 240, 245]; else if (n > .56) c = n > .66 ? [150, 130, 90] : [70, 120, 60]; else c = [20, 60, 140];
    const cl = fbm(x / 40 + 50, y / 30, 4); if (cl > .58) { const k = Math.min(1, (cl - .58) * 5); c = c.map(v => v + (245 - v) * k); }
    id.data[o2] = c[0]; id.data[o2 + 1] = c[1]; id.data[o2 + 2] = c[2]; id.data[o2 + 3] = 255; }
  eg.putImageData(id, 0, 0); const et = new THREE.CanvasTexture(ec); et.colorSpace = THREE.SRGBColorSpace;
  const EARTH = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshStandardMaterial({ map: et, emissive: 0xffffff, emissiveMap: et, emissiveIntensity: .35, roughness: .8, fog: false }));
  EARTH.position.set(-4200, 6200, -14000); EARTH.rotation.z = .4; S.add(EARTH);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(960, 48, 24), new THREE.MeshBasicMaterial({ color: 0x4a90ff, transparent: true, opacity: .18, side: THREE.BackSide, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })); atm.position.copy(EARTH.position); S.add(atm);
  return { H, EARTH };
}

// ---------- shared materials ----------
let MM = null;
function panelTex(base, line) { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 512); g.strokeStyle = line; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
function mats() { if (MM) return MM; MM = {
  white: new THREE.MeshStandardMaterial({ map: panelTex('#e9e9e4', '#b7b7b0'), metalness: .25, roughness: .5 }), grey: new THREE.MeshStandardMaterial({ color: 0x8d9299, metalness: .7, roughness: .35 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2b2e33, metalness: .5, roughness: .6 }), red: new THREE.MeshStandardMaterial({ color: 0xd81b22, metalness: .3, roughness: .5 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x1b2633, emissive: 0xffd7a0, emissiveIntensity: .9, metalness: .2, roughness: .2 }), steel: new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: .6, roughness: .4 }),
  conc: new THREE.MeshStandardMaterial({ map: panelTex('#9a9893', '#7c7a75'), roughness: .9 }), yel: new THREE.MeshStandardMaterial({ color: 0xe0b020, metalness: .4, roughness: .5 }),
  pink: new THREE.MeshStandardMaterial({ color: 0xff4fb0, emissive: 0xff3aa8, emissiveIntensity: 2.2 }), purple: new THREE.MeshStandardMaterial({ color: 0xa05cff, emissive: 0x8a3cff, emissiveIntensity: 2.2 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x2f7dd6, emissive: 0x2a6ad0, emissiveIntensity: .8 }), tire: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: .9 }) }; return MM; }
const sh = (o) => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
function label(text, col) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); g.fillStyle = 'rgba(10,12,18,.85)'; g.beginPath(); g.roundRect(8, 8, 1008, 240, 60); g.fill();
  g.strokeStyle = col; g.lineWidth = 10; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '120px Anton, Impact, sans-serif'; g.fillText(text, 512, 172);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, fog: false })); s.scale.set(28, 7, 1); return s; }

// ---------- YouTube: Moon base + oxygen station + Moon car + mining drill (75%) ----------
export function makeYTBase() { const M = mats(); const G = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, .5, 64), M.grey); ring.position.y = .25; G.add(ring);
  const dome = new THREE.Group(); { const d = new THREE.Mesh(new THREE.SphereGeometry(4.3, 64, 32, 0, 6.283, 0, Math.PI / 2), M.white); const wb = new THREE.Mesh(new THREE.CylinderGeometry(4.36, 4.36, .45, 64, 1, true), M.glass); wb.position.y = 1.2;
    const wb2 = new THREE.Mesh(new THREE.TorusGeometry(4.31, .08, 8, 64), M.red); wb2.rotation.x = Math.PI / 2; wb2.position.y = 1.55; const top = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.1, .35, 32), M.grey); top.position.y = 4.25; dome.add(d, wb, wb2, top); dome.position.y = .45; } G.add(dome);
  const air = new THREE.Group(); { const tb = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 3.2, 32), M.white); tb.rotation.z = Math.PI / 2; tb.position.set(5.2, 1.3, 0); const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .25, 32), M.red); dr.rotation.z = Math.PI / 2; dr.position.set(6.85, 1.3, 0); air.add(tb, dr); air.rotation.y = .9; } G.add(air);
  const o2 = new THREE.Group(); o2.position.set(-3.5, 0, 6.6); { const pad = new THREE.Mesh(new THREE.BoxGeometry(5.4, .3, 2.6), M.grey); pad.position.y = .15; o2.add(pad);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 2.6, 32), M.white); c.position.set(-1.7 + i * 1.7, 1.6, 0); const c1 = new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 12, 0, 6.283, 0, Math.PI / 2), M.white); c1.position.set(-1.7 + i * 1.7, 2.9, 0);
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .3, 32), M.blue); bd.position.set(-1.7 + i * 1.7, 2.0, 0); o2.add(c, c1, bd); } } G.add(o2);
  // car
  const car = new THREE.Group(); car.position.set(8.5, 0, 6.5); car.rotation.y = -.6; { car.add(new THREE.Mesh(MD.merge([MD.boxAt(0, .9, -.9, 4.2, .14, .14), MD.boxAt(0, .9, .9, 4.2, .14, .14), MD.boxAt(-1.9, .9, 0, .14, .14, 1.9), MD.boxAt(1.9, .9, 0, .14, .14, 1.9)]), M.grey));
    for (const x of [-1.6, 0, 1.6]) for (const z of [-1.15, 1.15]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .36, 24), M.tire); w.rotation.x = Math.PI / 2; w.position.set(x, .55, z); car.add(w); }
    car.add(new THREE.Mesh(MD.merge([MD.boxAt(0, 1.25, 0, 3.9, .5, 2.0)]), M.white)); const nose = new THREE.Mesh(new THREE.BoxGeometry(.9, .35, 1.9), M.red); nose.position.set(1.9, 1.35, 0); car.add(nose);
    car.add(new THREE.Mesh(MD.merge([MD.boxAt(-.3, 1.75, -.45, .6, .5, .6), MD.boxAt(-.3, 1.75, .45, .6, .5, .6), MD.boxAt(-.65, 2.05, -.45, .12, .7, .6), MD.boxAt(-.65, 2.05, .45, .12, .7, .6)]), M.dark));
    car.add(new THREE.Mesh(MD.merge([MD.cylAt(-1.2, 2.3, -.95, .05, .05, 1.6, 6), MD.cylAt(-1.2, 2.3, .95, .05, .05, 1.6, 6), MD.cylAt(.6, 2.2, -.95, .05, .05, 1.4, 6), MD.cylAt(.6, 2.2, .95, .05, .05, 1.4, 6), MD.boxAt(-.3, 3.08, 0, 1.9, .08, 2.0)]), M.grey)); } G.add(car);
  // drill (75% built + ghost top)
  const D = new THREE.Group(); D.position.set(-2, 0, -12); D.rotation.y = .5; { const pad = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 7.6), M.conc); pad.position.y = -.2; D.add(pad);
    D.add(new THREE.Mesh(MD.merge([MD.boxAt(0, .43, 3.72, 10, .06, .16), MD.boxAt(0, .43, -3.72, 10, .06, .16), MD.boxAt(4.92, .43, 0, .16, .06, 7.6), MD.boxAt(-4.92, .43, 0, .16, .06, 7.6)]), M.yel));
    const hb = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 2.6), M.white); hb.position.set(-2.9, 1.5, .4); const st = new THREE.Mesh(new THREE.BoxGeometry(3.04, .22, 2.64), M.red); st.position.set(-2.9, 2.2, .4);
    const tk = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 2.6, 24), M.white); tk.rotation.z = Math.PI / 2; tk.position.set(-2.9, 1.05, -2.5); D.add(hb, st, tk);
    const HH = 11, cut = HH * .75, legAt = (h) => 1.5 * (1 - h / HH * .72); const bars = [];
    for (let k = 0; k < 4; k++) { const sx = k & 1 ? 1 : -1, sz = k & 2 ? 1 : -1; const a = new THREE.Vector3(sx * legAt(0), 0, sz * legAt(0)), b = new THREE.Vector3(sx * legAt(cut), cut, sz * legAt(cut)); const L = a.distanceTo(b);
      const g = new THREE.CylinderGeometry(.09, .11, L, 8); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z); bars.push(g); }
    for (let h = 1.4; h < cut - .2; h += 1.5) { const w = legAt(h); for (const zz of [w, -w]) { const g = new THREE.CylinderGeometry(.045, .045, w * 2, 6); g.rotateZ(Math.PI / 2); g.translate(0, h, zz); bars.push(g); }
      for (const xx of [w, -w]) { const g = new THREE.CylinderGeometry(.045, .045, w * 2, 6); g.rotateX(Math.PI / 2); g.translate(xx, h, 0); bars.push(g); } }
    const der = new THREE.Mesh(MD.merge(bars), M.red); der.position.set(1.8, .4, 0); D.add(der);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, cut - 1.1, 12), M.steel); pipe.position.set(1.8, .4 + (cut - 1.1) / 2 - .2, 0); D.add(pipe);
    const gh = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(legAt(HH) * 1.414, legAt(cut) * 1.414, HH - cut, 4, 2)), new THREE.LineBasicMaterial({ color: 0xff4040, transparent: true, opacity: .7 })); gh.rotation.y = Math.PI / 4; gh.position.set(1.8, .4 + cut + (HH - cut) / 2, 0); D.add(gh); } G.add(D);
  sh(G); G.scale.setScalar(o_SC);
  const lb = label('YOUTUBE MOON BASE', '#ff3030'); lb.position.set(0, 6.5, 0); G.add(lb); lb.scale.set(28 / o_SC, 7 / o_SC, 1);
  return G; }
// ---------- Instagram: infinite-energy power plant (ON) + infinite oxygen area (47%) ----------
export function makeIGBase() { const M = mats(); const G = new THREE.Group();
  G.add(new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5, .6, 64).translate(0, .3, 0), M.grey));
  for (let i = 0; i < 4; i++) { const rr = 2.4 - i * .25; const c = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr + .15, 1.0, 48), i % 2 ? M.dark : M.white); c.position.y = .6 + i * 1.05 + .5; G.add(c);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr + .3, .09, 10, 64), i % 2 ? M.purple : M.pink); ring.rotation.x = Math.PI / 2; ring.position.y = .6 + i * 1.05 + 1.0; G.add(ring); }
  const up = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 4.6, 48), M.white); up.position.y = 7.1; G.add(up);
  for (let i = 0; i < 3; i++) { const rg = new THREE.Mesh(new THREE.TorusGeometry(1.55 + .17 * (2 - i), .08, 10, 64), M.pink); rg.rotation.x = Math.PI / 2; rg.position.y = 5.6 + i * 1.5; G.add(rg); }
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 4), new THREE.MeshStandardMaterial({ color: 0xffd0f0, emissive: 0xff5ac8, emissiveIntensity: 2.2, metalness: .2, roughness: .25 })); orb.position.y = 10.2; G.add(orb);
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), new THREE.LineBasicMaterial({ color: 0xdedede })); cage.position.y = 10.2; G.add(cage);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.35, .6, 60, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff6ad0, transparent: true, opacity: .22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); beam.position.y = 41; G.add(beam);
  // oxygen area
  const A = new THREE.Group(); A.position.set(4, 0, 13); { A.add(new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 1.0, 6).translate(0, 0, 0), M.grey));
    const gl = new THREE.MeshStandardMaterial({ color: 0xcfe9ff, roughness: .08, transparent: true, opacity: .35, side: THREE.DoubleSide }); const leaf = new THREE.MeshStandardMaterial({ color: 0x3fbf5a, emissive: 0x1d7a30, emissiveIntensity: .6 });
    const gm = new THREE.LineBasicMaterial({ color: 0xff6ad0, transparent: true, opacity: .6 }); const r = rng(31);
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + .4, x = Math.cos(a) * 3.1, z = Math.sin(a) * 3.1;
      if (i < 2) { const d = new THREE.Group(); d.add(new THREE.Mesh(new THREE.SphereGeometry(1.7, 32, 16, 0, 6.283, 0, Math.PI / 2), gl)); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.7, .1, 8, 40), M.white); rim.rotation.x = Math.PI / 2; d.add(rim);
        const pl = []; for (let j = 0; j < 14; j++) { const g = new THREE.SphereGeometry(.22 + r() * .2, 8, 6); g.scale(1, 1.4, 1); const rr = Math.sqrt(r()) * 1.2, aa = r() * 6.283; g.translate(Math.cos(aa) * rr, .35 + r() * .3, Math.sin(aa) * rr); pl.push(g); }
        d.add(new THREE.Mesh(MD.merge(pl), leaf)); d.position.set(x, .5, z); A.add(d); }
      else { const g = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(1.7, 10, 5, 0, 6.283, 0, Math.PI / 2)), gm); g.position.set(x, .5, z); A.add(g); } }
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(.8, 1, 2.6, 32), M.white); t1.position.y = 1.8; const bd = new THREE.Mesh(new THREE.CylinderGeometry(.84, .84, .3, 32), M.blue); bd.position.y = 2.55; A.add(t1, bd);
    const tg = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(.5, .8, 3, 12, 2)), gm); tg.position.y = 4.6; A.add(tg); } G.add(A);
  sh(G); beam.castShadow = false; G.scale.setScalar(o_SC);
  const lb = label('INSTAGRAM MOON BASE', '#ff4fb0'); lb.position.set(0, 13.5, 0); G.add(lb); lb.scale.set(28 / o_SC, 7 / o_SC, 1);
  G.userData.tick = (t) => { cage.rotation.y = t * 1.2; orb.material.emissiveIntensity = 1.9 + .4 * Math.sin(t * 6); beam.material.opacity = .18 + .05 * Math.sin(t * 9); };
  return G; }
const o_SC = 6;

// ---------- crash site around a wrecked rocket: scorch, debris, smoke ----------
export function addWreck(S, ROCK, seed = 1) { const r = rng(seed * 97 + 3); ROCK.updateMatrixWorld();
  const a = ROCK.localToWorld(new THREE.Vector3(0, 0, 0)), b = ROCK.localToWorld(new THREE.Vector3(0, 110, 0)); const mid = a.clone().lerp(b, .5); mid.y = 0; const dir = b.clone().sub(a).setY(0).normalize(); const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; { const g = sc.getContext('2d'); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(10,8,6,.85)'); gr.addColorStop(.6, 'rgba(25,22,20,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const scorch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  scorch.rotation.x = -Math.PI / 2; scorch.rotation.z = -Math.atan2(dir.z, dir.x); scorch.scale.set(170, 70, 1); scorch.position.set(mid.x, .25, mid.z); S.add(scorch);
  const M = mats(); const parts = { hull: [], dark: [], metal: [] };
  for (let i = 0; i < 70; i++) { const k = r(); let g; if (k < .45) { const w = 1 + r() * 4; g = new THREE.CylinderGeometry(w, w, .25, 10, 1, true, 0, .6 + r() * 1.3); } else if (k < .75) g = new THREE.BoxGeometry(.6 + r() * 2.5, .3 + r() * .8, .6 + r() * 2.5); else { const rr = .4 + r() * 1.2; g = new THREE.CylinderGeometry(rr, rr, 2 + r() * 7, 12); }
    g.rotateX(r() * 6); g.rotateZ(r() * 6); const t = (r() - .5) * 1.4, s = (r() - .5) * 2; const p = mid.clone().addScaledVector(dir, t * 80).addScaledVector(side, s * (14 + 30 * r())); g.translate(p.x, .4 + r() * .8, p.z);
    (k < .45 ? parts.hull : k < .75 ? parts.dark : parts.metal).push(g); }
  const hullM = new THREE.MeshStandardMaterial({ color: 0xc9c7c0, metalness: .35, roughness: .55, side: THREE.DoubleSide });
  for (const [list, m] of [[parts.hull, hullM], [parts.dark, M.dark], [parts.metal, M.grey]]) { const mesh = new THREE.Mesh(MD.merge(list), m); mesh.castShadow = mesh.receiveShadow = true; S.add(mesh); }
  const smc = document.createElement('canvas'); smc.width = smc.height = 128; { const g = smc.getContext('2d'); for (let i = 0; i < 24; i++) { const x = 64 + (r() - .5) * 50, y = 64 + (r() - .5) * 50, rr = 18 + r() * 26; const gr = g.createRadialGradient(x, y, 1, x, y, rr); gr.addColorStop(0, 'rgba(120,116,110,.25)'); gr.addColorStop(1, 'rgba(120,116,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } }
  const smT = new THREE.CanvasTexture(smc); const SM = []; for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false, opacity: 0, color: 0x8a8680 })); S.add(sp);
    const src = mid.clone().addScaledVector(dir, (r() - .5) * 90).addScaledVector(side, (r() - .5) * 10); SM.push({ sp, src, ph: r(), dx: (r() - .5) * 6 }); }
  return (t) => { for (const s of SM) { const k = (t * .08 + s.ph) % 1; s.sp.position.set(s.src.x + s.dx * k, 4 + k * 45, s.src.z); s.sp.scale.setScalar(8 + k * 30); s.sp.material.opacity = .5 * Math.sin(k * Math.PI); } }; }
