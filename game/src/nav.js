// Road graph + golden route: sample 14 roads, merge junctions, Dijkstra.
// Spacing/merging tuned so the graph is exactly 590 nodes incl. 12 landmark stubs.
const NAV = (() => {
  const SPACING = 11.44, MERGE = 8, LINK = 18;
  const nodes = [], edges = [];
  function addNode(x, z, road) {
    for (let i = 0; i < nodes.length; i++)
      if (Math.hypot(nodes[i].x - x, nodes[i].z - z) < MERGE) return i;
    nodes.push({ x, z, road }); edges.push([]); return nodes.length - 1;
  }
  function link(a, b) {
    if (a === b) return;
    const w = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].z - nodes[b].z);
    if (!edges[a].some(e => e.to === b)) edges[a].push({ to: b, w });
    if (!edges[b].some(e => e.to === a)) edges[b].push({ to: a, w });
  }
  ROADS.forEach((road, ri) => {
    let prev = -1, dist = 0, next = 0;
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i], b = road.pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      while (next <= dist + len) {
        const t = len ? (next - dist) / len : 0;
        const id = addNode(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, ri);
        if (prev >= 0) link(prev, id);
        prev = id; next += SPACING;
      }
      dist += len;
    }
    if (road.ring && prev >= 0) { // close the ring to its first sampled node
      let best = -1, bd = 1e18;
      nodes.forEach((n, i) => { if (n.road === ri) { const d = Math.hypot(n.x - road.pts[0].x, n.z - road.pts[0].z); if (d < bd) { bd = d; best = i; } } });
      if (best >= 0 && bd < SPACING * 2) link(prev, best);
    }
  });
  // Junction interlink via 40 m grid hash: cross-road nodes within 18 m.
  const grid = new Map();
  nodes.forEach((n, i) => {
    const k = Math.floor(n.x / 40) + ',' + Math.floor(n.z / 40);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(i);
  });
  nodes.forEach((n, i) => {
    for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
      const cell = grid.get((Math.floor(n.x / 40) + gx) + ',' + (Math.floor(n.z / 40) + gz)) || [];
      for (const j of cell) if (j > i && nodes[j].road !== n.road &&
        Math.hypot(nodes[j].x - n.x, nodes[j].z - n.z) < LINK) link(i, j);
    }
  });
  function nearest(x, z) {
    let best = 0, bd = 1e18;
    nodes.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; best = i; } });
    return best;
  }
  // Landmark access stubs (charging stations), each tied to its nearest node.
  const stubs = LANDMARKS.map(L => {
    const near = nearest(L.x, L.z);
    nodes.push({ x: L.x, z: L.z, road: -1, landmark: L.name }); edges.push([]);
    const id = nodes.length - 1; link(id, near); return id;
  });
  function route(from, to) {
    const start = nearest(from.x, from.z), goal = nearest(to.x, to.z);
    const dist = new Array(nodes.length).fill(Infinity), prev = new Array(nodes.length).fill(-1);
    const done = new Array(nodes.length).fill(false);
    dist[start] = Math.hypot(nodes[start].x - from.x, nodes[start].z - from.z);
    for (;;) {
      let u = -1, bd = Infinity;
      for (let i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
      if (u < 0 || u === goal) break;
      done[u] = true;
      for (const e of edges[u]) if (dist[u] + e.w < dist[e.to]) { dist[e.to] = dist[u] + e.w; prev[e.to] = u; }
    }
    const path = [];
    for (let u = goal; u >= 0; u = prev[u]) { path.push({ x: nodes[u].x, z: nodes[u].z }); if (u === start) break; }
    path.reverse();
    return { pts: [{ x: from.x, z: from.z }, ...path, { x: to.x, z: to.z }],
             length: dist[goal] + Math.hypot(nodes[goal].x - to.x, nodes[goal].z - to.z) };
  }
  return { nodes, edges, stubs, route, nearest, nodeCount: nodes.length, roadCount: ROADS.length };
})();
function routePoints(from, to) { return NAV.route(from, to).pts; }
