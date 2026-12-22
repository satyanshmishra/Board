// Living maths board behind the start screen. Runs only while that screen is open.
const NS = 'http://www.w3.org/2000/svg', $ = (s) => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)');
const poly = (p) => 'M' + p.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L');
let raf = 0, t0 = 0, bars = [];
// unit circle that unrolls into a sine wave
function wave(a) {
  const cx = 215, cy = 330, r = 135, x0 = 430, w = 450, px = cx + r * Math.cos(a), py = cy - r * Math.sin(a), pts = [];
  for (let i = 0; i <= 90; i++) pts.push([x0 + w * i / 90, cy - r * Math.sin(a - i / 90 * Math.PI * 3)]);
  $('#a-wave').setAttribute('d', poly(pts)); $('#a-rad').setAttribute('d', poly([[cx, cy], [px, py]])); $('#a-sin').setAttribute('d', poly([[px, cy], [px, py]])); $('#a-cos').setAttribute('d', poly([[cx, cy], [px, cy]])); $('#a-link').setAttribute('d', poly([[px, py], [x0, py]]));
  for (const [id, x] of [['#a-p', px], ['#a-q', x0]]) { $(id).setAttribute('cx', x); $(id).setAttribute('cy', py); }
  const m = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); $('#a-arc').setAttribute('d', `M${cx + 38} ${cy}A38 38 0 ${m > Math.PI ? 1 : 0} 0 ${cx + 38 * Math.cos(m)} ${cy - 38 * Math.sin(m)}`);
}
// cuboid turning in space, with its body diagonal
const V = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), E = []; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) E.push([i, i | b]);
function cube(a) {
  const c = Math.cos(a), s = Math.sin(a), tc = Math.cos(.36), ts = Math.sin(.36);
  const P = V.map(([x, y, z]) => { x *= 104; y *= 62; z *= 58; const X = x * c + z * s, Z = -x * s + z * c, Y = y * tc - Z * ts, D = y * ts + Z * tc, k = 620 / (620 + D); return [205 + X * k, 705 + Y * k]; });
  $('#a-cube').setAttribute('d', E.map(([i, j]) => poly([P[i], P[j]])).join('')); $('#a-diag').setAttribute('d', poly([P[0], P[7]]));
}
// area under a curve, filled by strips
const f = (u) => 62 + 88 * Math.sin(u * 2.5 + .25) + 42 * u, X0 = 480, XW = 370, Y0 = 815, N = 16;
function area(t) { const p = (t / 7) % 1; bars.forEach((b, i) => { const g = Math.max(0, Math.min(1, p < .8 ? (p * 2.1 - i / N) * 4 : (1 - p) * 5)), h = f((i + .5) / N) * g * g * (3 - 2 * g); b.setAttribute('y', Y0 - h); b.setAttribute('height', h); }); }
function frame(n) { const t = still.matches ? 4.6 : (n - t0) / 1000; wave(t * .75 + .7); cube(t * .4 + .5); area(t); raf = still.matches ? 0 : requestAnimationFrame(frame); }
export function art(on) {
  if (!bars.length) { const g = $('#a-bars'); for (let i = 0; i < N; i++) { const b = document.createElementNS(NS, 'rect'); b.setAttribute('x', X0 + XW * i / N + 1.5); b.setAttribute('width', XW / N - 3); g.appendChild(b); bars.push(b); } $('#a-curve').setAttribute('d', poly(Array.from({ length: 61 }, (_, i) => [X0 + XW * i / 60, Y0 - f(i / 60)]))); }
  cancelAnimationFrame(raf); raf = 0; if (on) { t0 = performance.now(); frame(t0); }
}
// Teaching boards: tiles come from boards/boards.json, newest first. Adding a board needs no rebuild.
export async function boards() {
  if (!location.protocol.startsWith('http')) return; // the downloaded single file has no boards folder
  try {
    const r = await fetch('boards/boards.json', { cache: 'no-cache' }); if (!r.ok) return;
    const list = await r.json(), ul = $('#tiles'); ul.textContent = '';
    for (const x of list) {
      const li = document.createElement('li'), a = document.createElement('a'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small');
      a.href = `boards/${encodeURIComponent(x.id)}/`; b.textContent = x.title; s.textContent = x.note || '';
      const i = document.createElement('img'); i.src = a.getAttribute('href') + 'thumb.webp'; i.alt = ''; i.width = 640; i.height = 360; a.append(i);
      d.append(b, s); a.append(d); li.append(a); ul.append(li);
    }
    $('#boards').hidden = !list.length;
  } catch (e) { console.warn('Teaching boards list not loaded', e); }
}
