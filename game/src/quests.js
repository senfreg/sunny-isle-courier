// Delivery quests: parcel chain across districts with route-choice decisions.
const PARCEL_NAMES = ['birthday cake','surfboard','hot soup','telescope','wedding flowers',
  'robot puppy','treasure map','giant melon','violin','snow globe','kite','cheese wheel'];
function makeQuest(index) {
  const from = LANDMARKS[index % LANDMARKS.length];
  const to = LANDMARKS[(index * 5 + 3) % LANDMARKS.length];
  return { index, from, to, parcel: PARCEL_NAMES[index % PARCEL_NAMES.length],
           reward: 40 + (index % 5) * 15, picked: index === 0 };
}
function questText(q) {
  return q.picked
    ? `DELIVER the <b>${q.parcel}</b><br>to <b>${q.to.name}</b><br>reward ${q.reward} · press F on arrival`
    : `PICK UP the <b>${q.parcel}</b><br>at <b>${q.from.name}</b><br>then ride to ${q.to.name}`;
}
function applyRouteChoice(state, key) {
  const r = ROUTE_CHOICES[key];
  state.battery = Math.max(0, Math.min(100, state.battery + r.battery));
  state.coins += r.coins; state.stars += r.stars; state.routeBoost = r.speed;
  return `${r.label}! ${r.coins ? '+' + r.coins + ' coins ' : ''}${r.stars ? '+' + r.stars + ' stars ' : ''}${r.battery >= 0 ? '+' : ''}${r.battery} battery`;
}
