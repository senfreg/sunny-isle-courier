// HUD: minimap/full map share world coords + the same golden route polyline (doc 4.6-4.7).
const hud = document.getElementById('hud').getContext('2d');
function drawMinimap(state, x, y, size, full) {
  const c = hud, s = size / (ISLAND.radius * 2.25);
  const px = wx => x + size / 2 + wx * s, pz = wz => y + size / 2 + wz * s;
  c.save();
  c.fillStyle = 'rgba(8,55,96,.9)';
  c.beginPath(); c.roundRect(x - 6, y - 6, size + 12, size + 12, 18); c.fill();
  c.fillStyle = '#1c86a8'; c.beginPath(); c.arc(x + size / 2, y + size / 2, size / 2, 0, 7); c.fill();
  c.fillStyle = '#f2e3be'; c.beginPath(); c.arc(x + size / 2, y + size / 2, ISLAND.radius * s, 0, 7); c.fill();
  if (full) for (const d of DISTRICTS) {
    c.globalAlpha = 0.4; c.fillStyle = d.color;
    c.beginPath(); c.arc(px(d.x), pz(d.z), d.r * s, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  c.strokeStyle = '#59626f'; c.lineCap = 'round';
  for (const road of ROADS) {
    c.lineWidth = Math.max(1.6, road.width * s * (full ? 1 : 0.8));
    c.beginPath();
    road.pts.forEach((pt, i) => i ? c.lineTo(px(pt.x), pz(pt.z)) : c.moveTo(px(pt.x), pz(pt.z)));
    c.stroke();
  }
  if (state.route) {
    c.strokeStyle = '#ffb020'; c.lineWidth = full ? 5 : 3.5; c.setLineDash([9, 6]); c.beginPath();
    state.route.pts.forEach((pt, i) => i ? c.lineTo(px(pt.x), pz(pt.z)) : c.moveTo(px(pt.x), pz(pt.z)));
    c.stroke(); c.setLineDash([]);
  }
  for (const L of LANDMARKS) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(px(L.x), pz(L.z), full ? 11 : 6.5, 0, 7); c.fill();
    c.fillStyle = '#e63946'; c.font = `900 ${full ? 12 : 8}px Verdana`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(L.name[0], px(L.x), pz(L.z) + 1);
    if (full) {
      c.font = 'bold 14px Verdana'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.9)';
      c.strokeText(L.name, px(L.x), pz(L.z) + 22);
      c.fillStyle = '#08375f'; c.fillText(L.name, px(L.x), pz(L.z) + 22);
    }
  }
  if (full) for (const d of DISTRICTS) {
    c.fillStyle = 'rgba(255,255,255,.95)'; c.font = '900 17px Verdana'; c.textAlign = 'center';
    c.fillText(d.name.toUpperCase(), px(d.x), pz(d.z) - 30);
  }
  c.font = `${full ? 32 : 22}px sans-serif`; c.fillStyle = '#e63946'; c.textAlign = 'center';
  c.fillText('★', px(state.target.x), pz(state.target.z) - 12);
  c.save(); c.translate(px(state.player.x), pz(state.player.z)); c.rotate(state.player.heading);
  c.fillStyle = '#e63946'; c.beginPath();
  c.moveTo(0, full ? -16 : -11); c.lineTo(full ? 10 : 7, full ? 12 : 8); c.lineTo(full ? -10 : -7, full ? 12 : 8);
  c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.restore();
  c.fillStyle = '#fff'; c.font = '900 14px Verdana'; c.fillText('N', x + size / 2, y + 14);
  if (full) { // 100 m scale bar
    c.fillRect(x + 24, y + size - 26, 100 * s, 5);
    c.textAlign = 'left'; c.fillText('100 m', x + 24, y + size - 36);
  }
  c.restore();
}
function drawHud(state) {
  const cv = hud.canvas, dpr = Math.min(devicePixelRatio || 1, 1.6);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  hud.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = innerWidth, H = innerHeight;
  if (state.showMap) {
    hud.fillStyle = 'rgba(8,55,96,.55)'; hud.fillRect(0, 0, W, H);
    const size = Math.min(W, H) * 0.7;
    drawMinimap(state, (W - size) / 2, (H - size) / 2 + 30, size, true);
    hud.fillStyle = '#fff'; hud.font = '900 30px Verdana'; hud.textAlign = 'center';
    hud.fillText('ISLAND RUN MAP · 590 NODES', W / 2, 112);
    hud.font = '900 18px Verdana'; hud.fillStyle = '#ffd60a';
    hud.fillText(NUMBER_WALL, W / 2, 140);
    return;
  }
  drawMinimap(state, W - 238, H - 330, 218, false);
  hud.fillStyle = 'rgba(8,55,96,.82)';
  hud.beginPath(); hud.roundRect(W / 2 - 210, 92, 420, 34, 17); hud.fill();
  hud.font = '900 17px Verdana'; hud.textAlign = 'center';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  for (let i = -3; i <= 3; i++) {
    const idx = ((4 - Math.round(state.camera.yaw / (Math.PI / 4)) + i) % 8 + 8) % 8;
    hud.fillStyle = i === 0 ? '#ffd60a' : '#fff';
    hud.fillText(dirs[idx], W / 2 + i * 58, 115);
  }
  const dist = Math.round(Math.hypot(state.target.x - state.player.x, state.target.z - state.player.z));
  const routeLen = state.route ? Math.round(state.route.length) : dist;
  hud.font = '900 20px Verdana';
  hud.fillStyle = '#e63946'; hud.beginPath(); hud.roundRect(16, H - 168, 330, 46, 23); hud.fill();
  hud.fillStyle = '#fff'; hud.textAlign = 'left';
  hud.fillText(`★ ${dist} m · route ${routeLen} m`, 34, H - 137);
  hud.fillStyle = '#08375f'; hud.beginPath(); hud.roundRect(362, H - 168, 372, 46, 23); hud.fill();
  hud.fillStyle = '#ffd60a';
  hud.fillText(`${state.player.onScooter ? (state.boosting ? 'BOOST' : 'SCOOTER') : 'ON FOOT'} · ${Math.round(Math.abs(state.player.speed) * 3.6)} km/h · ${districtAt(state.player.x, state.player.z).name}`, 380, H - 137);
  const low = state.battery <= 25;
  const pulse = low ? 0.75 + 0.25 * Math.sin(state.time * 6) : 1;
  hud.globalAlpha = pulse;
  hud.fillStyle = 'rgba(255,255,255,.92)'; hud.beginPath(); hud.roundRect(16, H - 214, 330, 34, 17); hud.fill();
  hud.fillStyle = low ? '#e63946' : '#38b000';
  hud.beginPath(); hud.roundRect(21, H - 209, 320 * state.battery / 100, 24, 12); hud.fill();
  hud.globalAlpha = 1;
  hud.fillStyle = '#08375f'; hud.font = '900 15px Verdana';
  hud.fillStyle = '#fff'; hud.fillText(`BATTERY ${Math.round(state.battery)}% ${state.charging ? '⚡ CHARGING' : ''}`, 34, H - 191);
}
