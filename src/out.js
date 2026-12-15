import { drawItem, unionBox } from './ink.js';
const cache = new Map();
async function dataUrl(u) {
  if (!cache.has(u)) cache.set(u, fetch(u).then((r) => r.blob()).then((b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); })).catch(() => ''));
  return cache.get(u);
}
export const clearCache = () => cache.clear();
// live slide DOM -> bitmap, through an SVG foreignObject
export async function domToImage(root, W, H, scale, fontCss) {
  const c = root.cloneNode(true), a = [...root.querySelectorAll('canvas')], b = [...c.querySelectorAll('canvas')];
  a.forEach((cv, i) => { const im = document.createElement('img'); try { im.src = cv.toDataURL(); } catch { /* unreadable */ } im.style.cssText = cv.style.cssText; if (!im.style.width) im.style.width = cv.clientWidth + 'px'; b[i].replaceWith(im); });
  c.querySelectorAll('video,audio').forEach((v) => { const d = document.createElement('div'); d.style.cssText = v.style.cssText + (v.poster ? `;background:url("${v.poster}") center/contain no-repeat` : ''); v.replaceWith(d); });
  let x = new XMLSerializer().serializeToString(c);
  for (const u of new Set(x.match(/blob:[^"')\s&<]+/g) || [])) x = x.split(u).join(await dataUrl(u));
  const math = x.includes('<math') ? `<style>${fontCss}</style>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}">${math}<foreignObject width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px;font:16px/normal sans-serif;color:#000;text-align:left">${x}</div></foreignObject></svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await im.decode(); if (math) await new Promise((r) => setTimeout(r, 60)); return im;
}
// slide + ink; the page grows when something was written outside the slide
export function compose(img, pg, scale, bg) {
  const u = unionBox(pg.items), pad = 12;
  const x0 = u ? Math.min(0, u[0] - pad) : 0, y0 = u ? Math.min(0, u[1] - pad) : 0, x1 = u ? Math.max(pg.w, u[2] + pad) : pg.w, y1 = u ? Math.max(pg.h, u[3] + pad) : pg.h;
  const k = Math.min(scale, 6000 / Math.max(x1 - x0, y1 - y0)), cv = document.createElement('canvas');
  cv.width = Math.round((x1 - x0) * k); cv.height = Math.round((y1 - y0) * k);
  const c = cv.getContext('2d'); c.fillStyle = '#0f131a'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); c.fillStyle = bg; c.fillRect(0, 0, pg.w, pg.h); if (img) c.drawImage(img, 0, 0, pg.w, pg.h);
  pg.items.forEach((it) => drawItem(c, it)); return cv;
}
export const toBlob = (cv, type, q) => new Promise((ok) => cv.toBlob(ok, type, q));
// minimal PDF: one JPEG per page
export class Pdf {
  constructor() { this.parts = []; this.len = 0; this.off = []; this.pages = []; this.n = 2; this.put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); }
  put(d) { if (typeof d === 'string') d = Uint8Array.from(d, (c) => c.charCodeAt(0) & 255); this.parts.push(d); this.len += d.length; }
  obj(id, f) { this.off[id] = this.len; this.put(`${id} 0 obj\n`); f(); this.put('\nendobj\n'); }
  add(jpg, pw, ph) {
    const w = 960, h = Math.round(960 * ph / pw * 100) / 100, i = ++this.n, c = ++this.n, p = ++this.n, s = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
    this.obj(i, () => { this.put(`<</Type/XObject/Subtype/Image/Width ${pw}/Height ${ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`); this.put(jpg); this.put('\nendstream'); });
    this.obj(c, () => this.put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
    this.obj(p, () => this.put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${i} 0 R>>>>/Contents ${c} 0 R>>`)); this.pages.push(p);
  }
  end() {
    this.obj(1, () => this.put('<</Type/Catalog/Pages 2 0 R>>'));
    this.obj(2, () => this.put(`<</Type/Pages/Count ${this.pages.length}/Kids[${this.pages.map((p) => p + ' 0 R').join(' ')}]>>`));
    const x = this.len; this.put(`xref\n0 ${this.n + 1}\n0000000000 65535 f \n`);
    for (let i = 1; i <= this.n; i++) this.put(String(this.off[i]).padStart(10, '0') + ' 00000 n \n');
    this.put(`trailer\n<</Size ${this.n + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(this.parts, { type: 'application/pdf' });
  }
}
// last few boards stay in this browser
let dbp; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('smartboard', 1); r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'id' }); r.result.createObjectStore('file'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (s, m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(s, m), r = f(t.objectStore(s)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
export const store = {
  putFile: (id, b) => run('file', 'readwrite', (s) => s.put(b, id)), getFile: (id) => run('file', 'readonly', (s) => s.get(id)),
  putMeta: (m) => run('meta', 'readwrite', (s) => s.put(m)), list: async () => (await run('meta', 'readonly', (s) => s.getAll())).sort((a, b) => b.time - a.time),
  del: async (id) => { await run('meta', 'readwrite', (s) => s.delete(id)); await run('file', 'readwrite', (s) => s.delete(id)); },
};
