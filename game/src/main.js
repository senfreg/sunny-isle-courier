// Game loop and controls: walk or ride anywhere on the island, deliver parcels.
const shot = new URLSearchParams(location.search).get('shot');
const state = {
  player: { x: -38, z: 118, heading: 0.5, speed: 0, onScooter: true, hop: 0 },
  camera: { yaw: 0.5, dist: 34, height: 17 },
  quest: makeQuest(0), target: null,
  coins: 120, stars: 6, delivered: 3, battery: 82, routeBoost: 1,
  showMap: false, time: 0,
};
state.target = state.quest.to;
const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'e') toggleScooter();
  if (e.key.toLowerCase() === 'f') interact();
  if (e.key.toLowerCase() === 'm') state.showMap = !state.showMap;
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
document.querySelectorAll('#cards button').forEach(b =>
  b.addEventListener('click', () => toast(applyRouteChoice(state, b.dataset.choice))));
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1900);
}
function toggleScooter() {
  state.player.onScooter = !state.player.onScooter;
  toast(state.player.onScooter ? 'Scooter on — ride anywhere!' : 'On foot — explore!');
}
function interact() {
  const p = state.player, q = state.quest;
  const near = Math.hypot(p.x - state.target.x, p.z - state.target.z) < 26;
  if (!near) { toast('Follow the golden route 🚩'); return; }
  if (!q.picked) {
    q.picked = true; state.target = q.to;
    toast(`Picked up the ${q.parcel}!`);
  } else {
    state.coins += q.reward; state.delivered++; state.stars += 2;
    toast(`Delivered! +💰${q.reward}`);
    state.quest = makeQuest(q.index + 1); state.quest.picked = false;
    state.target = state.quest.from;
  }
  syncPanels();
}
function syncPanels() {
  document.getElementById('quest').innerHTML =
    `<b>QUEST ${state.delivered + 1}/96</b><br>` + questText(state.quest);
  document.getElementById('stats').innerHTML =
    `$ ${state.coins} coins<br>★ ${state.stars}/48 stars<br>▣ ${state.delivered} delivered`;
}
function setupShot(name) {
  const p = state.player;
  if (name === 'cover') {          // mid-ride toward the lighthouse, island spread ahead
    Object.assign(p, { x: -88, z: 62, heading: -0.57, speed: 13, onScooter: true });
    state.camera = { yaw: -0.57, dist: 48, height: 30 };
    state.quest = makeQuest(0); state.quest.to = LANDMARKS[0]; state.target = LANDMARKS[0];
    Object.assign(state, { coins: 340, stars: 18, delivered: 11, battery: 76 });
  } else if (name === 'map') {     // full island map over the live world
    Object.assign(p, { x: 6, z: 30, heading: 0.2, speed: 9, onScooter: true });
    state.camera = { yaw: 0.2, dist: 40, height: 22 };
    state.showMap = true;
    for (const id of ['quest','stats','cards','help']) document.getElementById(id).style.display = 'none';
  } else if (name === 'harbor') {  // on foot delivering at the ferris wheel
    Object.assign(p, { x: -58, z: 88, heading: -0.85, speed: 4, onScooter: false });
    state.camera = { yaw: -0.85, dist: 40, height: 23 };
    state.quest = makeQuest(2); state.quest.picked = true; state.target = LANDMARKS[1];
    Object.assign(state, { coins: 515, stars: 27, delivered: 23, battery: 64 });
  } else if (name === 'summit') {  // summit ride, castle + observatory + volcano horizon
    Object.assign(p, { x: 38, z: -62, heading: 1.82, speed: 15, onScooter: true });
    state.camera = { yaw: 1.82, dist: 46, height: 26 };
    state.quest = makeQuest(5); state.quest.picked = true; state.quest.to = LANDMARKS[10]; state.target = LANDMARKS[10];
    Object.assign(state, { coins: 890, stars: 41, delivered: 47, battery: 58 });
  }
  syncPanels();
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  state.time += dt;
  const p = state.player;
  if (!shot) {
    const turn = (keys['a'] || keys['arrowleft'] ? 1 : 0) - (keys['d'] || keys['arrowright'] ? 1 : 0);
    p.heading += turn * dt * 1.9;
    const fwd = (keys['w'] || keys['arrowup'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] ? 1 : 0);
    const top = (p.onScooter ? 30 : 11) * (keys['shift'] ? 1.45 : 1) * state.routeBoost;
    p.speed += (fwd * top - p.speed) * Math.min(1, dt * 2.4);
    p.x += Math.sin(p.heading) * p.speed * dt;
    p.z += Math.cos(p.heading) * p.speed * dt;
    const d = Math.hypot(p.x, p.z);
    if (d > ISLAND.radius - 6) { p.x *= (ISLAND.radius - 6) / d; p.z *= (ISLAND.radius - 6) / d; }
    if (p.onScooter && Math.abs(p.speed) > 2) state.battery = Math.max(0, state.battery - dt * 0.55);
    if (state.battery <= 0 && p.onScooter) { p.onScooter = false; toast('Battery empty — walk or pick Coast Road!'); }
    state.camera.yaw += (p.heading - state.camera.yaw) * Math.min(1, dt * 1.6);
    p.hop = Math.max(0, p.hop - dt * 7);
    for (const s of STARS) if (!s.taken && Math.hypot(p.x - s.x, p.z - s.z) < 7) {
      s.taken = true; state.stars++; toast('Star found!'); syncPanels();
    }
  }
  renderScene(state, state.time);
  drawHud(state);
  requestAnimationFrame(frame);
}
if (shot) setupShot(shot); else syncPanels();
requestAnimationFrame(frame);
