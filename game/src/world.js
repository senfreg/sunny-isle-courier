// Procedural island: flat ground (doc 3.1), avoidance-scattered houses/trees, colliders.
function terrainHeight() { return 0; }
function seeded(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
function distToRoads(x, z) {
  let best = 1e18;
  for (const road of ROADS) for (let i = 0; i < road.pts.length - 1; i++) {
    const a = road.pts[i], b = road.pts[i + 1];
    const vx = b.x - a.x, vz = b.z - a.z, len2 = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / len2));
    best = Math.min(best, Math.hypot(x - (a.x + vx * t), z - (a.z + vz * t)));
  }
  return best;
}
const HOUSES = [];
for (let i = 0; HOUSES.length < 150 && i < 4000; i++) {
  const a = seeded(i + 1) * Math.PI * 2, r = 45 + seeded(i + 40) * 330;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (distToRoads(x, z) < 23) continue;                       // keep road corridor readable
  if (LANDMARKS.some(l => Math.hypot(x - l.x, z - l.z) < 36)) continue;
  if ([[6,252],[216,125],[-173,-100]].some(q => Math.hypot(x-q[0],z-q[1]) < 42)) continue; // screenshot clearings
  if (HOUSES.some(h => Math.hypot(x - h.x, z - h.z) < 15)) continue;
  HOUSES.push({ x, z, w: 8 + seeded(i + 80) * 6, h: 6 + seeded(i + 120) * 8,
    roof: ['#e63946', '#ff9f1c', '#2a9d8f', '#4361ee', '#9b5de5'][i % 5],
    wall: ['#fff3d6', '#ffe5ec', '#e0fbfc', '#fefae0', '#ffe8a3', '#d8f3dc', '#fde2e4'][i % 7],
    rot: seeded(i + 9) * 0.8 - 0.4 });
}
const TREES = [];
for (let i = 0; TREES.length < 260 && i < 4000; i++) {
  const a = seeded(i + 300) * Math.PI * 2, r = 30 + seeded(i + 340) * 355;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (distToRoads(x, z) < 14) continue;
  if (LANDMARKS.some(l => Math.hypot(x - l.x, z - l.z) < 24)) continue;
  if ([[6,252],[216,125],[-173,-100]].some(q => Math.hypot(x-q[0],z-q[1]) < 36)) continue;
  TREES.push({ x, z, s: 0.9 + seeded(i + 380) * 0.9, palm: r > 290 });
}
const STARS = [];
for (let i = 0; i < 48; i++) {
  const a = i / 48 * Math.PI * 2, r = 70 + (i % 6) * 52;
  STARS.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, taken: false });
}
// Cylinder colliders: houses + landmarks (player push-out, camera occlusion).
const COLLIDERS = [
  ...HOUSES.map(h => ({ x: h.x, z: h.z, r: h.w * 0.62, h: h.h + 4 })),
  ...LANDMARKS.map(l => ({ x: l.x, z: l.z, r: l.kind === 'volcano' ? 52 : 15, h: l.h })),
];
