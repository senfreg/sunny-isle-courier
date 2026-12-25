// Hand-written WebGL renderer: coloured boxes, prisms and discs, no libraries, offline.
const gl = document.getElementById('gl').getContext('webgl');
const VS = `attribute vec3 p; attribute vec3 c; uniform mat4 m; varying vec3 v; varying vec3 w;
void main(){ v=c; w=p; gl_Position=m*vec4(p,1.0); }`;
const FS = `precision mediump float; varying vec3 v; varying vec3 w;
uniform vec3 cam; uniform vec3 fog;
void main(){ float d=distance(cam,w); float f=smoothstep(380.0,1080.0,d);
gl_FragColor=vec4(mix(v,fog,f),1.0); }`;
function shader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
const prog = gl.createProgram();
gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
gl.linkProgram(prog); gl.useProgram(prog);
const buf = gl.createBuffer();
const locP = gl.getAttribLocation(prog, 'p'), locC = gl.getAttribLocation(prog, 'c');
const locM = gl.getUniformLocation(prog, 'm');
const locCam = gl.getUniformLocation(prog, 'cam'), locFog = gl.getUniformLocation(prog, 'fog');
function hex(h) { return [parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255]; }
function shade(c, f) { return [c[0]*f, c[1]*f, c[2]*f]; }
let verts = [];
function tri(a, b, c, col) { for (const v of [a,b,c]) verts.push(v[0], v[1], v[2], col[0], col[1], col[2]); }
function quad(a, b, c, d, col) { tri(a,b,c,col); tri(a,c,d,col); }
// Axis-aligned or yaw-rotated box centred at (x, baseY+h/2, z).
function box(x, y, z, w, h, d, color, yaw = 0) {
  const c = hex(color), cs = Math.cos(yaw), sn = Math.sin(yaw);
  const P = (dx, dy, dz) => [x + dx*cs - dz*sn, y + dy, z + dx*sn + dz*cs];
  const x0=-w/2,x1=w/2,z0=-d/2,z1=d/2;
  quad(P(x0,h,z1),P(x1,h,z1),P(x1,h,z0),P(x0,h,z0), shade(c,1.08));      // top
  quad(P(x0,0,z1),P(x1,0,z1),P(x1,h,z1),P(x0,h,z1), shade(c,0.92));      // front
  quad(P(x1,0,z0),P(x0,0,z0),P(x0,h,z0),P(x1,h,z0), shade(c,0.72));      // back
  quad(P(x0,0,z0),P(x0,0,z1),P(x0,h,z1),P(x0,h,z0), shade(c,0.82));      // left
  quad(P(x1,0,z1),P(x1,0,z0),P(x1,h,z0),P(x1,h,z1), shade(c,0.78));      // right
}
function prism(x, y, z, w, h, d, color, yaw = 0) { // roof prism, ridge along z
  const c = hex(color), cs = Math.cos(yaw), sn = Math.sin(yaw);
  const P = (dx, dy, dz) => [x + dx*cs - dz*sn, y + dy, z + dx*sn + dz*cs];
  quad(P(-w/2,0,d/2),P(0,h,d/2),P(0,h,-d/2),P(-w/2,0,-d/2), shade(c,0.95));
  quad(P(0,h,d/2),P(w/2,0,d/2),P(w/2,0,-d/2),P(0,h,-d/2), shade(c,0.78));
  tri(P(-w/2,0,d/2),P(w/2,0,d/2),P(0,h,d/2), shade(c,1.02));
  tri(P(w/2,0,-d/2),P(-w/2,0,-d/2),P(0,h,-d/2), shade(c,0.7));
}
function disc(x, y, z, r, color, seg = 36) {
  const c = hex(color);
  for (let i = 0; i < seg; i++) {
    const a = i/seg*Math.PI*2, b = (i+1)/seg*Math.PI*2;
    tri([x,y,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r], c);
  }
}
function cone(x, y, z, r, h, color, seg = 14) {
  const c = hex(color);
  for (let i = 0; i < seg; i++) {
    const a = i/seg*Math.PI*2, b = (i+1)/seg*Math.PI*2;
    tri([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x,y+h,z],
        shade(c, 0.8 + 0.25*Math.abs(Math.sin(a))));
  }
}
function perspective(fov, asp, near, far) {
  const f = 1/Math.tan(fov/2), m = new Float32Array(16);
  m[0]=f/asp; m[5]=f; m[10]=(far+near)/(near-far); m[11]=-1; m[14]=2*far*near/(near-far);
  return m;
}
function lookAt(e, t) {
  let zx=e[0]-t[0], zy=e[1]-t[1], zz=e[2]-t[2];
  let l=Math.hypot(zx,zy,zz); zx/=l; zy/=l; zz/=l;
  let xx=zz, xy=0, xz=-zx; l=Math.hypot(xx,xy,xz)||1; xx/=l; xz/=l;
  const yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx;
  const m=new Float32Array(16);
  m[0]=xx;m[1]=yx;m[2]=zx;m[4]=xy;m[5]=yy;m[6]=zy;m[8]=xz;m[9]=yz;m[10]=zz;
  m[12]=-(xx*e[0]+xy*e[1]+xz*e[2]); m[13]=-(yx*e[0]+yy*e[1]+yz*e[2]); m[14]=-(zx*e[0]+zy*e[1]+zz*e[2]); m[15]=1;
  return m;
}
function mul(a, b) {
  const o=new Float32Array(16);
  for (let c=0;c<4;c++) for (let r=0;r<4;r++)
    o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  return o;
}
function drawLandmark(L, t) {
  const y = terrainHeight(L.x, L.z), h = L.h;
  if (L.kind === 'lighthouse') {
    for (let i=0;i<5;i++) box(L.x, y+i*h/5, L.z, 9-i, h/5, 9-i, i%2?'#ffffff':'#e63946');
    box(L.x, y+h, L.z, 6, 5, 6, '#ffd60a'); cone(L.x, y+h+5, L.z, 5, 6, '#08375f');
  } else if (L.kind === 'ferris') {
    box(L.x,y,L.z-14,3.4,h*0.72,3.4,'#4361ee'); box(L.x,y,L.z+14,3.4,h*0.72,3.4,'#4361ee');
    for (let i=0;i<12;i++){ const a=t*0.25+i/12*Math.PI*2;
      box(L.x, y+h*0.68+Math.sin(a)*24, L.z+Math.cos(a)*24, 7,7,7,
          ['#ff5d8f','#ffd60a','#2ec4b6','#ff9f1c'][i%4]); }
    box(L.x,y+h*0.68-3,L.z,8,8,8,'#ffffff');
  } else if (L.kind === 'clock') {
    box(L.x,y,L.z,11,h,11,'#f4a261'); prism(L.x,y+h,L.z,14,9,14,'#264653');
    box(L.x,y+h-11,L.z+5.8,8,8,0.8,'#ffffff'); box(L.x,y+h-8,L.z+6.4,1,5,0.5,'#08375f');
    box(L.x+2,y+h-10,L.z+6.4,4,1,0.5,'#08375f');
  } else if (L.kind === 'market') {
    for (let i=0;i<6;i++){ const x=L.x-20+i*8;
      box(x,y,L.z,7,7,9,'#fff3d6'); prism(x,y+7,L.z,9,4,11,['#e63946','#ff9f1c','#2a9d8f'][i%3]); }
    box(L.x,y+13,L.z,34,4,2,'#ffd60a');
  } else if (L.kind === 'palms') {
    for (let i=0;i<7;i++) drawTree(L.x-24+i*8, L.z+((i%3)-1)*7, 1.7, true);
    box(L.x,y+15,L.z,30,3,3,'#ff9f1c');
  } else if (L.kind === 'bridge') {
    for (let i=0;i<9;i++){ const x=L.x-32+i*8, yy=y+6+Math.sin(i/8*Math.PI)*7;
      box(x,yy,L.z,8.4,2,10,'#e76f51'); box(x,yy+2,L.z-5,1.4,5,1.4,'#ffd60a'); box(x,yy+2,L.z+5,1.4,5,1.4,'#ffd60a'); }
  } else if (L.kind === 'windmill') {
    cone(L.x,y,L.z,9,h,'#fefae0',10); cone(L.x,y+h,L.z,8,8,'#bc6c25',10);
    for (let i=0;i<4;i++){ const a=t*0.7+i*Math.PI/2;
      box(L.x+Math.cos(a)*10, y+h-2+Math.sin(a)*10, L.z+7, 13,3,0.8,'#ffffff',0); }
  } else if (L.kind === 'tree') {
    box(L.x,y,L.z,7,h*0.55,7,'#7f4f24');
    cone(L.x,y+h*0.4,L.z,20,h*0.45,'#2a9d4f',12); cone(L.x,y+h*0.68,L.z,14,h*0.4,'#38b000',12);
    for (let i=0;i<10;i++) box(L.x+Math.sin(i*2.4)*13, y+h*0.55+(i%4)*4, L.z+Math.cos(i*2.4)*13, 2.4,2.4,2.4,'#ff5d8f');
  } else if (L.kind === 'falls') {
    box(L.x-9,y,L.z,8,h,10,'#6c757d'); box(L.x+9,y,L.z,8,h,10,'#6c757d');
    box(L.x,y+2,L.z+3,9,h-2,2,'#4cc9f0'); disc(L.x,y+1,L.z+14,13,'#90e0ef',24);
  } else if (L.kind === 'dome') {
    box(L.x,y,L.z,18,h*0.55,18,'#e0fbfc'); cone(L.x,y+h*0.55,L.z,13,h*0.45,'#4361ee',16);
    box(L.x+8,y+h*0.8,L.z,16,3,3,'#ffd60a');
  } else if (L.kind === 'castle') {
    box(L.x,y,L.z,30,h*0.55,22,'#ffe5ec');
    for (const dx of [-16,16]) for (const dz of [-12,12]) {
      box(L.x+dx,y,L.z+dz,9,h*0.85,9,'#ffc8dd'); cone(L.x+dx,y+h*0.85,L.z+dz,7,11,'#9b5de5',10); }
    box(L.x,y+h*0.55,L.z,12,h*0.4,12,'#fff0f6'); cone(L.x,y+h*0.95,L.z,9,12,'#e63946',10);
  } else if (L.kind === 'volcano') {
    cone(L.x,y-4,L.z,72,h,'#6d6875',18); cone(L.x,y+h-16,L.z,24,18,'#e63946',14);
    box(L.x,y+h-2,L.z+8,5,16,3,'#ff9f1c');
  }
}
function drawTree(x, z, s, palm) {
  const y = terrainHeight(x, z);
  box(x, y, z, 1.4*s, (palm?10:6)*s, 1.4*s, '#7f4f24');
  if (palm) for (let i=0;i<6;i++){ const a=i/6*Math.PI*2;
    box(x+Math.cos(a)*4.5*s, y+10*s, z+Math.sin(a)*4.5*s, 8*s, 0.8*s, 2.2*s, '#2a9d4f', -a); }
  else cone(x, y+5*s, z, 5*s, 9*s, '#2a9d4f', 9);
}
function drawCourier(p, t) {
  // Giant hero in the foreground: scooter, rider, helmet, parcel backpack.
  const y = terrainHeight(p.x, p.z) + (p.hop || 0), yaw = -p.heading;
  const cs = Math.cos(yaw), sn = Math.sin(yaw);
  const at = (dx, dz) => [p.x + dx*cs - dz*sn, p.z + dx*sn + dz*cs];
  if (p.onScooter) {
    let [x,z] = at(0, 0); box(x, y+1.1, z, 2.6, 1.5, 7.6, '#e63946', yaw);
    [x,z] = at(0, 3.4); box(x, y+0.4, z, 2.8, 2.8, 1.2, '#212529', yaw);
    [x,z] = at(0, -3.4); box(x, y+0.4, z, 2.8, 2.8, 1.2, '#212529', yaw);
    [x,z] = at(0, 3.0); box(x, y+2.4, z, 3.6, 3.4, 0.7, '#caf0f8', yaw);
    [x,z] = at(0, -4.2); box(x, y+3.2, z, 4.4, 4.2, 3.6, '#ffb703', yaw); // parcel box
    [x,z] = at(0, -4.2); box(x, y+5.2, z, 4.6, 0.7, 3.8, '#e63946', yaw);
  }
  const bob = Math.sin(t * (p.speed > 1 ? 9 : 2)) * 0.18;
  const base = y + (p.onScooter ? 2.6 : 0) + bob;
  let [x,z] = at(-1.1, 0); box(x, base, z, 1.3, 4.6, 1.5, '#264653', yaw);
  [x,z] = at(1.1, 0); box(x, base, z, 1.3, 4.6, 1.5, '#264653', yaw);
  [x,z] = at(0, 0); box(x, base+4.4, z, 4.4, 5.2, 2.6, '#ff9f1c', yaw);       // jacket
  [x,z] = at(0, -1.9); box(x, base+5.4, z, 3.9, 3.9, 1.5, '#ffd60a', yaw);   // backpack
  [x,z] = at(-3.0, 0.8); box(x, base+4.8, z, 1.3, 4.8, 1.3, '#ff9f1c', yaw);
  [x,z] = at(3.0, 0.8); box(x, base+4.8, z, 1.3, 4.8, 1.3, '#ff9f1c', yaw);
  [x,z] = at(0, 0); box(x, base+9.6, z, 3.7, 3.7, 3.7, '#ffcf9f', yaw);      // head
  [x,z] = at(0, -0.2); box(x, base+12.2, z, 4.5, 2.2, 4.5, '#e63946', yaw);  // helmet
  [x,z] = at(0, 2.0); box(x, base+11.4, z, 4.0, 1.0, 0.6, '#08375f', yaw);   // visor
}
function ribbon(pts, width, colors, lift) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z); if (len < 0.5) continue;
    box((a.x + b.x) / 2, lift, (a.z + b.z) / 2, width, 0.5, len + width * 0.7,
        colors[i % colors.length], -Math.atan2(b.x - a.x, b.z - a.z));
  }
}
function renderScene(state, t) {
  const cv = gl.canvas, dpr = Math.min(devicePixelRatio || 1, 1.6);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  gl.viewport(0, 0, cv.width, cv.height);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.87, 0.95, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  verts = [];
  disc(0, ISLAND.seaLevel, 0, 980, '#1c86a8', 56);                 // sea
  disc(0, -0.7, 0, ISLAND.radius + 34, '#7fd4e8', 56);             // shallows
  disc(0, 0, 0, ISLAND.radius + 16, '#ffe8a3', 56);                // beach
  disc(0, 0.06, 0, ISLAND.radius, '#74c74b', 56);                  // island ground
  for (const d of DISTRICTS) disc(d.x, 0.12, d.z, d.r * 0.58, d.ground, 40); // district tint
  // 14 roads: dark asphalt, white shoulders implied by width, yellow dashes.
  for (const road of ROADS) {
    ribbon(road.pts, road.width, ['#59626f'], 0.3);
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i], b = road.pts[i + 1], len = Math.hypot(b.x - a.x, b.z - a.z);
      const n = Math.floor(len / 22);
      for (let k = 0; k < n; k++) {
        const f = (k + 0.5) / Math.max(1, n);
        box(a.x + (b.x - a.x) * f, 0.62, a.z + (b.z - a.z) * f, 1.1, 0.35, 7, '#ffd166',
            -Math.atan2(b.x - a.x, b.z - a.z));
      }
    }
  }
  // Golden shortest-route ribbon (same polyline the minimap draws).
  if (state.route && state.route.pts.length > 1) ribbon(state.route.pts, 3.6, ['#ffb020', '#ff6b35'], 1.15);
  // Target: 90 m cyan beacon + gold ground ring, readable across the island.
  disc(state.target.x, 0.8, state.target.z, 17, '#ffb020', 32);
  disc(state.target.x, 0.95, state.target.z, 12, '#19c3e6', 32);
  box(state.target.x, 0, state.target.z, 4.2, 90, 4.2, '#19c3e6');
  box(state.target.x, 90, state.target.z, 12, 12, 12, '#ffb020', t);
  for (const hs of HOUSES) {
    box(hs.x, 0, hs.z, hs.w, hs.h, hs.w, hs.wall, hs.rot);
    prism(hs.x, hs.h, hs.z, hs.w + 2.4, hs.h * 0.42, hs.w + 2.4, hs.roof, hs.rot);
    box(hs.x, hs.h * 0.32, hs.z + hs.w / 2 + 0.3, 3, 3.6, 0.5, '#4cc9f0', hs.rot);
  }
  for (const tr of TREES) drawTree(tr.x, tr.z, tr.s, tr.palm);
  for (const L of LANDMARKS) {
    drawLandmark(L, t);
    box(L.x + 13, 0, L.z + 13, 7, 6, 7, '#ffb020');   // courier charging kiosk
    prism(L.x + 13, 6, L.z + 13, 9, 3.4, 9, '#e63946');
  }
  for (const s of STARS) if (!s.taken)
    box(s.x, 5 + Math.sin(t * 3 + s.x) * 1.1, s.z, 3.6, 3.6, 3.6, '#ffd60a', t * 2);
  for (let i = 0; i < 8; i++) {                        // sailboats
    const a = i * 0.83 + 0.4, x = Math.cos(a) * 492, z = Math.sin(a) * 492;
    box(x, 0.4, z, 22, 4, 8, '#ffffff', -a); box(x, 4, z, 2.6, 20, 2.6, '#7f4f24');
    prism(x, 8, z, 17, 15, 1, ['#ff5d8f', '#ffd60a', '#2ec4b6'][i % 3], -a);
  }
  for (let i = 0; i < 20; i++) {                       // block clouds
    const x = Math.sin(i * 2.7) * 520, z = Math.cos(i * 1.9) * 520, y = 130 + (i % 4) * 16;
    box(x, y, z, 56, 8, 22, '#ffffff'); box(x + 20, y + 6, z, 34, 8, 18, '#ffffff');
  }
  drawCourier(state.player, t);
  const p = state.player, cam = state.camera;
  const dist = cam.effectiveDist || cam.dist, height = cam.effectiveHeight || cam.height;
  const eye = [p.x - Math.sin(cam.yaw) * dist, height, p.z - Math.cos(cam.yaw) * dist];
  const look = [p.x + Math.sin(cam.yaw) * 18, 7, p.z + Math.cos(cam.yaw) * 18];
  const fovDeg = TUNING.fovStill + (TUNING.fovFast - TUNING.fovStill) *
    Math.min(1, Math.abs(p.speed) / TUNING.boostSpeed);
  const m = mul(perspective(fovDeg * Math.PI / 180, cv.width / cv.height, 0.5, 1800), lookAt(eye, look));
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(locP); gl.enableVertexAttribArray(locC);
  gl.vertexAttribPointer(locP, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(locC, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(locM, false, m);
  gl.uniform3fv(locCam, eye);
  gl.uniform3fv(locFog, hex(ISLAND.fog));
  gl.drawArrays(gl.TRIANGLES, 0, verts.length / 6);
}
