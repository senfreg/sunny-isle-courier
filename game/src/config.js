// Sunny Isle Courier configuration: island scale, districts, landmarks and rewards.
const ISLAND = { radius: 190, seaLevel: -1.2, dayLength: 360 };
const DISTRICTS = [
  { name: 'Harbor Town', x: -95, z: 95, color: '#ff8fab' },
  { name: 'Market Mile', x: 0, z: 55, color: '#ffd60a' },
  { name: 'Palm Coast', x: 110, z: 80, color: '#2ec4b6' },
  { name: 'Windmill Fields', x: -105, z: -55, color: '#90e06a' },
  { name: 'Summit Village', x: 45, z: -115, color: '#c77dff' },
];
const LANDMARKS = [
  { name: 'Lighthouse', icon: '🗼', x: -130, z: 125, kind: 'lighthouse', h: 34 },
  { name: 'Ferris Wheel', icon: '🎡', x: -70, z: 105, kind: 'ferris', h: 30 },
  { name: 'Clock Tower', icon: '🕰️', x: -18, z: 72, kind: 'clock', h: 36 },
  { name: 'Grand Market', icon: '🏪', x: 28, z: 48, kind: 'market', h: 18 },
  { name: 'Palm Arch', icon: '🌴', x: 105, z: 105, kind: 'palms', h: 24 },
  { name: 'Coral Bridge', icon: '🌉', x: 130, z: 28, kind: 'bridge', h: 16 },
  { name: 'Windmill', icon: '🌾', x: -112, z: -42, kind: 'windmill', h: 32 },
  { name: 'Giant Tree', icon: '🌳', x: -55, z: -88, kind: 'tree', h: 38 },
  { name: 'Waterfall', icon: '💦', x: 8, z: -72, kind: 'falls', h: 30 },
  { name: 'Observatory', icon: '🔭', x: 72, z: -128, kind: 'dome', h: 26 },
  { name: 'Sun Castle', icon: '🏰', x: 118, z: -82, kind: 'castle', h: 36 },
  { name: 'Volcano View', icon: '🌋', x: -8, z: -150, kind: 'volcano', h: 42 },
];
const NUMBER_WALL = '5 DISTRICTS · 12 LANDMARKS · 96 PARCELS · 48 STARS · 24 ROUTES · 1 ISLAND';
const ROUTE_CHOICES = {
  coast: { label: 'Coast Road', battery: 18, coins: 0, stars: 0, speed: 1.12 },
  market: { label: 'Market Shortcut', battery: -6, coins: 35, stars: 0, speed: 0.94 },
  summit: { label: 'Summit Trail', battery: -14, coins: 0, stars: 2, speed: 1.0 },
};
function districtAt(x, z) {
  let best = DISTRICTS[0], bd = 1e9;
  for (const d of DISTRICTS) { const q = (x-d.x)**2 + (z-d.z)**2; if (q < bd) { bd = q; best = d; } }
  return best;
}
