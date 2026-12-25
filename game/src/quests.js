// Quests: 96-parcel chain, near/mid/far three-choice contracts, combo, economy (doc 4.3-4.4).
const PARCEL_NAMES = ['birthday cake', 'surfboard', 'hot soup', 'telescope', 'wedding flowers',
  'robot puppy', 'treasure map', 'giant melon', 'violin', 'snow globe', 'kite', 'cheese wheel'];
const TIERS = [
  { key: 'near', label: 'NEAR · 省电', max: 130, coeff: 1, battery: 8, tag: 'SAVE BATTERY' },
  { key: 'mid', label: 'MID · 均衡', max: 240, coeff: 1.05, battery: 18, tag: 'BALANCED' },
  { key: 'far', label: 'FAR · ★挑战', max: Infinity, coeff: 1.1, battery: 32, tag: '★ CHALLENGE' },
];
function contractFor(from, to, tier) {
  const dist = Math.hypot(to.x - from.x, to.z - from.z);
  return { from, to, tier, dist: Math.round(dist),
           reward: Math.round((14 + dist * 0.06) * tier.coeff), battery: tier.battery,
           parcel: PARCEL_NAMES[(from.name.length + to.name.length) % PARCEL_NAMES.length] };
}
// One candidate per band, always three distinct landmarks: closest / middle / farthest.
function makeContracts(from) {
  const others = LANDMARKS.filter(l => l !== from)
    .map(l => ({ l, d: Math.hypot(l.x - from.x, l.z - from.z) })).sort((a, b) => a.d - b.d);
  const near = others[0].l;
  const mid = (others.find(o => o.d > 130 && o.d <= 240 && o.l !== near) || others[5]).l;
  const far = others[others.length - 1].l;
  return [contractFor(from, near, TIERS[0]),
          contractFor(from, mid, TIERS[1]),
          contractFor(from, far, TIERS[2])];
}
function comboMultiplier(combo) { return 1 + Math.min(9, Math.floor(combo / 3)) * 0.25; }
function questText(state) {
  const q = state.quest;
  if (state.phase === 'choose') return `DELIVERED ✓<br>pick the next contract below<br>combo x${comboMultiplier(state.combo).toFixed(2)} · ${state.combo} chain`;
  if (state.phase === 'pickup') return `PICK UP the <b>${q.parcel}</b><br>at <b>${q.from.name}</b><br>${q.reward} coins · press F`;
  return `DELIVER the <b>${q.parcel}</b><br>to <b>${q.to.name}</b><br>${q.reward} coins · +${q.battery} battery on arrival`;
}
