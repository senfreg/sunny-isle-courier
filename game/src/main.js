// ISLAND RUN loop: dual-mode move, battery curves, contracts, camera occlusion pull-back.
const shot = new URLSearchParams(location.search).get('shot');
const state = {
  player: { x: 0, z: 26, heading: Math.PI, speed: 0, onScooter: true, hop: 0 },
  camera: { yaw: Math.PI, dist: TUNING.cameraDist, height: TUNING.cameraHeight },
  quest: null, phase: 'pickup', contracts: [], target: LANDMARKS[2], route: null,
  coins: 120, stars: 0, delivered: 0, battery: 82, combo: 0, comboTimer: 0,
  showMap: false, time: 0, boosting: false, charging: false, routeTimer: 0,
};
state.quest = contractFor(LANDMARKS[2], LANDMARKS[0], TIERS[2]);
state.target = state.quest.from;
function refreshRoute() { state.route = NAV.route(state.player, state.target); }
refreshRoute();
const keys = {};
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k === 'e') toggleScooter();
  if (k === 'f') interact();
  if (k === 'm') state.showMap = !state.showMap;
  if (state.phase === 'choose' && ['1', '2', '3'].includes(k)) chooseContract(+k - 1);
  if (e.key === ' ') { state.player.hop = 3.2; e.preventDefault(); }
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
let dragging = false, lastX = 0;
addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; });
addEventListener('pointerup', () => dragging = false);
addEventListener('pointermove', e => {
  if (!dragging) return;
  state.camera.yaw += (e.clientX - lastX) * 0.006; lastX = e.clientX;
});
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1900);
}
function toggleScooter() {
  if (!state.player.onScooter && state.battery <= 1) { toast('Battery empty — walk to a landmark kiosk ⚡'); return; }
  state.player.onScooter = !state.player.onScooter;
  toast(state.player.onScooter ? 'Scooter on — Shift to boost!' : 'On foot — battery recharging');
}
function syncPanels() {
  document.getElementById('quest').innerHTML =
    `<b>PARCEL ${Math.min(96, state.delivered + 1)}/96 · ${state.phase.toUpperCase()}</b><br>` + questText(state);
  document.getElementById('stats').innerHTML =
    `$ ${state.coins} coins<br>★ ${state.stars}/48 stars<br>▣ ${state.delivered}/96 delivered<br>⛓ combo x${comboMultiplier(state.combo).toFixed(2)}`;
  const cards = document.getElementById('cards');
  if (state.phase === 'choose') {
    cards.style.display = 'flex';
    cards.querySelectorAll('button').forEach((b, i) => {
      const c = state.contracts[i];
      b.innerHTML = `${i + 1} · ${c.tier.label}<br>${c.to.name} · ${c.dist} m<small>${c.reward} coins · +${c.battery} battery · ${c.tier.tag}</small>`;
    });
  } else cards.style.display = 'none';
  document.getElementById('help').style.display = state.phase === 'choose' ? 'none' : 'block';
}
document.querySelectorAll('#cards button').forEach((b, i) =>
  b.addEventListener('click', () => chooseContract(i)));
function chooseContract(i) {
  if (state.phase !== 'choose' || !state.contracts[i]) return;
  state.quest = state.contracts[i]; state.phase = 'pickup'; state.target = state.quest.from;
  toast(`${state.quest.tier.label}: ${state.quest.to.name} · ${state.quest.dist} m`);
  refreshRoute(); syncPanels();
}
function interact() {
  const p = state.player, q = state.quest;
  const radius = state.phase === 'pickup' ? TUNING.pickupRadius + 12 : TUNING.deliverRadius + 12;
  if (state.phase === 'choose') { toast('Pick a contract card (1/2/3)'); return; }
  if (Math.hypot(p.x - state.target.x, p.z - state.target.z) > radius) {
    toast('Follow the golden route ★'); return;
  }
  if (state.phase === 'pickup') {
    state.phase = 'deliver'; state.target = q.to;
    toast(`Picked up the ${q.parcel}!`);
  } else {
    state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
    state.comboTimer = TUNING.comboWindow;
    const pay = Math.round(q.reward * comboMultiplier(state.combo));
    state.coins += pay; state.delivered++;
    state.stars = Math.floor(state.delivered / 2);
    state.battery = Math.min(100, state.battery + q.battery);
    toast(`Delivered! +${pay} coins · +${q.battery} battery`);
    if (state.delivered >= 96) { toast('🏆 96/96 · 48 stars · ISLAND RUN COMPLETE!'); state.delivered = 0; state.stars = 0; }
    state.contracts = makeContracts(q.to); state.phase = 'choose'; state.target = q.to;
  }
  refreshRoute(); syncPanels();
}
// Camera occlusion: sample 9 points eye->player, pull in before any collider.
function updateCamera() {
  const p = state.player, cam = state.camera;
  const walkScale = p.onScooter ? 1 : 0.62;
  let dist = cam.dist * walkScale;
  for (let i = 1; i <= 9; i++) {
    const f = i / 9;
    const x = p.x - Math.sin(cam.yaw) * dist * f, z = p.z - Math.cos(cam.yaw) * dist * f;
    const y = 7 + (cam.height * walkScale - 7) * f;
    const hit = COLLIDERS.some(c => c.h > y && Math.hypot(x - c.x, z - c.z) < c.r);
    if (hit) { dist = Math.max(9, dist * (i - 1) / 9); break; }
  }
  cam.effectiveDist = dist;
  cam.effectiveHeight = cam.height * walkScale * (dist / (cam.dist * walkScale) * 0.6 + 0.4);
}
function setupShot(name) {
  const p = state.player;
  const set = (x, z, heading, speed, scooter, target, phase, extra) => {
    Object.assign(p, { x, z, heading, speed, onScooter: scooter });
    state.camera = { yaw: heading, dist: TUNING.cameraDist, height: TUNING.cameraHeight };
    state.target = target; state.phase = phase; Object.assign(state, extra || {});
  };
  if (name === '1' || name === 'cover') {          // ride the coast road to the lighthouse
    state.quest = contractFor(LANDMARKS[2], LANDMARKS[0], TIERS[2]);
    set(6, 252, 0.06, 24, true, LANDMARKS[0], 'deliver', { coins: 340, stars: 9, delivered: 19, battery: 76, combo: 3 });
    state.camera.dist = 30; state.camera.height = 16.5;
  } else if (name === '2' || name === 'choose') {  // three-choice contracts at the ferris wheel
    state.contracts = makeContracts(LANDMARKS[1]);
    state.quest = state.contracts[1];
    set(216, 125, 1.64, 0, true, LANDMARKS[1], 'choose', { coins: 515, stars: 14, delivered: 28, battery: 64, combo: 4 });
  } else if (name === '3' || name === 'harbor') {  // on foot at Sun Castle, charging kiosk
    state.quest = contractFor(LANDMARKS[1], LANDMARKS[10], TIERS[2]);
    set(-173, -100, -2.55, 7, false, LANDMARKS[10], 'deliver', { coins: 690, stars: 21, delivered: 43, battery: 38, combo: 2 });
    state.camera.dist = 34; state.camera.height = 19;
  } else if (name === '4' || name === 'map') {     // full island map over the live world
    state.quest = contractFor(LANDMARKS[2], LANDMARKS[11], TIERS[2]);
    set(40, 90, 2.6, 14, true, LANDMARKS[11], 'deliver', { coins: 890, stars: 33, delivered: 67, battery: 58, combo: 6 });
    state.showMap = true;
    for (const id of ['quest', 'stats', 'cards', 'help', 'wall']) document.getElementById(id).style.display = 'none';
  } else if (name === '5' || name === 'summit') {  // volcano horizon ride
    state.quest = contractFor(LANDMARKS[9], LANDMARKS[11], TIERS[1]);
    set(150, -205, 1.35, 22, true, LANDMARKS[11], 'deliver', { coins: 760, stars: 27, delivered: 55, battery: 52, combo: 5 });
  }
  refreshRoute(); updateCamera(); syncPanels();
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  state.time += dt;
  const p = state.player;
  if (!shot) {
    const turn = (keys['a'] || keys['arrowleft'] ? 1 : 0) - (keys['d'] || keys['arrowright'] ? 1 : 0);
    const turnRate = p.onScooter ? 2.75 / (1 + Math.abs(p.speed) / 18) : 2.75;
    p.heading += turn * dt * turnRate;
    const fwd = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
    state.boosting = p.onScooter && !!keys['shift'] && fwd > 0 && state.battery > 0;
    const top = p.onScooter ? (state.boosting ? TUNING.boostSpeed : TUNING.rideSpeed)
                            : (keys['shift'] ? TUNING.sprintSpeed : TUNING.walkSpeed);
    p.speed += (fwd * top - p.speed) * Math.min(1, dt * (p.onScooter ? 1.8 : 6));
    p.x += Math.sin(p.heading) * p.speed * dt;
    p.z += Math.cos(p.heading) * p.speed * dt;
    const d = Math.hypot(p.x, p.z);
    if (d > ISLAND.radius - 8) { p.x *= (ISLAND.radius - 8) / d; p.z *= (ISLAND.radius - 8) / d; }
    for (const c of COLLIDERS) {           // push out of houses/landmarks
      const dx = p.x - c.x, dz = p.z - c.z, dd = Math.hypot(dx, dz);
      if (dd > 0.01 && dd < c.r * 0.55) { p.x = c.x + dx / dd * c.r * 0.55; p.z = c.z + dz / dd * c.r * 0.55; }
    }
    // Battery curves: ride -1.15/s, boost -8/s, walk +1.4/s, kiosk +26/s.
    state.charging = LANDMARKS.some(l => Math.hypot(p.x - l.x, p.z - l.z) < 30);
    if (state.charging) state.battery += TUNING.stationCharge * dt;
    else if (state.boosting) state.battery -= TUNING.boostDrain * dt;
    else if (p.onScooter && Math.abs(p.speed) > 2) state.battery -= TUNING.rideDrain * dt;
    else if (!p.onScooter) state.battery += TUNING.walkCharge * dt;
    state.battery = Math.max(0, Math.min(100, state.battery));
    if (state.battery <= 0 && p.onScooter) { p.onScooter = false; toast('Battery empty — walk (+1.4/s) or find a kiosk ⚡'); }
    if (state.comboTimer > 0) { state.comboTimer -= dt; if (state.comboTimer <= 0) state.combo = 0; }
    state.camera.yaw += (p.heading - state.camera.yaw) * Math.min(1, dt * 2.2);
    p.hop = Math.max(0, p.hop - dt * 7);
    for (const s of STARS) if (!s.taken && Math.hypot(p.x - s.x, p.z - s.z) < 9) {
      s.taken = true; toast('★ Star found!'); syncPanels();
    }
    state.routeTimer -= dt;
    if (state.routeTimer <= 0) { refreshRoute(); state.routeTimer = 0.6; }
  }
  updateCamera();
  renderScene(state, state.time);
  drawHud(state);
  requestAnimationFrame(frame);
}
if (shot) setupShot(shot); else { refreshRoute(); syncPanels(); }
requestAnimationFrame(frame);
