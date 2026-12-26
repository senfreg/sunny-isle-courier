// ISLAND RUN config: the single data source (doc tables 5, 6, 10, appendix A).
const ISLAND = { radius: 400, seaLevel: -1.4, fogNear: 380, fogFar: 1080, fog: '#dff3ff' };
const DISTRICTS = [
  { name: 'Coast', x: 0, z: 320, r: 150, color: '#2ec4b6', ground: '#f2e3be' },
  { name: 'Market', x: 265, z: 45, r: 135, color: '#ff9f1c', ground: '#f6d8a7' },
  { name: 'Forest', x: -265, z: 25, r: 145, color: '#38b000', ground: '#74c74b' },
  { name: 'Snowpeak', x: -40, z: -290, r: 150, color: '#4cc9f0', ground: '#ddf0fa' },
  { name: 'Volcano', x: 225, z: -235, r: 120, color: '#e63946', ground: '#c98a6b' },
  { name: 'Central Plaza', x: 0, z: 0, r: 70, color: '#9b5de5', ground: '#efe6cf' },
];
const LANDMARKS = [
  { name: 'Lighthouse', x: 0, z: 372, kind: 'lighthouse', h: 50 },
  { name: 'Ferris Wheel', x: 312, z: 118, kind: 'ferris', h: 54 },
  { name: 'Clock Tower', x: 0, z: 0, kind: 'clock', h: 52 },
  { name: 'Market Dome', x: 228, z: -42, kind: 'market', h: 44 },
  { name: 'Palm Arch', x: 168, z: 285, kind: 'palms', h: 34 },
  { name: 'Coral Bridge', x: -172, z: 322, kind: 'bridge', h: 24 },
  { name: 'Windmill', x: -330, z: 108, kind: 'windmill', h: 48 },
  { name: 'Giant Tree', x: -292, z: -78, kind: 'tree', h: 54 },
  { name: 'Waterfall', x: -118, z: -268, kind: 'falls', h: 54 },
  { name: 'Observatory', x: 118, z: -272, kind: 'dome', h: 46 },
  { name: 'Sun Castle', x: -238, z: -196, kind: 'castle', h: 46 },
  { name: 'Volcano', x: 258, z: -232, kind: 'volcano', h: 72 },
];
const NUMBER_WALL = '5 DISTRICTS · 12 LANDMARKS · 96 PARCELS · 48 STARS · 24 ROUTES · 590 NODES';
// 14 roads: outer ring, inner ring, 12 spokes (24 directed main lines).
function ringRoad(radius, seg, width) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2;
    pts.push({ x: Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  return { pts, width, ring: true };
}
const ROADS = [ringRoad(328, 48, 13), ringRoad(176, 32, 11)];
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  ROADS.push({ pts: [{ x: 0, z: 0 }, { x: Math.cos(a) * 328, z: Math.sin(a) * 328 }], width: 10 });
}
const TUNING = {
  walkSpeed: 7.6, sprintSpeed: 12, rideSpeed: 24, boostSpeed: 34,
  rideDrain: 1.15, boostDrain: 8, walkCharge: 1.4, stationCharge: 26,
  pickupRadius: 14, deliverRadius: 16, comboWindow: 45,
  cameraDist: 31, cameraHeight: 17.5, fovStill: 60, fovFast: 70,
};
function districtAt(x, z) {
  let best = DISTRICTS[0], bd = 1e18;
  for (const d of DISTRICTS) { const q = (x - d.x) ** 2 + (z - d.z) ** 2; if (q < bd) { bd = q; best = d; } }
  return best;
}
