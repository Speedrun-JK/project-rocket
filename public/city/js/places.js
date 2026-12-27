// Everything in the middle of the city. To add a building people asked for:
// 1) add an entry to PLACES (a: angle in degrees, 0 = main street, + = YouTube side, r: distance from the centre)
// 2) give it either `glb` (a file in /models) or `make` (built from the pieces in houses.js)
import { build } from './houses.js';
export const PLACES = [
  { id: 'brothers', name: 'The Brothers', chip: 1, a: 180, out: 170, far: 1, put: { beast0: [[0, -60, 0, 12]], beast1: [[-165, 30, .24, 11]], beast2: [[165, 30, -.24, 11]] }, text: 'All three come on December 31 at midnight. Every like sends one more robot.', cam: [34, 62, 560], look: [34, 56, 116], camP: [22, 100, 1010], lookP: [22, 58, 200] },
  { id: 'army', name: 'Robot Army', chip: 1, a: 27, r: 124, make: parade, put: { bot0: [], bot1: [[-2.6, 6.6, 0, 1.35]], bot2: [[2.6, 6.6, 0, 1.35]] }, text: 'One like, one robot. An idea by @william_shakespeare-philosphy.', cam: [9, 7.5, 21], look: [.6, 1.2, 0], camP: [10, 11, 33], lookP: [0, 0, 0] },
  { id: 'god', name: 'The God', chip: 1, glb: ['god'], a: 0, r: 0, y: 3, s: 1.25, rot: 0, text: 'Both crews paid for him together. An idea by @Keramlaxx.', cam: [32, 20, 76], look: [2, 34, 0] },
  { id: 'street', name: 'Main Street', chip: 1, glb: ['streetA', 'streetB'], x: 0, z: 190, y: .03, s: 1, rot: 0, text: 'The first street the two crews built after the peace.', cam: [0, 7, 58], look: [0, 12, -40] },
  { id: 'hospital', name: 'Hospital', chip: 1, make: hospital, a: 180, r: 104, s: 1, text: 'Free for everyone in the city.', cam: [26, 17, 46], look: [0, 7, 0] },
  { id: 'base_yt', name: 'YouTube Base', glb: ['base_yt'], a: 54, r: 101, y: .4, s: 1, rot: .4, text: 'The first YouTube base on the Moon.', cam: [10, 20, 52], look: [0, 7, 0] },
  { id: 'base_ig', name: 'Instagram Base', glb: ['base_ig'], a: -54, r: 101, y: .4, s: 1, rot: 0, text: 'The first Instagram base on the Moon.', cam: [-10, 18, 48], look: [0, 4, 0] },
  { id: 'wish', name: 'Wish Machine', chip: 1, glb: ['wish'], a: -27, r: 124, y: 1.5, s: .3, text: 'Put a comment in and it builds it.', cam: [15, 10, 32], look: [0, 6, 0], camP: [17, 12, 42], lookP: [0, 5, 0] },
  { id: 'robot', name: 'Giant Robot', chip: 1, glb: ['robot'], a: 86, r: 100, y: .5, s: 1, pad: 9, text: 'Built by YouTube in the war. Switched off now.', cam: [12, 9, 27], look: [0, 8, 0] },
  { id: 'mech', name: 'Battle Mech', glb: ['mech'], a: -86, r: 100, y: .5, s: 1, pad: 9, text: 'Built by Instagram in the war. Switched off now.', cam: [-12, 9, 27], look: [0, 8, 0] },
  { id: 'gz', name: 'Mecha Godzilla', chip: 1, glb: ['gz'], a: 116, r: 104, y: .5, s: 1, pad: 15, text: 'Rebuilt as a monument.', cam: [18, 9, 32], look: [0, 9, -4] },
  { id: 'war', name: 'War Machine', glb: ['warmachine'], a: -116, r: 102, y: .5, s: 1.3, pad: 11, text: 'It has not fired since the peace.', cam: [-13, 7, 22], look: [0, 4, 0] },
  { id: 'jetY', name: 'YouTube Jet', glb: ['jet0'], a: 142, r: 104, y: 1.9, s: 1.1, pad: 11, text: 'It flew in the last battle.', cam: [12, 6, 20], look: [0, 2, 0] },
  { id: 'jetI', name: 'Instagram Jet', glb: ['jet1'], a: -142, r: 104, y: 1.9, s: 1.1, pad: 11, text: 'It flew in the last battle.', cam: [-12, 6, 20], look: [0, 2, 0] },
];
function hospital(k) { const { bx, rb, cy, to, M, door, dish, mast, solar, tank, rail, plants, D, P } = k; const RED = { c: 0xc4141a, e: .9, m: 0, r: .5 }, W = { c: 0xe4e7ea, m: .05, r: .5, t: 1 }, G = { c: 0x9fd0ff, e: 1.0, m: 0, r: .06, t: -2 };
  rb(38, .3, 26, .08, M.pad, 0, .15, 0);
  rb(16, 11, 11, .2, W, 0, 5.8, -4); rb(10, 7.4, 13, .2, W, -12, 4, -3); rb(10, 7.4, 13, .2, W, 12, 4, -3); // main block and two wings
  for (const [x, w, z, n, y0] of [[0, 14.6, 1.5, 3, 3.9], [-12, 8.6, 3.5, 2, 2.3], [12, 8.6, 3.5, 2, 2.3]]) for (let i = 0; i < n; i++) { const y = y0 + i * 3.1 + (n === 3 ? .2 : 0); if (n === 3 && i === 1) { bx(3.6, 1.7, .1, G, -5.4, y, z + .02); bx(3.6, 1.7, .1, G, 5.4, y, z + .02); continue; } bx(w, 1.7, .1, G, x, y, z + .02); const m = Math.round(w / 1.2); for (let j = 0; j <= m; j++) bx(.1, 1.8, .18, M.dark, x + (j / m - .5) * w, y, z + .04); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { bx(.1, 1.7, 11, G, s * 17.02, 2.3 + i * 3.1, -3); for (let j = 0; j < 9; j++) bx(.18, 1.8, .1, M.dark, s * 17.04, 2.3 + i * 3.1, -8 + j * 1.25); }
  bx(1.3, 4.4, .3, RED, 0, 7.4, 1.72); bx(4.4, 1.3, .3, RED, 0, 7.4, 1.72); // the cross
  rb(16.4, .35, 11.4, .08, M.dark, 0, 11.4, -4); for (const s of [-1, 1]) rb(10.4, .35, 13.4, .08, M.dark, s * 12, 7.85, -3);
  rb(9, .3, 5, .08, W, 0, 3.0, 4.2); for (const s of [-1, 1]) cy(.14, .14, 2.8, M.metal, s * 4, 1.6, 6.2, 12); bx(9, .07, .07, RED, 0, 3.0, 6.72); bx(5, 2.3, .1, G, 0, 1.5, 1.55); for (let i = 0; i <= 4; i++) bx(.09, 2.4, .2, M.dark, -2.5 + i * 1.25, 1.5, 1.6);
  cy(4.2, 4.2, .3, M.dark, 0, 11.8, -4, 48); to(3.7, .07, RED, 0, 11.98, -4, Math.PI / 2, 0, 0, 60); bx(.5, .05, 3, W, -.9, 11.98, -4); bx(.5, .05, 3, W, .9, 11.98, -4); bx(1.8, .05, .5, W, 0, 11.98, -4); // landing pad
  solar(-12, 8.4, -5, 8, 5, -.2); solar(12, 8.4, -5, 8, 5, -.2); dish(-12, 8, 1.5, 1.6); mast(7, 11.6, -8.5, 3); for (const x of [-17.8, -16.9, 16.9, 17.8]) tank(x, 6, .36, 1.9);
  for (const x of [-9, 9]) { rb(4, .5, 1.4, .06, M.step, x, .5, 9); plants(x - 1, .7, 9, .55, 16); plants(x + 1, .7, 9, .55, 16); }
  for (const s of [-1, 1]) { const x = s * 5.6, z = 9; rb(2.1, 1.5, 3.6, .2, W, x, 1.35, z); rb(2.0, 1.0, 1.4, .2, M.dark, x, 1.15, z + 2.2); bx(1.7, .6, .1, G, x, 1.35, z + 2.92); bx(2.14, .2, 3.62, RED, x, 1.25, z); bx(1.2, .14, .3, { c: 0x4a90ff, e: 3, m: 0, r: .4 }, x, 2.2, z + 1.2); for (const wx of [-1, 1]) for (const wz of [-1.1, 1.9]) cy(.5, .5, .4, M.dark, x + wx * 1.0, .72, z + wz, 18, 0, 0, Math.PI / 2); } }
// the square where the robots stand: 5 in a row, lights along the edge
for (let z = 0; z < 4; z++) for (let x = 0; x < 5; x++) PLACES.find(p => p.id === 'army').put.bot0.push([(x - 2) * 3.1, 2.6 - z * 3, 0, 1.12]);
function parade(k) { const { bx, rb, cy, M } = k; rb(18.6, .3, 18.6, .06, M.pad, 0, .15, 0); for (const s of [-1, 1]) { bx(.12, .05, 17.6, M.led, s * 9, .32, 0); bx(17.6, .05, .12, M.led, 0, .32, s * 9); for (const z of [-8.6, 8.6]) { cy(.08, .1, 3.4, M.dark, s * 8.6, 2, z, 10); bx(.5, .12, .5, M.led, s * 8.6, 3.7, z); } } }
