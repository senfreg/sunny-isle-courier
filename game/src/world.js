// Procedural island world: terrain height, roads, houses, trees and collectibles.
function terrainHeight(x, z) {
  const d = Math.hypot(x, z) / ISLAND.radius;
  let h = Math.max(-2.5, 7 * (1 - d * d));
  h += 15 * Math.exp(-(((x + 8) ** 2) + ((z + 150) ** 2)) / 2600);   // volcano shoulder
  h += 9 * Math.exp(-(((x - 55) ** 2) + ((z + 115) ** 2)) / 4200);   // summit rise
  h += 1.1 * Math.sin(x * 0.045) * Math.cos(z * 0.04);
  return h;
}
function seeded(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
const HOUSES = [];
for (let i = 0; i < 150; i++) {
  const a = seeded(i + 1) * Math.PI * 2, r = 28 + seeded(i + 40) * 138;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (LANDMARKS.some(l => Math.hypot(x - l.x, z - l.z) < 24)) continue;
  if ([[-88,62],[-58,88],[38,-62],[6,30]].some(q => Math.hypot(x-q[0],z-q[1]) < 30)) continue;
  HOUSES.push({ x, z, w: 5 + seeded(i + 80) * 4, h: 4 + seeded(i + 120) * 6,
    roof: ['#e63946','#ff9f1c','#2a9d8f','#4361ee','#9b5de5'][i % 5],
    wall: ['#fff3d6','#ffe5ec','#e0fbfc','#fefae0'][i % 4], rot: seeded(i + 9) * 0.8 - 0.4 });
}
const TREES = [];
for (let i = 0; i < 260; i++) {
  const a = seeded(i + 300) * Math.PI * 2, r = 18 + seeded(i + 340) * 158;
  const tx=Math.cos(a)*r, tz=Math.sin(a)*r;
  if ([[-88,62],[-58,88],[38,-62]].some(q => Math.hypot(tx-q[0],tz-q[1]) < 24)) continue;
  TREES.push({ x: tx, z: tz, s: 0.55 + seeded(i + 380) * 0.55, palm: r > 128 });
}
const STARS = [];
for (let i = 0; i < 48; i++) {
  const a = i / 48 * Math.PI * 2, r = 35 + (i % 6) * 24;
  STARS.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, taken: false });
}
const ROAD_LOOP = [];
for (let i = 0; i <= 72; i++) {
  const a = i / 72 * Math.PI * 2;
  ROAD_LOOP.push({ x: Math.cos(a) * 118, z: Math.sin(a) * 118 });
}
function routePoints(from, to) {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, bend = Math.sin(t * Math.PI) * 22;
    pts.push({ x: from.x + (to.x - from.x) * t + bend * 0.35,
               z: from.z + (to.z - from.z) * t - bend * 0.2 });
  }
  return pts;
}
