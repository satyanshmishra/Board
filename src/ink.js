// Ink model: immutable items in page coordinates
export const SHAPES = {
  line: 'Line', dash: 'Dashed line', arrow: 'Arrow', darrow: 'Double arrow',
  rect: 'Rectangle', ellipse: 'Circle / ellipse', tri: 'Triangle', rtri: 'Right triangle',
  para: 'Parallelogram', axes: 'X-Y axes', parab: 'Parabola', cube: 'Cuboid',
};
const ellipse = (cx, cy, rx, ry) => { const o = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; o.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); } return o; };
function head(x1, y1, x2, y2, w) {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.min(Math.hypot(x2 - x1, y2 - y1) * .45, 7 + w * 3.2), d = .46;
  return [x2 - L * Math.cos(a - d), y2 - L * Math.sin(a - d), x2, y2, x2 - L * Math.cos(a + d), y2 - L * Math.sin(a + d)];
}
// a shape becomes a list of polylines
export function segs(it) {
  if (it.t !== 'shape') return [it.p];
  const { x1, y1, x2, y2, w } = it, l = Math.min(x1, x2), r = Math.max(x1, x2), t = Math.min(y1, y2), b = Math.max(y1, y2), W = r - l, H = b - t, cx = (l + r) / 2, cy = (t + b) / 2;
  switch (it.k) {
    case 'arrow': return [[x1, y1, x2, y2], head(x1, y1, x2, y2, w)];
    case 'darrow': return [[x1, y1, x2, y2], head(x1, y1, x2, y2, w), head(x2, y2, x1, y1, w)];
    case 'rect': return [[l, t, r, t, r, b, l, b, l, t]];
    case 'ellipse': return [ellipse(cx, cy, W / 2, H / 2)];
    case 'tri': return [[cx, t, r, b, l, b, cx, t]];
    case 'rtri': { const q = Math.min(W, H) * .12; return [[l, t, r, b, l, b, l, t], [l + q, b, l + q, b - q, l, b - q]]; }
    case 'para': return [[l + W * .25, t, r, t, r - W * .25, b, l, b, l + W * .25, t]];
    case 'axes': return [[l, cy, r, cy], head(l, cy, r, cy, w), head(r, cy, l, cy, w), [cx, b, cx, t], head(cx, b, cx, t, w), head(cx, t, cx, b, w)];
    case 'parab': { const o = [], up = y2 >= y1; for (let i = 0; i <= 48; i++) { const u = i / 24 - 1; o.push(cx + u * W / 2, up ? b - u * u * H : t + u * u * H); } return [o]; }
    case 'cube': { const d = Math.min(W, H) * .28; return [[l, t + d, r - d, t + d, r - d, b, l, b, l, t + d], [l, t + d, l + d, t, r, t, r - d, t + d], [r, t, r, b - d, r - d, b]]; }
    default: return [[x1, y1, x2, y2]];
  }
}
const pathCache = new WeakMap(), boxCache = new WeakMap();
export function pathOf(it) {
  let P = pathCache.get(it); if (P) return P;
  P = new Path2D();
  if (it.t === 'shape') for (const s of segs(it)) { P.moveTo(s[0], s[1]); for (let i = 2; i < s.length; i += 2) P.lineTo(s[i], s[i + 1]); }
  else smooth(P, it.p);
  pathCache.set(it, P); return P;
}
function smooth(P, p) {
  const n = p.length; P.moveTo(p[0], p[1]);
  if (n === 2) { P.lineTo(p[0] + .01, p[1]); return; }
  for (let i = 2; i < n - 2; i += 2) P.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
  P.lineTo(p[n - 2], p[n - 1]);
}
export function drawItem(c, it) {
  c.strokeStyle = it.c; c.lineWidth = it.w; c.lineJoin = 'round';
  c.lineCap = 'round'; c.globalAlpha = it.t === 'hl' ? .38 : 1;
  c.setLineDash(it.k === 'dash' ? [it.w * 3.2, it.w * 2.6] : []);
  c.stroke(pathOf(it)); c.globalAlpha = 1; c.setLineDash([]);
}
export function bbox(it) {
  let b = boxCache.get(it); if (b) return b;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const s of segs(it)) for (let i = 0; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]); }
  const h = it.w / 2; b = [x0 - h, y0 - h, x1 + h, y1 + h]; boxCache.set(it, b); return b;
}
export const unionBox = (items) => items.reduce((a, it) => { const b = bbox(it); return a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : [...b]; }, null);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
export function hit(it, x, y, r) {
  const b = bbox(it); if (x < b[0] - r || x > b[2] + r || y < b[1] - r || y > b[3] + r) return false;
  const R = r + it.w / 2;
  for (const s of segs(it)) {
    if (s.length === 2 && Math.hypot(x - s[0], y - s[1]) <= R) return true;
    for (let i = 0; i + 3 < s.length; i += 2) if (segDist(x, y, s[i], s[i + 1], s[i + 2], s[i + 3]) <= R) return true;
  }
  return false;
}
// rub out only the touched part of a stroke
export function rub(it, x, y, r) {
  if (!hit(it, x, y, r)) return null;
  if (it.t === 'shape') return [];
  const R = r + it.w / 2, step = Math.max(R / 4, .4), p = it.p, d = [p[0], p[1]];
  // follow the same curve that is drawn, so the part that stays keeps its shape
  const line = (ax, ay, bx, by) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step)); for (let k = 1; k <= n; k++) d.push(ax + (bx - ax) * k / n, ay + (by - ay) * k / n); };
  let sx = p[0], sy = p[1]; const N = p.length;
  for (let i = 2; i < N - 2; i += 2) {
    const cx = p[i], cy = p[i + 1], ex = (cx + p[i + 2]) / 2, ey = (cy + p[i + 3]) / 2, n = Math.max(1, Math.ceil((Math.hypot(cx - sx, cy - sy) + Math.hypot(ex - cx, ey - cy)) / step));
    for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; d.push(u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sy + 2 * u * t * cy + t * t * ey); }
    sx = ex; sy = ey;
  }
  if (N > 2) line(sx, sy, p[N - 2], p[N - 1]);
  const out = []; let cur = [];
  const flush = () => { if (cur.length >= 4) out.push({ ...it, p: cur }); cur = []; };
  for (let i = 0; i < d.length; i += 2) Math.hypot(d[i] - x, d[i + 1] - y) <= R ? flush() : cur.push(d[i], d[i + 1]);
  flush(); return out;
}
export function xform(it, m) { // scale k about (ox,oy), then move
  const X = (x) => m.ox + (x - m.ox) * m.k + m.dx, Y = (y) => m.oy + (y - m.oy) * m.k + m.dy;
  if (it.t === 'shape') return { ...it, w: it.w * m.k, x1: X(it.x1), y1: Y(it.y1), x2: X(it.x2), y2: Y(it.y2) };
  return { ...it, w: it.w * m.k, p: it.p.map((v, i) => i % 2 ? Y(v) : X(v)) };
}
export function inLasso(it, L) {
  const b = bbox(it), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; let c = false;
  for (let i = 0, j = L.length - 2; i < L.length; j = i, i += 2)
    if ((L[i + 1] > y) !== (L[j + 1] > y) && x < (L[j] - L[i]) * (y - L[i + 1]) / (L[j + 1] - L[i + 1]) + L[i]) c = !c;
  return c;
}
