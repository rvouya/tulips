'use strict';
// A bunch of tulips made of "I love you". The 3D scene is drawn small and never shown:
// each letter on screen looks up the scene at its own centre and takes that colour,
// or stays off. Everything visible is letters.

const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, floor, ceil, round, PI } = Math;
const ease = x => (x = min(1, max(0, x)), x * x * (3 - 2 * x));
const mix = (a, b, k) => a + (b - a) * k;
const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const unit = v => { const l = hypot(...v); return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const bend = (a, b, c, s) => [0, 1, 2].map(i => (1 - s) ** 2 * a[i] + 2 * s * (1 - s) * b[i] + s * s * c[i]);
const random = seed => () => {            // mulberry32
  seed = seed + 0x6D2B79F5 | 0;
  let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
  x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
  return ((x ^ x >>> 14) >>> 0) / 4294967296;
};

// ---------------------------------------------------------------- timeline (seconds)
const SUN = 6, NOON = 7.4, DIM = 9, GONE = 10.6;
const CLOSER = 10.8, CLOSE = 13.2, SAY = 13.4, UNSAY = 17, BACK = 17.6, FREE = 19.8;
const sunshine = t => ease((t - SUN) / (NOON - SUN)) * (1 - ease((t - DIM) / (GONE - DIM)));

// ---------------------------------------------------------------- the bouquet
const TIE = [-.35, -1.75, 0], MID = [.42, 1.25], LIME = [.42, .60, .22];
const HEADS = [[-.90, 2.30], [-.05, 2.62], [.85, 2.58], [1.70, 2.20], [-1.3, 1.60], [-.38, 1.75], [.58, 1.75],
  [1.45, 1.50], [2.15, 1.15], [-.88, .85], [.05, .95], [.98, .72], [1.72, .42], [-.32, .12], [.55, -.05]].map(([x, y]) => {
  const dx = (x - MID[0]) / 2.25, dy = (y - MID[1]) / 2.25;   // a dome: middle ones lean out toward us
  return { at: [x, y, 1.35 * Math.sqrt(max(.04, 1 - dx * dx - dy * dy)) - .22 * dy], up: unit([dx * .75, .62 + .35 * dy, .52]) };
});
const FRONT = HEADS.length;
const apart = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const wrapped = ([x, y, z]) => {          // room for a flower in front of the back of the paper
  const h = y - TIE[1], r = .16 + 2.32 * (h / 4) ** .92;
  return z > .3 || (r > .95 && ((x - TIE[0] - .23 * h) / (r - .45)) ** 2 + (min(0, z) / (.7 * r - .60)) ** 2 < 1);
};
for (;;) {                                // the rest of the dome: always fill the emptiest spot, until none is left
  let best = null, gap = .60;
  for (let i = 0; i < 3000; i++) {
    const y = 1 - 1.3 * (i + .5) / 3000, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    const n = [r * cos(a), y, r * sin(a)], at = [.42 + 1.85 * n[0], .98 + 1.55 * n[1], n[2] * (n[2] < 0 ? 1.15 : 1.35)].map((x, k) => mix([.2, .6, 0][k], x, i % 3 ? 1 : .8));
    if (!wrapped(at)) continue;
    const d = min(...HEADS.map(h => apart(h.at, at)));
    if (d > gap) { gap = d; best = { at, up: unit([n[0] * .6, n[1] * .8 + .5, n[2] * (n[2] < 0 ? .15 : .8)]) }; }
  }
  if (!best) break;
  HEADS.push(best);
}
for (const h of HEADS) h.base = h.at.map((x, i) => x - h.up[i] * .5);
const N = HEADS.length;
const HUES = [[.93, .42, .47], [.95, .73, .20], [.66, .48, .86], [.95, .43, .17], [.95, .88, .68]];
const KIND = [4, 0, 1, 2, 1, 2, 4, 3, 0, 3, 0, 1, 3, 2, 1];
for (let i = FRONT; i < N; i++) {         // the colour whose nearest twin is farthest away
  const room = HUES.map((_, k) => min(...KIND.map((c, j) => c === k ? apart(HEADS[j].at, HEADS[i].at) : 9)));
  KIND.push(room.indexOf(max(...room)));
}
const rnd = random(15);
const ORDER = [...HEADS.keys()].sort((a, b) => HEADS[a].at[0] - HEADS[b].at[0]);
const FOOT = HEADS.map((_, i) => (ORDER.indexOf(i) - (N - 1) / 2) * 3.64 / (N - 1));
const TALL = HEADS.map(() => .45 + .5 * rnd()), WAKE = HEADS.map(() => .25 + .5 * rnd()), ROLL = HEADS.map(() => TAU * rnd());
const LEAVES = [[-1.5, .1, .5], [-.9, -.35, .9], [.2, -.6, 1.2], [1.2, -.45, 1.1], [2, -.55, .8], [2.4, .4, .3],
  [-1.75, 1.3, .2], [.9, -.3, 1], [1.9, 0, .9]];
const SPRIGS = [[-1.62, 1, .5], [-1.5, .45, .8], [-1, .22, 1], [-.85, -.28, 1.25], [.12, -.38, 1.5], [1.15, .02, 1.45],
  [1.62, -.32, .8], [2.15, .3, .9], [2.35, .62, .6], [.12, 2.15, .9], [1.1, 2, .9], [-1.45, 2.1, .3], [-.42, .75, .9]]
  .flatMap(([x, y, z]) => [[-.13, .06, 0], [.14, .10, .03], [.02, -.13, .06]].map(d => [x + d[0], y + d[1], z + d[2]]));

// Mesh under construction. A vertex is position, normal, colour, inside-darkening.
const FLOATS = 10, MOST = 150000, verts = new Float32Array(MOST * FLOATS), index = new Uint32Array(MOST * 6);
let vn = 0, ix = 0;
const V = { x: 0, y: 0, z: 0, r: 0, g: 0, b: 0, i: 1 };
const place = p => { V.x = p[0]; V.y = p[1]; V.z = p[2]; };
const paint = (c, k = 1) => { V.r = c[0] * k; V.g = c[1] * k; V.b = c[2] * k; };

function sheet(n, m, at) {                // at(u 0..1, v -1..1) fills V
  const b = vn, F = FLOATS;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    at(i / (n - 1), 2 * j / (m - 1) - 1);
    const o = vn++ * F;
    verts[o] = V.x; verts[o + 1] = V.y; verts[o + 2] = V.z;
    verts[o + 6] = V.r; verts[o + 7] = V.g; verts[o + 8] = V.b; verts[o + 9] = V.i;
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const o = (b + i * m + j) * F;
    const a0 = (b + max(i - 1, 0) * m + j) * F, a1 = (b + min(i + 1, n - 1) * m + j) * F;
    const b0 = (b + i * m + max(j - 1, 0)) * F, b1 = (b + i * m + min(j + 1, m - 1)) * F;
    const ax = verts[a1] - verts[a0], ay = verts[a1 + 1] - verts[a0 + 1], az = verts[a1 + 2] - verts[a0 + 2];
    const bx = verts[b1] - verts[b0], by = verts[b1 + 1] - verts[b0 + 1], bz = verts[b1 + 2] - verts[b0 + 2];
    let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
    const l = hypot(x, y, z);
    if (l > 1e-9) { x /= l; y /= l; z /= l; }
    else if (i) { x = verts[a0 + 3]; y = verts[a0 + 4]; z = verts[a0 + 5]; }   // a tip: all points meet
    else { x = 0; y = 0; z = 1; }
    verts[o + 3] = x; verts[o + 4] = y; verts[o + 5] = z;
  }
  quads(b, n, m);
}

function quads(b, n, m) {
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) {
    const a = b + i * m + j;
    index[ix++] = a; index[ix++] = a + 1; index[ix++] = a + m;
    index[ix++] = a + 1; index[ix++] = a + m + 1; index[ix++] = a + m;
  }
}

function tube(n, r, colour, path) {
  const b = vn, m = 8, pts = Array.from({ length: n }, (_, i) => path(i / (n - 1)));
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[max(i - 1, 0)], s = pts[min(i + 1, n - 1)];
    const d = [s[0] - q[0], s[1] - q[1], s[2] - q[2]], l = hypot(...d) || 1;
    d[0] /= l; d[1] /= l; d[2] /= l;
    const h = hypot(d[0], d[1]) || 1, x = [d[1] / h, -d[0] / h, 0], y = cross(x, d);
    for (let j = 0; j < m; j++) {
      const c = cos(j / (m - 1) * TAU), e = sin(j / (m - 1) * TAU);
      const nx = c * x[0] + e * y[0], ny = c * x[1] + e * y[1], nz = c * x[2] + e * y[2];
      verts.set([p[0] + r * nx, p[1] + r * ny, p[2] + r * nz, nx, ny, nz, ...colour, 1], vn++ * FLOATS);
    }
  }
  quads(b, n, m);
}

function ball(at, radii, tilt, colour, k) {
  const s = sin(tilt), c = cos(tilt);
  sheet(18, 28, (u, v) => {
    const a = (.01 + .98 * u) * PI, b = v * PI, f = 1 + .10 * cos(b * 5);
    const x = cos(a) * radii[0] * f, y = sin(a) * cos(b) * radii[1] * f;
    V.x = at[0] + x * c - y * s; V.y = at[1] + x * s + y * c; V.z = at[2] + sin(a) * sin(b) * radii[2] * f;
    paint(colour, k * (1 + .12 * cos(b * 5))); V.i = 1;
  });
}

// o: 0 a tight bud, .42 in bloom, 1 wide open in the sun
function tulip(base, up, size, o, hue, ripe, roll, rows, across) {
  const X = unit(cross([up[0], up[1], up[2]], [0, 0, 1]).map((x, i) => x + (i ? 0 : 1e-6))), Z = cross(X, up);
  const put = (x, y, z) => {
    V.x = base[0] + size * (x * X[0] + y * up[0] + z * Z[0]);
    V.y = base[1] + size * (x * X[1] + y * up[1] + z * Z[1]);
    V.z = base[2] + size * (x * X[2] + y * up[2] + z * Z[2]);
  };
  for (let i = 0; i < 6; i++) {
    const phi = roll + i * TAU / 6, inner = i % 2;
    sheet(rows, across, (u, v) => {
      const shut = .40 * sin(PI * (.04 + .86 * u)) ** .7;
      const wide = .43 * sin(PI / 2 * min(1, u * 1.7)) ** .7 + .20 * u ** 2.4;
      const r = mix(shut, wide, o) * (inner ? .88 : 1) * (1 + .07 * v * v) - .025 * Math.exp(-25 * v * v);
      const a = phi + v * .98 * (1 - u ** 2.6) ** .62;
      put(r * cos(a), u * (1.08 - .20 * o) + (inner ? .05 : 0), r * sin(a));
      const k = mix(.80, 1.12, u) * (.86 + .30 * abs(v) ** 3 + .30 * u ** 6), g = .55 * Math.exp(-u * 9);
      V.r = mix(LIME[0] * .8, mix(hue[0] * k, LIME[0], g), ripe);
      V.g = mix(LIME[1] * .8, mix(hue[1] * k, LIME[1], g), ripe);
      V.b = mix(LIME[2] * .8, mix(hue[2] * k, LIME[2], g), ripe);
      V.i = .42 + .40 * u;
    });
  }
  for (let i = 0; i < 6; i++) {           // stamens, seen when open
    const a = roll + i * TAU / 6;
    tube(3, .035 * size, [.75, .62, .12], s => { put(.1 * cos(a) * s, .5 * s, .1 * sin(a) * s); return [V.x, V.y, V.z]; });
  }
}

function build(t) {
  vn = ix = 0;
  const pull = ease((t - 1.25) / .55);
  for (let i = 0; i < N; i++) {
    const grow = ease((t - WAKE[i]) / .65);
    if (!grow) continue;
    const { base, up } = HEADS[i], foot = [FOOT[i], -3.05, 0], top = [FOOT[i], -3.05 + (2.8 + TALL[i]) * grow, 0];
    const low = [TIE[0] - .28 - .10 * FOOT[i], TIE[1] - 1.05, .1], knee = [TIE[0] + .05 * FOOT[i], TIE[1], .1 + .05 * (i % 3)];
    const path = s => mix3(mix3(foot, top, s), bend(low, knee, base, s), pull);
    tube(26, .062, [.27, .50, .20], path);
    const fat = ease((t - 1.75 - .02 * (i % FRONT)) / .7);
    const o = .42 * ease((t - 2.2 - .03 * (i % FRONT)) / .8) + .58 * sunshine(t - .04 * (i % 5));
    tulip(path(1), unit(mix3([0, 1, 0], up, pull)), mix(.24, .92, fat) * grow, o, HUES[KIND[i]], fat, ROLL[i], ...(i < FRONT ? [15, 12] : [11, 8]));
  }

  let k = ease((t - 1.45) / .55);
  if (k) {                                // paper
    const axis = unit([.72, 3.1, 0]);
    sheet(36, 150, (u, v) => {
      const a = v * 2.62 * k;
      const h = u * (4.15 + .35 * cos(a) + .12 * sin(a * 7)) * (1 - .60 * ease((abs(a) - 1.1) / 1.1));
      const r = (.16 + 2.32 * (h / 4) ** .92) * (1 + .035 * sin(a * 11) * u);
      const s = r * sin(a);
      V.x = TIE[0] + h * axis[0] + s * axis[1]; V.y = TIE[1] + h * axis[1] - s * axis[0];
      V.z = -r * cos(a) * (cos(a) > 0 ? .7 : 1.25);
      paint([.42, .41, .39]); V.i = .95;   // the inside is the bright side
    });
  }

  k = ease((t - 1.7) / .7);
  if (k) for (const tip of LEAVES) {
    const knee = mix3(TIE, tip, .6), end = mix3(TIE, tip, k);
    knee[1] += .75; knee[2] += .35;
    sheet(24, 7, (u, v) => {
      const w = .15 * max(0, sin(PI * u ** .8)) ** .8 * v;
      place(bend(TIE, knee, end, u));
      V.x += w * .85; V.y += w * .4; V.z -= abs(w) * .7;
      paint([.24, .44, .17], 1 + .35 * v); V.i = .8;
    });
  }

  SPRIGS.forEach(([x, y, z], j) => {      // little white flowers
    const k = ease((t - 2 - .01 * (j % 39)) / .5);
    if (k) sheet(5, 31, (u, v) => {
      const a = v * PI, r = u * .135 * (.62 + .38 * abs(cos(a * 2.5))) * k;
      V.x = x + r * cos(a); V.y = y + r * sin(a); V.z = z + .05 * u * k;
      paint(u < .3 ? [.85, .32, .38] : [.64, .60, .55]); V.i = .8;
    });
  });

  k = ease((t - 1.95) / .5);
  if (k) {                                // bow
    const pink = [.88, .47, .47], at = [TIE[0], TIE[1], .5];
    for (const side of [-1, 1]) {
      ball([at[0] + side * .36 * k, at[1] + .12, at[2]], [.33 * k, .24, .2], side * .42, pink, 1);
      sheet(24, 7, (u, v) => {
        V.x = at[0] + side * (.05 + .30 * u) - .20 * u + .10 * v;
        V.y = at[1] - 1.12 * u * k + .05 * sin(u * 6 + side);
        V.z = at[2] + .06 * sin(u * 9 + v * 2) - .05 * side;
        paint(pink, .92); V.i = .8;
      });
    }
    ball([at[0], at[1] + .02, at[2] + .12], [.12, .14, .16], 0, pink, 1.15);
  }
}

// ---------------------------------------------------------------- layout
const canvas = document.querySelector('canvas'), hint = document.getElementById('hint');
let S = null, renderer = null;            // S: everything that depends on the window size
function layout() {
  const dpr = renderer.ratio(), W = round(canvas.clientWidth * dpr), H = round(canvas.clientHeight * dpr);
  if (!W || !H || (S && S.W === W && S.H === H)) return;
  canvas.width = W; canvas.height = H;
  const scale = min(W / 6, H / 7.4);      // px per world unit with the whole bouquet in view
  const ch = max(4, round(min(11, max(dpr > 1.5 ? 5.6 : 7.5, scale / dpr * .075)) * dpr / 2)), cw = max(2, round(ch * 5 / 9));
  const cols = ceil(W / cw), rows = ceil(H / ch);
  S = { W, H, scale, cw, ch, cols, rows, GW: cols * cw, GH: rows * ch, close: max(scale * 2.9, W / 4.4),
    ink: new Uint8Array(cols * rows * 4) };
  S.title = titleCells();
  renderer.resize();
}

function titleCells() {                 // r letter, g outline, b when the cell is written
  const { cols, rows, cw, ch, GW, GH, W, H } = S, c = document.createElement('canvas'), d = c.getContext('2d', { willReadFrequently: true });
  c.width = cols; c.height = rows;
  const wide = min(W * .80, H * .62), font = s => `italic bold ${s}px Georgia, "Times New Roman", serif`;
  d.font = font(100);
  const small = wide / d.measureText('I love you,').width * 100, big = wide / d.measureText('Samuel').width * 100;
  d.scale(1 / cw, 1 / ch); d.textAlign = 'center'; d.fillStyle = '#fff';
  d.font = font(small); d.fillText('I love you,', GW / 2, GH / 2 - small * .42);
  d.font = font(big); d.fillText('Samuel', GW / 2, GH / 2 + big * .66);
  const a = d.getImageData(0, 0, cols, rows).data, out = new Uint8Array(cols * rows * 4), r = random(3);
  const ink = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows && a[(y * cols + x) * 4 + 3] > 120;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const o = ((rows - 1 - y) * cols + x) * 4;   // textures run bottom up
    let edge = false;
    for (let j = -2; j <= 2; j++) for (let i = abs(j) - 2; i <= 2 - abs(j); i++) edge = edge || ink(x + i, y + j);
    out[o] = ink(x, y) ? 255 : 0; out[o + 1] = edge ? 255 : 0;
    const along = min(1, max(0, (x * cw - (GW - wide) / 2) / wide));
    out[o + 2] = 255 * (along * .5 + (y * ch > GH / 2 ? .28 : 0) + r() * .1);
  }
  return out;
}

// ---------------------------------------------------------------- rain and loose petals, straight into cells
const DROPS = Array.from({ length: 230 }, () => ({ t: -.2 + 2.3 * rnd(), x: rnd(), y: -2.9 - .7 * rnd() })), FALL = 26.7;
function extras(t, eye, scale) {
  const { cols, rows, cw, ch, GH, ink } = S;
  ink.fill(0);
  const put = (row, col, c, k, a) => {    // row counts from the top
    row = floor(row); col = floor(col);
    if (row < 0 || col < 0 || row >= rows || col >= cols) return;
    const o = ((rows - 1 - row) * cols + col) * 4;
    ink[o] = min(255, c[0] * k * 255); ink[o + 1] = min(255, c[1] * k * 255); ink[o + 2] = min(255, c[2] * k * 255); ink[o + 3] = a;
  };
  if (t < 2.8) for (const d of DROPS) {
    const end = (GH / 2 + (eye[1] - d.y) * scale) / ch, speed = FALL * scale / ch, r = (t - d.t) * speed, col = d.x * cols;
    for (let k = floor(max(0, r - 12)); k < min(r, end); k++)
      for (const side of [0, 1]) put(k, col + side, [.36, .55, .88], max(0, (k - r + 13) / 13), 128);
    const a = (r - end) / speed / .28;
    if (a > 0 && a < 1) for (const x of [-1, -.5, .5, 1])
      put(end - (4 + 8 * (1 - abs(x))) * a * (1 - a), col + x * 7 * a, [.36, .55, .88], 1 - a, 128);
  }
  for (let j = 0; j < 16; j++) {          // each petal drifts down, then starts again at the top
    let a = t - 3.2 - j * .7;
    if (a < 0) continue;
    a = a % 11.2;
    const row = a / 11 * rows * 1.05 - 3, col = cols * (.08 + (j * .381 % .84)) + cols * .045 * sin(a * 1.3 + j);
    const spin = a * 2 + j, k = .8 + .25 * sin(spin);
    for (const dc of [0, 1, 2, -1].slice(0, 2 + floor(1.5 + 1.4 * sin(spin)))) put(row, col + dc, HUES[0], k, 255);
    put(row + (cos(spin) > 0 ? 1 : -1), col + (sin(spin * .7) > 0 ? 1 : 0), HUES[0], k, 255);
  }
}

// ---------------------------------------------------------------- turning it by hand
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ?t=16 starts part way through
const query = new URLSearchParams(location.search);
let clock = +query.get('t') || 0;
let yaw = 0, pitch = 0, spin = 0, held = false, touched = false;
const isFree = () => clock > BACK;
const grab = () => { touched = true; hint.className = ''; };

// Zoom so that the point of the bouquet under `from` (px from the screen centre) ends up under `to`.
let zoom = 1;
const pan = [0, 0], clampPitch = p => min(1.1, max(-1.1, p));
function zoomBy(f, from, to = from) {
  const ratio = canvas.height / canvas.clientHeight, before = S.scale * zoom;
  zoom = min(6, max(1, zoom * f));
  const after = S.scale * zoom, reach = 2.6 * (1 - 1 / zoom);
  pan[0] += (from[0] / before - to[0] / after) * ratio;
  pan[1] -= (from[1] / before - to[1] / after) * ratio;
  for (const i of [0, 1]) pan[i] = min(reach, max(-reach, pan[i]));
}
const fromCentre = (x, y) => [x - innerWidth / 2, y - innerHeight / 2];

const fingers = new Map();                // pointers on the screen: one turns, two zoom
canvas.addEventListener('pointerdown', e => {
  if (!isFree() || fingers.size > 1) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, at: e.timeStamp }); held = true; spin = 0; grab();
  canvas.setPointerCapture(e.pointerId); canvas.classList.add('held');
});
canvas.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  if (fingers.size === 1) {
    const k = 4 / min(innerWidth, innerHeight) / zoom ** .7, dx = (e.clientX - f.x) * k, dt = max(1, e.timeStamp - f.at) / 1000;
    yaw += dx; pitch = clampPitch(pitch + (e.clientY - f.y) * k * .7);
    spin = mix(spin, min(8, max(-8, dx / dt)), .5);
  } else {
    const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
    const was = hypot(f.x - other.x, f.y - other.y), now = hypot(e.clientX - other.x, e.clientY - other.y);
    if (was > 10 && now > 10) zoomBy(now / was, fromCentre((f.x + other.x) / 2, (f.y + other.y) / 2),
      fromCentre((e.clientX + other.x) / 2, (e.clientY + other.y) / 2));
    spin = 0;
  }
  f.x = e.clientX; f.y = e.clientY; f.at = e.timeStamp;
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  if (e.timeStamp - f.at > 80) spin = 0;   // held still before letting go
  fingers.delete(e.pointerId); held = fingers.size > 0;
  if (!held) canvas.classList.remove('held');
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (!isFree()) return;
  const lines = e.deltaMode ? 30 : 1;      // Firefox counts lines; a trackpad pinch arrives as small ctrl+wheel steps
  grab(); zoomBy(Math.exp(-max(-240, min(240, e.deltaY * lines)) * (e.ctrlKey ? .01 : .0015)), fromCentre(e.clientX, e.clientY));
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());   // Safari would zoom the page
addEventListener('keydown', e => {
  if (!isFree() || e.ctrlKey || e.metaKey) return;
  const step = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key];
  const near = { '+': 1.25, '=': 1.25, '-': .8 }[e.key];
  if (!step && !near) return;
  e.preventDefault(); grab(); spin = 0;
  if (step) { yaw += step[0]; pitch = clampPitch(pitch + step[1]); }
  else {                                  // keys zoom in on the flowers
    const k = S.scale * zoom / (canvas.height / canvas.clientHeight);
    zoomBy(near, [(FACE[0] - REST[0] - pan[0]) * k, -(FACE[1] - REST[1] - pan[1]) * k]);
  }
});

// ---------------------------------------------------------------- one frame
const PIVOT = [.30, .1, .05], REST = [.065, .148], FACE = [.36, 1.22];
let built = -1, before = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = min(.1, (now - before) / 1000 || 0);   // a hidden tab pauses the story
  before = now; clock += dt;
  layout();
  if (!S) return;
  const t = clock;

  // the shape only changes while growing and in the sun
  const shape = t < 3.7 ? t : t < 5.9 ? 3.7 : min(t, 11);
  if (shape !== built) {
    build(built = shape);
    renderer.rebuild();
  }

  if (!held) {
    if (!touched) spin = calm ? 0 : .45 * ease((t - FREE) / 1.5);   // turns by itself until someone takes over
    else spin *= Math.exp(-dt * 2.2);
    yaw += spin * dt;
  }
  if (isFree()) canvas.classList.add('free');
  if (t > FREE && !touched) hint.className = 'show';
  const sway = .10 * sin((t - 2) * .55) * ease((t - 1.8) / 1.5) * (1 - ease((t - BACK) / (FREE - BACK)));
  const a = yaw + sway, sa = sin(a), ca = cos(a), sp = sin(pitch), cp = cos(pitch);
  const turn = [ca, sp * sa, -cp * sa, 0, cp, sp, sa, -sp * ca, cp * ca];   // column major
  const turned = p => {
    const x = p[0] - PIVOT[0], y = p[1] - PIVOT[1], z = p[2] - PIVOT[2];
    return [0, 1, 2].map(i => turn[i] * x + turn[i + 3] * y + turn[i + 6] * z + PIVOT[i]);
  };

  // camera: straight line from the whole bouquet to the flowers and back
  const k = ease((t - CLOSER) / (CLOSE - CLOSER)) - ease((t - BACK) / (FREE - BACK));
  const most = S.close / S.scale, z = most ** k, scale = S.scale * z * zoom, f = (1 / z - 1 / most) / (1 - 1 / most);
  const eye = [mix(FACE[0], REST[0], f) + pan[0], mix(FACE[1], REST[1], f) + pan[1]];
  const sun = sunshine(t), L = unit(mix3([-.42, .60, .85], [.25, .72, .85], sun));
  extras(t, eye, scale);

  const say = t < UNSAY ? (t - SAY) / 1.3 : 1 - (t - UNSAY) / .9;
  const stars = new Float32Array(15);     // glints on flowers that face us
  if (t > 2.8) for (let j = 0; j < 5; j++) {
    const s = t / .9 + j * .37, r = random(floor(s) * 31 + j), { base, up } = HEADS[floor(r() * N)];
    const q = turned(base.map((b, i) => b + up[i] * .5 + (i < 2 ? .7 * r() - .3 : .3))), w = 1 - q[2] / 14;
    if (q[2] > .4) stars.set([S.GW / 2 + (q[0] - eye[0]) / w * scale, S.GH / 2 + (q[1] - eye[1]) / w * scale,
      sin(PI * (s % 1)) ** 2 * (.6 + .7 * r())], j * 3);
  }
  renderer.draw({ turn, L, eye, scale, sun, say: min(1, say), stars });
}

// ---------------------------------------------------------------- drawing with the graphics chip
function graphicsRenderer(gl, letters, centres) {
const HEAD = `#version 300 es
precision highp float; precision highp int;
vec3 enc(vec3 c){return sqrt(clamp(c,0.,2.)/2.);} vec3 dec(vec3 c){return c*c*2.;}
`;
// Turned position: yaw/pitch about the middle of the bunch.
const TURN = `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in float i;
uniform mat3 turn; uniform vec3 pivot; vec3 turned(){return turn*(p-pivot)+pivot;}
`;
const LIGHTSPACE = `uniform vec3 L; vec3 lightspace(vec3 q){vec3 x=normalize(cross(L,vec3(0,1,0)));return vec3(dot(q,x)/5.,dot(q,cross(x,L))/5.,dot(q,L)/8.);}
`;
const QUAD = HEAD + `void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;

const shadowPass = program(HEAD + TURN + LIGHTSPACE + `void main(){vec3 s=lightspace(turned());gl_Position=vec4(s.xy,-s.z,1);}`,
  HEAD + `void main(){}`);
const scenePass = program(HEAD + TURN + `uniform vec2 eye,view; out vec3 q,N,C; out float I;
void main(){q=turned();N=turn*n;C=c;I=i;float w=1.-q.z/14.;gl_Position=vec4((q.xy-eye)*view,-q.z/8.*w,w);}`,
HEAD + LIGHTSPACE + `in vec3 q,N,C; in float I; uniform float sun; uniform sampler2D shadow; out vec4 o;
void main(){
  vec3 n=normalize(N); float inside=1.; if(n.z<0.){n=-n;inside=I;}
  vec3 s=lightspace(q); float lit=0.;
  for(int k=0;k<4;k++){
    float m=(1.-2.*texture(shadow,s.xy*.5+.5+(vec2(k&1,k>>1)-.5)/700.).r)*8.;
    lit+=.25*(1.-.5*smoothstep(.10,.40,m-dot(q,L)));
  }
  vec3 warm=mix(vec3(.98,.97,1.),vec3(1.45,1.2,.88),sun), cool=vec3(.27,.28,.33)+sun*vec3(.1,.06,0);
  float spec=.16*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),24.), rim=.14*pow(1.-n.z,3.);
  vec3 col=C*(cool+max(dot(n,L),0.)*lit*.98*warm)+(spec+rim)*lit*warm;
  o=vec4(enc(col*clamp(.7+.28*q.z,.5,1.1)*inside),1);
}`);
// Four samples become one letter cell; rain, loose petals and the title join here.
const cellPass = program(QUAD, HEAD + `uniform sampler2D scene,extra,title; uniform float say; out vec4 o;
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy); vec3 col=vec3(0); float hits=0.;
  for(int k=0;k<4;k++){vec4 s=texelFetch(scene,at*2+ivec2(k&1,k>>1),0);col+=dec(s.rgb)*s.a;hits+=s.a;}
  bool big=false; float on=step(1.5,hits); col*=on/max(hits,1.);
  vec4 e=texelFetch(extra,at,0);
  if(e.a>.9||(e.a>.1&&on<.5)){col=e.rgb;on=1.;}
  if(say>0.){
    vec4 t=texelFetch(title,at,0); float k=smoothstep(0.,1.,(say-t.b)/.12);
    col*=1.-.45*smoothstep(0.,1.,say*1.5); col*=1.-.95*k*t.g;
    if(t.r>.5&&k>.3){col=vec3(1.,.93,.82)*k;on=1.;big=true;}
  }
  o=vec4(enc(col),on*(big?1.:.8));                                    // full alpha marks the title
}`);
const blurPass = program(QUAD, HEAD + `uniform sampler2D src; uniform vec2 size,dir; uniform float sigma; out vec4 o;
void main(){
  vec3 c=vec3(0); float w=0.; int r=int(sigma*2.5);
  for(int k=-r;k<=r;k++){float g=exp(-.5*float(k*k)/(sigma*sigma));c+=g*dec(texture(src,(gl_FragCoord.xy+dir*float(k))/size).rgb);w+=g;}
  o=vec4(enc(c/w),1);
}`);
const finalPass = program(QUAD, HEAD + `uniform sampler2D cells,text,map,near,far; uniform vec2 offset,cell,grid,eye,screen;
uniform float scale,unit,sun; uniform vec3 stars[5]; out vec4 o;
void main(){
  vec2 g=gl_FragCoord.xy+offset; float k18=18./cell.y;
  vec2 uv0=vec2(g.x,grid.y-g.y)*k18/vec2(2048,1152);
  float ink=smoothstep(.12,.75,texture(text,uv0,-.7).r);
  vec2 hop=(floor(texture(map,uv0).rg*255.+.5)-128.)/k18, c=g+vec2(hop.x,-hop.y);   // centre of this letter
  vec4 s=texture(cells,c/grid); float on=step(.36,s.a);
  vec3 body=dec(s.rgb/clamp(s.a/.8,.4,1.))*on;
  vec3 art=body*(.16+1.55*ink);
  vec4 own=texelFetch(cells,ivec2(g/cell),0);
  if(own.a>.9) art=dec(own.rgb)*(.62+.5*ink);
  vec2 mid=(c-grid*.5)/scale+eye;                    // rainbow
  float h=(distance(mid,vec2(.1,.27))-2.935)/.374;
  vec3 d=(h-vec3(.74,.5,.26))/.27;
  art+=exp(-d*d)*smoothstep(-.265,1.93,mid.y)*.9*sun*ink*(1.-on);
  for(int k=0;k<5;k++){
    vec2 v=abs(g-stars[k].xy)/unit; vec2 f=pow(max(1.-v/26.,0.),vec2(2))*step(v.yx,vec2(1.5));
    art+=stars[k].z*max(f.x,f.y);
  }
  vec2 uv=g/grid; art+=.05*dec(texture(near,uv).rgb)+.10*dec(texture(far,uv).rgb);
  vec2 w=(g-grid*.5)/scale+eye-vec2(.374,.458); art+=exp(-dot(w,w)/5.8)*.05*sun*vec3(1,.55,.15);
  o=vec4(mix(art,.7+.3*tanh((art-.7)/.3),step(.7,art)),1);
}`);

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const at = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(p, i).name.replace('[0]', '');
    at[name] = gl.getUniformLocation(p, name);
  }
  return { p, at };
}

function texture(w, h, { filter = gl.NEAREST, depth = false, data = null } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (depth) gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

function target(w, h, { colour = true, depth = false, filter } = {}) {
  const f = gl.createFramebuffer(), out = { f, w, h };
  if (colour) out.tex = texture(w, h, { filter });
  if (depth) out.depth = texture(w, h, { depth: true });
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  if (colour) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out.tex, 0);
  else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
  if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, out.depth, 0);
  return out;
}

const mesh = gl.createVertexArray(), empty = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
gl.bindVertexArray(mesh);
gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
[[3, 0], [3, 12], [3, 24], [1, 36]].forEach(([n, o], i) => {
  gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, FLOATS * 4, o);
});
const shadow = target(1024, 1024, { colour: false, depth: true });

let T = null;                             // textures that depend on the window size
function resize() {
  if (T) {
    for (const b of [T.scene, T.cells, ...T.glow]) { gl.deleteFramebuffer(b.f); gl.deleteTexture(b.tex); if (b.depth) gl.deleteTexture(b.depth); }
    gl.deleteTexture(T.extra); gl.deleteTexture(T.title);
  }
  const { cols, rows, GW, GH } = S, gw = 135, gh = round(gw * GH / GW);
  T = { scene: target(cols * 2, rows * 2, { depth: true }), cells: target(cols, rows, { filter: gl.LINEAR }),
    glow: [0, 1, 2].map(() => target(gw, gh, { filter: gl.LINEAR })), extra: texture(cols, rows), title: texture(cols, rows, { data: S.title }) };
}

function rebuild() {
  gl.bindVertexArray(mesh);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, vn * FLOATS), gl.DYNAMIC_DRAW);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index.subarray(0, ix), gl.DYNAMIC_DRAW);
}

function use({ p, at }, values) {
  gl.useProgram(p);
  let slot = 0;
  for (const [name, v] of Object.entries(values)) {
    const u = at[name];
    if (v instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(u, slot++); }
    else if (typeof v === 'number') gl.uniform1f(u, v);
    else if (v.length === 2) gl.uniform2fv(u, v);
    else if (v.length === 3) gl.uniform3fv(u, v);
    else if (v.length === 9) gl.uniformMatrix3fv(u, false, v);
    else gl.uniform3fv(u, v);
  }
  gl.activeTexture(gl.TEXTURE0);
}
function into(t, w = t.w, h = t.h) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, w, h); }

function draw({ turn, L, eye, scale, sun, say, stars }) {
  gl.bindTexture(gl.TEXTURE_2D, T.extra);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, S.cols, S.rows, gl.RGBA, gl.UNSIGNED_BYTE, S.ink);
  gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(mesh);
  into(shadow); gl.clear(gl.DEPTH_BUFFER_BIT);
  use(shadowPass, { turn, pivot: PIVOT, L });
  gl.drawElements(gl.TRIANGLES, ix, gl.UNSIGNED_INT, 0);
  into(T.scene); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  use(scenePass, { turn, pivot: PIVOT, L, eye, view: [2 * scale / S.GW, 2 * scale / S.GH], sun, shadow: shadow.depth });
  gl.drawElements(gl.TRIANGLES, ix, gl.UNSIGNED_INT, 0);

  gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty);
  const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  into(T.cells); use(cellPass, { scene: T.scene.tex, extra: T.extra, title: T.title, say }); fill();
  const [near, far, tmp] = T.glow, size = [tmp.w, tmp.h];
  for (const [out, sigma] of [[near, 2.2], [far, 12]]) {
    into(tmp); use(blurPass, { src: T.cells.tex, size, dir: [1, 0], sigma }); fill();
    into(out); use(blurPass, { src: tmp.tex, size, dir: [0, 1], sigma }); fill();
  }

  into(null, S.W, S.H);
  use(finalPass, { cells: T.cells.tex, text, map, near: near.tex, far: far.tex, offset: [(S.GW - S.W) / 2, (S.GH - S.H) / 2],
    cell: [S.cw, S.ch], grid: [S.GW, S.GH], screen: [S.W, S.H], eye, scale, unit: max(1, S.scale / 155), sun, stars });
  fill();
}

gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
const upload = image => {
  const t = texture(1, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return t;
};
const map = upload(centres), text = upload(letters);
gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
return { ratio: () => min(devicePixelRatio || 1, 3), resize, rebuild, draw };
}

// ---------------------------------------------------------------- drawing without it: same picture, all on the processor
function plainRenderer(letters, centres) {
  const ctx = canvas.getContext('2d', { alpha: false }), D = 256;
  const TW = letters.width, TH = letters.height;
  const pixels = (image, w, h, paintIt) => {
    const c = document.createElement('canvas'), d = c.getContext('2d', { willReadFrequently: true });
    c.width = w; c.height = h; paintIt(d); return d.getImageData(0, 0, w, h).data;
  };
  const hops = pixels(centres, TW, TH, d => d.drawImage(centres, 0, 0));
  const seen = new Float32Array(MOST * 7);          // per vertex on screen: x, y, depth, r, g, b
  const shade = new Float32Array(D * D);             // nearest-to-light depth
  const tone = new Uint8ClampedArray(2048);          // brightness 0..4 to a byte, soft at the top
  for (let i = 0; i < 2048; i++) { const v = i / 512; tone[i] = 255 * (v < .7 ? v : .7 + .3 * Math.tanh((v - .7) / .3)); }
  let P = null;

  function resize() {
    const { W, H, GW, GH, cols, rows, ch } = S, k = 18 / ch, ox = (GW - W) / 2, oy = (GH - H) / 2;
    // letter coverage, scaled down smoothly; rows count from the top here
    const ink = pixels(letters, W, H, d => {
      d.imageSmoothingQuality = 'high';
      for (let y = -oy; y < H; y += TH / k) for (let x = -ox; x < W; x += TW / k) d.drawImage(letters, x, y, TW / k, TH / k);
    });
    const id = new Map(), owner = new Int32Array(W * H), weight = new Float32Array(W * H), at = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * W + x, u = (x + .5 + ox) * k, v = (y + .5 + oy) * k;
      const o = ((floor(v) % TH) * TW + floor(u) % TW) * 4, e = min(1, max(0, (ink[p * 4] / 255 - .10) / .5));
      weight[p] = .16 + 1.55 * e * e * (3 - 2 * e);
      let a = hops[o] - 128, b = hops[o + 1] - 128;
      if (!a && !b) { a = hops[o + 8] - 128 + 2; b = hops[o + 9] - 128; if (a === 2 && !b) { owner[p] = -1; continue; } }
      const cx = round(floor(u) + a), cy = round(floor(v) + b), key = cy * 65536 + cx;
      let g = id.get(key);
      if (g === undefined) { g = at.length / 2; id.set(key, g); at.push(cx / k, GH - cy / k); }
      owner[p] = g;
    }
    // list each letter's pixels together, so dark letters cost nothing
    const n = at.length / 2, start = new Uint32Array(n + 1);
    for (const g of owner) if (g >= 0) start[g + 1]++;
    for (let g = 0; g < n; g++) start[g + 1] += start[g];
    const next = start.slice(), list = new Uint32Array(start[n]);
    for (let p = 0; p < owner.length; p++) if (owner[p] >= 0) list[next[owner[p]]++] = p;
    const image = ctx.createImageData(W, H);
    P = { n, at, start, list, weight, ox, oy, image, out: new Uint32Array(image.data.buffer),
      depth: new Float32Array(cols * rows), col: new Float32Array(cols * rows * 3), on: new Uint8Array(cols * rows) };
  }

  // calls put(cell, a, b, c weights) for each cell centre inside each triangle
  function fill(w, h, stride, buf, put) {
    for (let t = 0; t < ix; t += 3) {
      const a = index[t] * stride, b = index[t + 1] * stride, c = index[t + 2] * stride;
      const ax = buf[a], ay = buf[a + 1], bx = buf[b], by = buf[b + 1], cx = buf[c], cy = buf[c + 1];
      const x0 = max(0, ceil(min(ax, bx, cx) - .5)), x1 = min(w - 1, floor(max(ax, bx, cx) - .5));
      const y0 = max(0, ceil(min(ay, by, cy) - .5)), y1 = min(h - 1, floor(max(ay, by, cy) - .5));
      if (x0 > x1 || y0 > y1) continue;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (abs(area) < 1e-9) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + .5, py = y + .5;
        const wb = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / area, wc = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / area;
        if (wb < -1e-6 || wc < -1e-6 || wb + wc > 1.000001) continue;
        put(y * w + x, a, b, c, 1 - wb - wc, wb, wc);
      }
    }
  }

  const flat = new Float32Array(MOST * 3);          // the same vertices seen from the light
  function draw({ turn, L, eye, scale, sun, say, stars }) {
    const { W, H, GW, GH, cols, rows, cw, ch, ink, title } = S, { depth, col, on, out, weight, list, start, at } = P;
    const X = unit(cross(L, [0, 1, 0])), Y = cross(X, L), half = unit([L[0], L[1], L[2] + 1]);
    const warm = mix3([.98, .97, 1], [1.45, 1.2, .88], sun), cool = [.27 + .1 * sun, .28 + .06 * sun, .33];
    const pos = seen, F = FLOATS;
    for (let i = 0; i < vn; i++) {
      const o = i * F, x = verts[o] - PIVOT[0], y = verts[o + 1] - PIVOT[1], z = verts[o + 2] - PIVOT[2], q = i * 7;
      const a = turn[0] * x + turn[3] * y + turn[6] * z + PIVOT[0], b = turn[1] * x + turn[4] * y + turn[7] * z + PIVOT[1];
      const c = turn[2] * x + turn[5] * y + turn[8] * z + PIVOT[2], w = 1 - c / 14;
      pos[q] = ((a - eye[0]) / w * scale + GW / 2) / cw; pos[q + 1] = ((b - eye[1]) / w * scale + GH / 2) / ch; pos[q + 2] = c;
      flat[i * 3] = ((a * X[0] + b * X[1] + c * X[2]) / 10 + .5) * D;
      flat[i * 3 + 1] = ((a * Y[0] + b * Y[1] + c * Y[2]) / 10 + .5) * D;
      flat[i * 3 + 2] = a * L[0] + b * L[1] + c * L[2];
    }
    shade.fill(-99);
    fill(D, D, 3, flat, (p, a, b, c, i, j, k) => {
      const d = flat[a + 2] * i + flat[b + 2] * j + flat[c + 2] * k;
      if (d > shade[p]) shade[p] = d;
    });
    for (let i = 0; i < vn; i++) {
      const o = i * F, q = i * 7, x = verts[o + 3], y = verts[o + 4], z = verts[o + 5];
      let a = turn[0] * x + turn[3] * y + turn[6] * z, b = turn[1] * x + turn[4] * y + turn[7] * z, c = turn[2] * x + turn[5] * y + turn[8] * z;
      let inside = 1;
      if (c < 0) { a = -a; b = -b; c = -c; inside = verts[o + 9]; }
      const p = min(D - 1, max(0, floor(flat[i * 3 + 1]))) * D + min(D - 1, max(0, floor(flat[i * 3])));
      const lit = 1 - .5 * ease((shade[p] - flat[i * 3 + 2] - .10) / .30), face = max(0, a * L[0] + b * L[1] + c * L[2]) * lit * .98;
      const shine = (.16 * max(0, a * half[0] + b * half[1] + c * half[2]) ** 24 + .14 * (1 - c) ** 3) * lit;
      const far = min(1.1, max(.5, .7 + .28 * pos[q + 2])) * inside;
      for (let e = 0; e < 3; e++) pos[q + 3 + e] = (verts[o + 6 + e] * (cool[e] + face * warm[e]) + shine * warm[e]) * far;
    }
    depth.fill(-99); on.fill(0);
    fill(cols, rows, 7, pos, (p, a, b, c, i, j, k) => {
      const d = pos[a + 2] * i + pos[b + 2] * j + pos[c + 2] * k;
      if (d <= depth[p]) return;
      depth[p] = d; on[p] = 1;
      for (let e = 0; e < 3; e++) col[p * 3 + e] = pos[a + 3 + e] * i + pos[b + 3 + e] * j + pos[c + 3 + e] * k;
    });

    const dim = 1 - .45 * ease(say * 1.5);           // rain, petals, title
    for (let p = 0; p < cols * rows; p++) {
      const o = p * 4, c = p * 3;
      if (ink[o + 3] > 229 || (ink[o + 3] > 25 && !on[p])) { for (let e = 0; e < 3; e++) col[c + e] = ink[o + e] / 255; on[p] = 1; }
      if (say <= 0) continue;
      const k = ease((say - title[o + 2] / 255) / .12), d = dim * (title[o + 1] ? 1 - .95 * k : 1);
      col[c] *= d; col[c + 1] *= d; col[c + 2] *= d;
      if (title[o] && k > .3) { col[c] = k; col[c + 1] = .93 * k; col[c + 2] = .82 * k; on[p] = 2; }
    }

    out.fill(0xff000000);
    const light = (p, r, g, b) => {
      out[p] = 0xff000000 | tone[min(2047, b * 512 | 0)] << 16 | tone[min(2047, g * 512 | 0)] << 8 | tone[min(2047, r * 512 | 0)];
    };
    for (let g = 0; g < P.n; g++) {                  // each letter takes the colour at its centre
      const x = min(cols - 1, max(0, floor(at[g * 2] / cw))), y = at[g * 2 + 1] / ch - .5;
      const p = min(rows - 1, max(0, floor(y))) * cols + x, q = min(rows - 1, max(0, floor(y) + 1)) * cols + x;
      const a = on[p] ? 1 : 0, b = on[q] ? 1 : 0;
      let r = 0, v = 0, u = 0, bare = 0;
      if (a + b) {
        r = (a * col[p * 3] + b * col[q * 3]) / (a + b); v = (a * col[p * 3 + 1] + b * col[q * 3 + 1]) / (a + b); u = (a * col[p * 3 + 2] + b * col[q * 3 + 2]) / (a + b);
      } else if (sun > 0) {
        const mx = (at[g * 2] - GW / 2) / scale + eye[0], my = (at[g * 2 + 1] - GH / 2) / scale + eye[1];
        const h = (hypot(mx - .1, my - .27) - 2.935) / .374, f = ease((my + .265) / 2.195) * .58 * sun;
        r = f * Math.exp(-(((h - .74) / .27) ** 2)); v = f * Math.exp(-(((h - .5) / .27) ** 2)); u = f * Math.exp(-(((h - .26) / .27) ** 2));
        bare = .16;
      }
      if (r + v + u < .01) continue;
      for (let i = start[g]; i < start[g + 1]; i++) { const w = weight[list[i]] - bare; light(list[i], r * w, v * w, u * w); }
    }
    if (say > 0) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = floor((GH - 1 - y - P.oy) / ch) * cols + floor((x + P.ox) / cw);
      if (on[p] !== 2) continue;
      const w = .57 + .32 * weight[y * W + x];
      light(y * W + x, col[p * 3] * w, col[p * 3 + 1] * w, col[p * 3 + 2] * w);
    }
    ctx.putImageData(P.image, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    const size = 26 * max(.6, S.scale / 155);
    for (let j = 0; j < 15; j += 3) if (stars[j + 2] > .02) {
      const x = stars[j] - P.ox, y = H - (stars[j + 1] - P.oy);
      for (let i = 0; i < 6; i++) {
        const l = size * (1 - i / 6); ctx.fillStyle = `rgba(255,255,255,${min(1, stars[j + 2]) * .25})`;
        ctx.fillRect(x - l, y - .75, l * 2, 1.5); ctx.fillRect(x - .75, y - l, 1.5, l * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  const ratio = () => min(devicePixelRatio || 1, 2, Math.sqrt(1.3e6 / max(1, canvas.clientWidth * canvas.clientHeight)));
  return { ratio, resize, rebuild() {}, draw };
}

// ---------------------------------------------------------------- start
if (matchMedia('(pointer: fine)').matches) hint.textContent = 'geser untuk memutar, scroll untuk zoom';
const goPlain = () => {                   // the graphics chip gave up: carry on without it from the same moment
  query.set('plain', 1); query.set('t', clock.toFixed(1));
  location.replace('?' + query);
};
const load = src => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src; });
Promise.all([load('text.png?v=2'), load('map.png?v=2')]).then(images => {
  const gl = query.has('plain') ? null : canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (gl) {
    canvas.addEventListener('webglcontextlost', goPlain);
    try { renderer = graphicsRenderer(gl, ...images); } catch (e) { console.warn(e); return goPlain(); }
  } else renderer = plainRenderer(...images);
  requestAnimationFrame(frame);
}).catch(() => { hint.textContent = 'gambar gagal dimuat, coba muat ulang halaman'; hint.className = 'show'; });
