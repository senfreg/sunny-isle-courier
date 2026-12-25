// HUD overlay: minimap matching the island, compass, number wall, full-map screen.
const hud = document.getElementById('hud').getContext('2d');
function drawMinimap(state, x, y, size, full) {
  const c = hud, s = size / (ISLAND.radius * 2.25);
  const px = wx => x + size/2 + wx * s, pz = wz => y + size/2 + wz * s;
  c.save();
  c.fillStyle = 'rgba(8,55,96,.88)';
  c.beginPath(); c.roundRect(x-6, y-6, size+12, size+12, 18); c.fill();
  c.fillStyle = '#1d9bf0'; c.beginPath(); c.arc(x+size/2, y+size/2, size/2, 0, 7); c.fill();
  c.fillStyle = '#57cc5e'; c.beginPath(); c.arc(x+size/2, y+size/2, ISLAND.radius*s, 0, 7); c.fill();
  c.strokeStyle = '#5a6270'; c.lineWidth = full ? 7 : 4; c.beginPath();
  ROAD_LOOP.forEach((pt, i) => i ? c.lineTo(px(pt.x), pz(pt.z)) : c.moveTo(px(pt.x), pz(pt.z)));
  c.stroke();
  const rp = routePoints(state.player, state.target);
  c.strokeStyle = '#ffd60a'; c.lineWidth = full ? 6 : 3.5; c.setLineDash([9,7]); c.beginPath();
  rp.forEach((pt, i) => i ? c.lineTo(px(pt.x), pz(pt.z)) : c.moveTo(px(pt.x), pz(pt.z)));
  c.stroke(); c.setLineDash([]);
  for (const L of LANDMARKS) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px(L.x), pz(L.z), full ? 13 : 8, 0, 7); c.fill();
    c.font = `${full ? 19 : 13}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle='#e63946'; c.font=`900 ${full?13:9}px Verdana`; c.fillText(L.name[0], px(L.x), pz(L.z)+1);
    if (full) { c.fillStyle = '#08375f'; c.font = 'bold 15px Verdana';
      c.fillText(L.name, px(L.x), pz(L.z) + 25); }
  }
  for (const d of DISTRICTS) if (full) {
    c.fillStyle = 'rgba(255,255,255,.92)'; c.font = '900 19px Verdana'; c.textAlign = 'center';
    c.fillText(d.name.toUpperCase(), px(d.x), pz(d.z) - 34);
  }
  // Target flag and player arrow.
  c.font = `${full ? 34 : 24}px sans-serif`; c.fillStyle='#e63946'; c.fillText('★', px(state.target.x), pz(state.target.z) - 12);
  c.save(); c.translate(px(state.player.x), pz(state.player.z)); c.rotate(state.player.heading);
  c.fillStyle = '#e63946'; c.beginPath();
  c.moveTo(0, full ? -17 : -12); c.lineTo(full ? 11 : 8, full ? 13 : 9); c.lineTo(full ? -11 : -8, full ? 13 : 9);
  c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.restore();
  c.restore();
}
function drawHud(state) {
  const cv = hud.canvas, dpr = Math.min(devicePixelRatio || 1, 1.6);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  hud.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = innerWidth, H = innerHeight;
  if (state.showMap) {
    hud.fillStyle = 'rgba(8,55,96,.55)'; hud.fillRect(0, 0, W, H);
    const size = Math.min(W, H) * 0.72;
    drawMinimap(state, (W-size)/2, (H-size)/2 + 26, size, true);
    hud.fillStyle = '#fff'; hud.font = '900 30px Verdana'; hud.textAlign = 'center';
    hud.fillText('SUNNY ISLE MAP', W/2, 112);
    hud.font = '900 19px Verdana'; hud.fillStyle = '#ffd60a';
    hud.fillText(NUMBER_WALL, W/2, 140);
    return;
  }
  drawMinimap(state, W - 238, H - 330, 218, false);
  // Compass strip with landmark ticks.
  hud.fillStyle = 'rgba(8,55,96,.82)';
  hud.beginPath(); hud.roundRect(W/2 - 210, 92, 420, 34, 17); hud.fill();
  hud.fillStyle = '#fff'; hud.font = '900 17px Verdana'; hud.textAlign = 'center';
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  for (let i = -3; i <= 3; i++) {
    const idx = ((Math.round(state.camera.yaw / (Math.PI/4)) + i) % 8 + 8) % 8;
    hud.fillStyle = i === 0 ? '#ffd60a' : '#fff';
    hud.fillText(dirs[idx], W/2 + i * 58, 115);
  }
  // Distance + speed pills above the decision cards.
  const dist = Math.round(Math.hypot(state.target.x - state.player.x, state.target.z - state.player.z));
  hud.font = '900 22px Verdana';
  hud.fillStyle = '#e63946'; hud.beginPath(); hud.roundRect(16, H - 168, 252, 46, 23); hud.fill();
  hud.fillStyle = '#fff'; hud.textAlign = 'left';
  hud.fillText(`★ ${dist} m to target`, 34, H - 137);
  hud.fillStyle = '#08375f'; hud.beginPath(); hud.roundRect(282, H - 168, 300, 46, 23); hud.fill();
  hud.fillStyle = '#ffd60a';
  hud.fillText(`${state.player.onScooter ? 'SCOOTER' : 'ON FOOT'} · ${Math.round(state.player.speed * 3.6)} km/h · ${districtAt(state.player.x, state.player.z).name}`, 300, H - 137);
  // Battery bar.
  hud.fillStyle = 'rgba(255,255,255,.9)'; hud.beginPath(); hud.roundRect(16, H - 214, 252, 34, 17); hud.fill();
  hud.fillStyle = state.battery > 25 ? '#38b000' : '#e63946';
  hud.beginPath(); hud.roundRect(21, H - 209, 242 * state.battery / 100, 24, 12); hud.fill();
  hud.fillStyle = '#08375f'; hud.font = '900 16px Verdana';
  hud.fillText(`BATTERY ${Math.round(state.battery)}%`, 34, H - 191);
}
