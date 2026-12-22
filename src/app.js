import JSZip from 'jszip';
import { PptxViewer, RECOMMENDED_ZIP_LIMITS } from './renderer.js';
import { SHAPES, segs, drawItem, bbox, unionBox, hit, rub, xform, inLasso } from './ink.js';
import { art, boards } from './home.js';
import { parseTiming, setState, play } from './anim.js';
import { domToImage, compose, toBlob, Pdf, store, clearCache } from './out.js';

const $ = (s) => document.querySelector(s), stage = $('#stage'), pageEl = $('#page'), base = $('#base'), tip = $('#tip');
let live = $('#live');
const bc = base.getContext('2d'), tc = tip.getContext('2d'); let lc;
const b64 = (id) => Uint8Array.from(atob($(id).textContent.trim()), (c) => c.charCodeAt(0));
const blobUrl = (id, type) => URL.createObjectURL(new Blob([b64(id)], { type }));
let pdfUrls; const pdfjsUrls = () => pdfUrls ||= { moduleUrl: blobUrl('#pdfjs', 'text/javascript'), workerUrl: blobUrl('#pdfworker', 'text/javascript') };
const fontCss = $('#mathfont').textContent;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const S = { doc: null, cur: 0, tool: 'pen', view: { s: 1, x: 0, y: 0 }, fit: 1, sel: [], barHidden: false,
  pen: { c: '#ff3b30', w: 4 }, hl: { c: '#ffe100', w: 22 }, shape: { k: 'line', c: '#ff3b30', w: 4 }, er: { mode: 'part', w: 34 }, finger: true, anim: true, fast: true };
try { const p = JSON.parse(localStorage.getItem('board-prefs') || '{}'); for (const k of ['pen', 'hl', 'shape', 'er', 'finger', 'anim', 'fast']) if (p[k] !== undefined) S[k] = p[k]; } catch { /* first run */ }
const savePrefs = () => { try { localStorage.setItem('board-prefs', JSON.stringify({ pen: S.pen, hl: S.hl, shape: S.shape, er: S.er, finger: S.finger, anim: S.anim, fast: S.fast })); } catch { /* private mode */ } };
let viewer = null, pdf = null, srcBlob = null, timings = new Map(), layers = new Map(), dpr = 1;
const page = () => S.doc.pages[S.cur];
function makeLive() { const n = live.cloneNode(); live.replaceWith(n); live = n; lc = live.getContext('2d', { desynchronized: S.fast }); live.width = base.width; live.height = base.height; }
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 3000 }) : (f) => setTimeout(f, 200);

/* ---------- messages ---------- */
let toastT; function toast(m, ms = 2600) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function busy(m) { $('#busy').hidden = !m; if (m) $('#busy p').textContent = m; return new Promise((r) => setTimeout(r, 30)); }

/* ---------- opening files ---------- */
const newPage = (o) => ({ type: 'blank', bg: 'white', w: 1280, h: 720, items: [], step: 0, trig: {}, ...o });
const rd = (b) => b.arrayBuffer();
async function closeDoc() {
  if (S.doc) await saveNow();
  for (const L of layers.values()) L.dispose(); layers.clear(); timings.clear(); clearCache(); hist = new WeakMap();
  viewer?.destroy(); viewer = null; pdf?.destroy?.(); pdf = null; srcBlob = null; S.doc = null; S.sel = []; pageEl.replaceChildren();
}
async function loadSource(kind, blob) {
  srcBlob = blob;
  if (kind === 'ppt') {
    const buf = await rd(blob);
    viewer = new PptxViewer($('#off'), { zipLimits: { ...RECOMMENDED_ZIP_LIMITS }, lazySlides: true, lazyMedia: true, pdfjs: pdfjsUrls(), fitMode: 'none' });
    await viewer.open(buf, { renderMode: 'slide', lazySlides: true, lazyMedia: true }); $('#off').replaceChildren();
    const z = await JSZip.loadAsync(buf), sl = viewer.presentationData.slides;
    await Promise.all(sl.map(async (s, i) => { try { const f = z.file(s.slidePath); if (f) timings.set(i, parseTiming(await f.async('string'))); } catch { /* slide without readable timing */ } }));
    const vis = sl.map((s, i) => i).filter((i) => !sl[i].hidden), use = vis.length ? vis : sl.map((s, i) => i);
    return { pages: use.map((i) => newPage({ type: 'ppt', src: i, w: viewer.slideWidth, h: viewer.slideHeight })), hidden: sl.length - use.length };
  }
  const lib = await import(pdfjsUrls().moduleUrl); lib.GlobalWorkerOptions.workerSrc = pdfjsUrls().workerUrl;
  pdf = await lib.getDocument({ data: new Uint8Array(await rd(blob)), isEvalSupported: false }).promise;
  const pages = []; for (let i = 1; i <= pdf.numPages; i++) { const v = (await pdf.getPage(i)).getViewport({ scale: 1 }); pages.push(newPage({ type: 'pdf', src: i, w: 1280, h: 1280 * v.height / v.width })); }
  return { pages, hidden: 0 };
}
async function imagePage(blob) {
  const url = await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(blob); });
  const im = new Image(); im.src = url; await im.decode(); return newPage({ type: 'img', img: url, w: 1280, h: 1280 * im.naturalHeight / im.naturalWidth });
}
async function openFile(file) {
  const n = file.name, ext = n.split('.').pop().toLowerCase();
  if (ext === 'ppt') return toast('This is the old .ppt format. In PowerPoint use Save As → .pptx, then open it here.', 7000);
  const isImg = /^(png|jpe?g|webp|gif|svg)$/.test(ext);
  if (!/^(pptx|ppsx|pptm|pdf|board)$/.test(ext) && !isImg) return toast('Please choose a PPTX, PDF, image or .board file.', 5000);
  if (isImg && S.doc) { const p = await imagePage(file); S.doc.pages.splice(S.cur + 1, 0, p); buildPanel(); dirty(); return go(S.cur + 1); }
  $('#toast').classList.remove('on'); await busy('Opening ' + n + ' …');
  try {
    await closeDoc(); let doc, hidden = 0;
    if (ext === 'board') {
      const z = await JSZip.loadAsync(file); doc = JSON.parse(await z.file('board.json').async('string')); doc.id = uid();
      if (doc.kind !== 'none') await loadSource(doc.kind, await z.file('source').async('blob'));
    } else {
      const kind = isImg ? 'none' : ext === 'pdf' ? 'pdf' : 'ppt';
      const r = isImg ? { pages: [await imagePage(file)], hidden: 0 } : await loadSource(kind, new Blob([await rd(file)])); hidden = r.hidden;
      doc = { id: uid(), name: n.replace(/\.[^.]+$/, ''), kind, pages: r.pages };
    }
    await start(doc, 0); if (srcBlob) store.putFile(doc.id, srcBlob).then(prune).catch(() => toast('Autosave is not available here. Use Save before closing.', 6000)); dirty();
    if (hidden) toast(hidden + ' hidden slide(s) were skipped.');
  } catch (e) { console.error(e); S.doc = null; home(true); toast('Could not open this file. ' + (/encrypt|password/i.test(e) ? 'It is password protected.' : 'Try exporting it as PDF from PowerPoint and open that.'), 8000); }
  busy('');
}
async function openRecent(m) {
  await busy('Opening ' + m.name + ' …');
  try { await closeDoc(); if (m.kind !== 'none') await loadSource(m.kind, await store.getFile(m.id)); await start({ id: m.id, name: m.name, kind: m.kind, pages: m.pages }, m.cur || 0); }
  catch (e) { console.error(e); S.doc = null; home(true); toast('This saved board could not be opened.', 5000); }
  busy('');
}
async function prune() { const l = await store.list(); for (const m of l.slice(8)) if (m.id !== S.doc?.id) await store.del(m.id); }
async function start(doc, cur) {
  S.doc = doc; home(false); $('#dname').textContent = doc.name; document.title = doc.name + ' · Smart Board'; buildPanel(); resize(); S.cur = -1; await go(cur, true);
  const l = lum(doc.pages[cur]); if (l !== null) { const bad = (c) => Math.abs(lumOf(c) - l) < .28; for (const k of ['pen', 'shape']) if (bad(S[k].c)) S[k].c = l < .5 ? '#ffd60a' : '#ff3b30'; paintBar(); }
}

/* ---------- slide layers ---------- */
const BG = { white: '#ffffff', black: '#0b0d12', green: '#12463a', graph: '#ffffff' };
function blankEl(p) {
  const d = document.createElement('div'); d.style.cssText = `width:${p.w}px;height:${p.h}px;background:${BG[p.bg]}`;
  if (p.bg === 'graph') d.style.background = 'repeating-linear-gradient(0deg,#9cc3ea 0 1px,transparent 1px 160px),repeating-linear-gradient(90deg,#9cc3ea 0 1px,transparent 1px 160px),repeating-linear-gradient(0deg,#d9e8f7 0 1px,transparent 1px 32px),repeating-linear-gradient(90deg,#d9e8f7 0 1px,transparent 1px 32px),#fff';
  return d;
}
async function pdfCanvas(p, width) { const pg = await pdf.getPage(p.src), v = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: width / v.width }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; return c; }
function makeLayer(p) {
  const el = document.createElement('div'); el.className = 'layer'; el.style.width = p.w + 'px'; el.style.height = p.h + 'px'; let h = null, ready = Promise.resolve();
  pageEl.appendChild(el);
  if (p.type === 'ppt') { h = viewer.renderSlideToContainer(p.src, el, 1); ready = h?.ready || ready; }
  else if (p.type === 'pdf') ready = pdfCanvas(p, 2560).then((c) => { c.style.cssText = 'width:100%;height:100%;display:block'; el.replaceChildren(c); });
  else if (p.type === 'img') { const i = new Image(); i.src = p.img; i.style.cssText = 'width:100%;height:100%;display:block'; el.appendChild(i); }
  else el.appendChild(blankEl(p));
  return { el, ready, dispose() { h?.dispose(); el.remove(); } };
}
function layer(p) {
  let L = layers.get(p); if (L) layers.delete(p); else L = makeLayer(p); layers.set(p, L);
  for (const [k, v] of layers) { if (layers.size <= 7) break; if (k !== p && k !== page()) { v.dispose(); layers.delete(k); } }
  return L;
}
const T = (p) => (S.anim && p.type === 'ppt' && timings.get(p.src)) || { steps: [], trig: {} };
const lumOf = (c) => { let r, g, b; if (c[0] === '#') [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); else [r, g, b] = c.match(/[\d.]+/g).map(Number); return (.3 * r + .59 * g + .11 * b) / 255; };
function lum(p) { if (p.type === 'blank') return lumOf(BG[p.bg]); if (p.type !== 'ppt') return 1; const s = layers.get(p)?.el.firstElementChild; if (!s) return null; const cs = getComputedStyle(s), bg = cs.backgroundImage.match(/rgba?\([^)]+\)/); return lumOf(bg ? bg[0] : cs.backgroundColor); }

let goTok = 0;
async function go(i, force) {
  i = Math.max(0, Math.min(S.doc.pages.length - 1, i)); if (i === S.cur && !force) return;
  finishSel(); const tk = ++goTok, p = S.doc.pages[i]; S.cur = i;
  const L = layer(p);
  for (const [k, v] of layers) { v.el.classList.toggle('on', k === p); if (k !== p) v.el.querySelectorAll('video,audio').forEach((m) => m.pause()); }
  const t = T(p); if (t.auto && p.step === 0 && t.steps.length) { setState(L.el, t, 0, p.trig); p.step = 1; play(L.el, t.steps[0], p.w, p.h); } else setState(L.el, t, S.anim ? p.step : 1e9, p.trig);
  fit(); paintNav(); dirty();
  await L.ready; if (tk !== goTok) return;
  for (const n of [i + 1, i - 1]) { const q = S.doc.pages[n]; if (q && !layers.has(q)) { do { await new Promise((r) => setTimeout(r, 250)); await new Promise(idle); if (tk !== goTok) return; } while (busyInk()); layer(q); } }
}
function next() {
  const p = page(), t = T(p);
  if (p.step < t.steps.length) { const L = layers.get(p); setState(L.el, t, p.step, p.trig); play(L.el, t.steps[p.step], p.w, p.h); p.step++; paintNav(); return dirty(); }
  if (S.cur < S.doc.pages.length - 1) go(S.cur + 1); else toast('This is the last slide.');
}
function prev() { if (S.cur > 0) go(S.cur - 1); }
function replay() { const p = page(); p.step = 0; p.trig = {}; go(S.cur, true); }
function addPage(bg) { S.doc.pages.splice(S.cur + 1, 0, newPage({ bg, w: page().w, h: Math.min(page().h, page().w * .75) })); buildPanel(); go(S.cur + 1); }
function delPage(i) { const [p] = S.doc.pages.splice(i, 1); layers.get(p)?.dispose(); layers.delete(p); const c = S.cur; S.cur = -1; buildPanel(); go(Math.min(i < c ? c - 1 : c, S.doc.pages.length - 1), true); }

/* ---------- view ---------- */
let raf = 0, traf = 0, V0 = null, settle = 0, lastInk = 0;
const busyInk = () => !!G || performance.now() - lastInk < 500;
const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
const drawTip = () => { if (!traf) traf = requestAnimationFrame(() => { traf = 0; paintTip(); }); };
const setT = (c) => c.setTransform(dpr * S.view.s, 0, 0, dpr * S.view.s, dpr * S.view.x, dpr * S.view.y);
const wipe = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); };
const shown = () => (G && G.items) || page().items;
const heavy = () => { let n = 0; for (const i of page().items) if ((n += i.p ? i.p.length : 60) > 12000) return true; return false; };
function placePage() { const v = S.view; pageEl.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.s})`; $('#zoomv').textContent = Math.round(v.s / S.fit * 100) + '%'; }
function paint() {
  if (!S.doc || S.cur < 0) return; clearTimeout(settle); settle = 0; placePage();
  wipe(bc); setT(bc); const hid = G && G.hide; for (const it of shown()) if (!hid || !hid.has(it)) drawItem(bc, it);
  V0 = { ...S.view }; base.style.transform = ''; paintTip();
}
// while the slide is being moved or zoomed, a crowded page slides as a picture and is redrawn sharp once it rests
function moved() {
  placeSel(); if (!V0 || !heavy()) return draw();
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; placePage(); const v = S.view, k = v.s / V0.s; base.style.transform = `translate(${v.x - V0.x * k}px,${v.y - V0.y * k}px) scale(${k})`; paintTip(); });
  clearTimeout(settle); settle = setTimeout(paint, 110);
}
function repaintBox(b) { // redraw one rectangle only (eraser)
  const v = S.view, k = dpr * v.s, x0 = Math.floor(b[0] * k + v.x * dpr) - 2, y0 = Math.floor(b[1] * k + v.y * dpr) - 2, x1 = Math.ceil(b[2] * k + v.x * dpr) + 2, y1 = Math.ceil(b[3] * k + v.y * dpr) + 2;
  bc.save(); bc.setTransform(1, 0, 0, 1, 0, 0); bc.beginPath(); bc.rect(x0, y0, x1 - x0, y1 - y0); bc.clip(); bc.clearRect(x0, y0, x1 - x0, y1 - y0); setT(bc);
  for (const it of shown()) { const q = bbox(it); if (q[0] < b[2] + 3 && q[2] > b[0] - 3 && q[1] < b[3] + 3 && q[3] > b[1] - 3) drawItem(bc, it); } bc.restore();
}
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2); const w = stage.clientWidth, h = stage.clientHeight;
  for (const c of [base, live, tip]) { c.width = w * dpr; c.height = h * dpr; } V0 = null; if (S.doc && S.cur >= 0) fit();
}
function fit() {
  const p = page(), W = stage.clientWidth - (document.body.classList.contains('panel') ? 276 : 0), H = stage.clientHeight - (S.barHidden ? 0 : $('#bar').offsetHeight + 8);
  const s = Math.min(W / p.w, H / p.h); S.fit = s; S.view = { s, x: (W - p.w * s) / 2, y: (H - p.h * s) / 2 }; draw(); placeSel();
}
function zoomAt(k, x = stage.clientWidth / 2, y = stage.clientHeight / 2) { const v = S.view, s = Math.max(S.fit * .2, Math.min(S.fit * 10, v.s * k)), r = s / v.s; S.view = { s, x: x - (x - v.x) * r, y: y - (y - v.y) * r }; moved(); }
const toPage = (x, y) => [(x - S.view.x) / S.view.s, (y - S.view.y) / S.view.s];

/* ---------- undo ---------- */
let hist = new WeakMap(); const H = (p = page()) => { let h = hist.get(p); if (!h) hist.set(p, h = { u: [], r: [] }); return h; };
function commit(items) { const h = H(); h.u.push(page().items); if (h.u.length > 120) h.u.shift(); h.r = []; page().items = items; changed(); }
function append(it) {
  if (it.p) it = { ...it, p: Float32Array.from(it.p) };
  const h = H(); h.u.push(page().items); if (h.u.length > 120) h.u.shift(); h.r = []; page().items = [...page().items, it];
  if (raf || settle || !V0) paint(); else { setT(bc); drawItem(bc, it); }
  paintUndo(); thumbAdd(S.cur, it); dirty();
}
function undo() { const h = H(); if (!h.u.length) return; finishSel(); h.r.push(page().items); page().items = h.u.pop(); changed(); }
function redo() { const h = H(); if (!h.r.length) return; finishSel(); h.u.push(page().items); page().items = h.r.pop(); changed(); }
function changed() { draw(); paintUndo(); thumbInk(S.cur); dirty(); }
function paintUndo() { const h = H(); $('#undo').disabled = !h.u.length; $('#redo').disabled = !h.r.length; }

/* ---------- pointer input ---------- */
let G = null, pts = new Map(), pinch = null, trail = [], penSeen = false, tap = null;
const xy = (e) => [e.clientX, e.clientY];
let lateWipe = 0; const clearLive = () => { clearTimeout(lateWipe); lateWipe = 0; wipe(lc); };
function inkStart(x, y, type) {
  clearLive(); if (raf || settle) { cancelAnimationFrame(raf); raf = 0; paint(); }
  live.style.opacity = tip.style.opacity = G.kind === 'hl' ? .38 : 1; G.q = type === 'pen' ? .72 : .58; G.rx = x; G.ry = y; G.fx = x; G.fy = y; G.n = 0;
  setT(lc); lc.strokeStyle = lc.fillStyle = G.it.c; lc.lineWidth = G.it.w; lc.lineCap = lc.lineJoin = 'round';
  lc.beginPath(); lc.arc(x, y, G.it.w / 2, 0, 7); lc.fill();
}
// each new point adds one short curve; nothing already drawn is touched again
function inkAdd(evs) {
  const p = G.it.p, v = S.view, min = 1.1 / v.s; let drew = false;
  for (const e of evs) {
    const x = (e.clientX - v.x) / v.s, y = (e.clientY - v.y) / v.s; G.rx = x; G.ry = y;
    G.fx += (x - G.fx) * G.q; G.fy += (y - G.fy) * G.q; // light hand-shake filter
    const n = p.length, ax = p[n - 2], ay = p[n - 1]; if (Math.hypot(G.fx - ax, G.fy - ay) < min) continue;
    const mx = (ax + G.fx) / 2, my = (ay + G.fy) / 2; if (!drew) { lc.beginPath(); lc.moveTo(G.mx ?? ax, G.my ?? ay); drew = true; }
    lc.quadraticCurveTo(ax, ay, mx, my); G.mx = mx; G.my = my; p.push(G.fx, G.fy);
  }
  if (drew) lc.stroke();
}
function inkEnd(g) {
  const p = g.it.p, n = p.length; if (Math.hypot(g.rx - p[n - 2], g.ry - p[n - 1]) > .3 / S.view.s) p.push(g.rx, g.ry);
  append(g.it); lastInk = performance.now(); tip.style.opacity = 1; wipe(tc);
  if (g.kind === 'hl') clearLive(); else lateWipe = setTimeout(clearLive, 40); // finished layer is on screen before the live one goes
}
stage.addEventListener('pointerdown', (e) => {
  if (!S.doc || (e.button > 0 && e.button !== 1)) return; closePop();
  if (e.pointerType === 'pen' && !penSeen) { penSeen = true; if (/iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && S.finger) { S.finger = false; savePrefs(); toast('Pencil found: finger now moves the slide, pencil writes. Change in ⋮ menu.', 5000); } }
  if (e.pointerType === 'touch') {
    pts.set(e.pointerId, xy(e));
    if (pts.size === 2 && !pinch) {
      const young = !G || (performance.now() - G.t0 < 350) || G.kind === 'pan'; // a resting palm must not break a long stroke
      if (young) { if (G && G.it) clearLive(); tip.style.opacity = 1; G = null; tap = null; startPinch(); e.preventDefault(); return; }
    }
    if (pinch || (pts.size > 1 && G)) return;
  }
  if (G) return;
  const tool = e.button === 1 || spaceDown || (e.pointerType === 'touch' && !S.finger && !['play', 'hand'].includes(S.tool)) ? 'hand' : S.tool;
  if (tool === 'play') { tap = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
  e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  const [x, y] = toPage(...xy(e)), s = S.view.s; G = { id: e.pointerId, t0: performance.now(), kind: tool, sx: e.clientX, sy: e.clientY };
  if (tool === 'hand') Object.assign(G, { kind: 'pan', v: { ...S.view } });
  else if (tool === 'pen' || tool === 'hl') G.it = { t: tool, c: S[tool].c, w: S[tool].w / s, p: [x, y] }, inkStart(x, y, e.pointerType);
  else if (tool === 'shape') G.it = { t: 'shape', k: S.shape.k, c: S.shape.c, w: S.shape.w / s, x1: x, y1: y, x2: x, y2: y };
  else if (tool === 'erase') { G.items = page().items; G.x = x; G.y = y; if (raf || settle) paint(); erase(x, y); eraseShow(); }
  else if (tool === 'laser') { trail.push({ x, y, t: performance.now(), up: true }); laserLoop(); }
  else if (tool === 'select') { selDown(x, y); draw(); }
});
// raw updates arrive ahead of the screen refresh: ink is drawn the moment the board reports it
stage.addEventListener('pointerrawupdate', (e) => { if (!G || e.pointerId !== G.id || pinch || (G.kind !== 'pen' && G.kind !== 'hl')) return; G.raw = true; const l = e.getCoalescedEvents?.() || []; inkAdd(l.length ? l : [e]); drawTip(); });
stage.addEventListener('touchstart', (e) => { if (S.doc && S.tool !== 'play' && e.cancelable) e.preventDefault(); }, { passive: false });
stage.addEventListener('pointermove', (e) => {
  if (pts.has(e.pointerId)) pts.set(e.pointerId, xy(e));
  if (S.tool === 'erase' && !pinch) showRing(e);
  if (pinch) return movePinch();
  if (!G || e.pointerId !== G.id) return; e.preventDefault();
  const list = e.getCoalescedEvents?.() || []; const evs = list.length ? list : [e];
  const [x, y] = toPage(...xy(e));
  if (G.kind === 'pan') { S.view = { ...G.v, x: G.v.x + e.clientX - G.sx, y: G.v.y + e.clientY - G.sy }; return moved(); }
  if (G.kind === 'pen' || G.kind === 'hl') {
    if (!G.raw) inkAdd(evs);
    const f = e.getPredictedEvents?.()[0]; G.pr = f && Math.hypot(f.clientX - e.clientX, f.clientY - e.clientY) < 40 ? toPage(...xy(f)) : null; return drawTip();
  }
  if (G.kind === 'shape') {
    let X = x, Y = y; const dx = x - G.it.x1, dy = y - G.it.y1, k = G.it.k;
    if (/^(line|dash|arrow|darrow)$/.test(k)) { const L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), q = Math.round(a / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(a - q) < .05) { X = G.it.x1 + L * Math.cos(q); Y = G.it.y1 + L * Math.sin(q); } }
    else if (/^(rect|ellipse)$/.test(k) && (e.shiftKey || Math.abs(Math.abs(dx) - Math.abs(dy)) < .07 * Math.max(Math.abs(dx), Math.abs(dy)))) { const m = Math.max(Math.abs(dx), Math.abs(dy)); X = G.it.x1 + Math.sign(dx) * m; Y = G.it.y1 + Math.sign(dy) * m; }
    G.it = { ...G.it, x2: X, y2: Y }; return drawTip();
  }
  if (G.kind === 'erase') { const r = S.er.w / 2 / S.view.s, d = Math.hypot(x - G.x, y - G.y), n = Math.max(1, Math.ceil(d / r)); for (let i = 1; i <= n; i++) erase(G.x + (x - G.x) * i / n, G.y + (y - G.y) * i / n); G.x = x; G.y = y; return eraseShow(); }
  if (G.kind === 'laser') { for (const q of evs) { const [a, b] = toPage(...xy(q)); trail.push({ x: a, y: b, t: performance.now() }); } return; }
  if (G.kind === 'select') return selMove(x, y);
});
function up(e) {
  pts.delete(e.pointerId); if (e.pointerType !== 'mouse') ring.hidden = true;
  if (pinch) { if (pts.size < 2) { pinch = null; if (pts.size) pts.clear(); } return; }
  if (tap && tap.id === e.pointerId) { const t = tap; tap = null; if (e.type === 'pointerup' && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12) playTap(e); return; }
  if (!G || e.pointerId !== G.id) return; const g = G; G = null;
  if (g.kind === 'pen' || g.kind === 'hl') return inkEnd(g);
  else if (g.kind === 'shape') { if (Math.hypot(g.it.x2 - g.it.x1, g.it.y2 - g.it.y1) * S.view.s > 6) append(g.it); return drawTip(); }
  else if (g.kind === 'erase') { if (g.box) { eraseFlush(g); } if (g.items !== page().items) { const h = H(); h.u.push(page().items); h.r = []; page().items = g.items; paintUndo(); thumbInk(S.cur); dirty(); } lastInk = performance.now(); return; }
  else if (g.kind === 'select') selUp(g);
  draw();
}
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('pointerleave', () => { ring.hidden = true; });
stage.addEventListener('contextmenu', (e) => e.preventDefault());
stage.addEventListener('wheel', (e) => { if (!S.doc) return; e.preventDefault(); if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * (Math.abs(e.deltaY) < 40 ? .01 : .0022)), e.clientX, e.clientY); else { S.view = { ...S.view, x: S.view.x - e.deltaX, y: S.view.y - e.deltaY }; moved(); } }, { passive: false });
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, (e) => e.preventDefault());
function startPinch() { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, v: { ...S.view } }; clearLive(); draw(); }
function movePinch() {
  const [a, b] = [...pts.values()]; if (!b) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, v = pinch.v;
  let s = Math.max(S.fit * .2, Math.min(S.fit * 10, v.s * d / pinch.d)); if (Math.abs(s / v.s - 1) < .04) s = v.s; const r = s / v.s; S.view = { s, x: x - (pinch.x - v.x) * r, y: y - (pinch.y - v.y) * r }; moved();
}
function playTap(e) {
  if (e.target.closest('a,video,audio,button,[role=link],[role=button]')) return;
  const p = page(), t = T(p), n = e.target.closest('[data-spid]'); let q = n;
  while (q) { const s = t.trig[q.dataset.spid]; if (s) { const k = p.trig[q.dataset.spid] || 0; if (k < s.length) { play(layers.get(p).el, s[k], p.w, p.h); p.trig[q.dataset.spid] = k + 1; dirty(); } return; } q = q.parentElement?.closest('[data-spid]'); }
  next();
}
function erase(x, y) {
  const r = S.er.w / 2 / S.view.s; let ch = false; const out = [];
  for (const it of G.items) { if (S.er.mode === 'whole') { if (hit(it, x, y, r)) { ch = true; grow(bbox(it)); } else out.push(it); } else { const q = rub(it, x, y, r); if (q) { ch = true; grow(bbox(it)); for (const n of q) { n.p = Float32Array.from(n.p); out.push(n); } } else out.push(it); } }
  if (ch) G.items = out;
}
const grow = (b) => { const o = G.box; G.box = o ? [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])] : [...b]; };
function eraseFlush(g) { const b = g.box; g.box = null; if (b) { const k = G; G = g; repaintBox(b); G = k; } }
let er = 0; function eraseShow() { if (!er) er = requestAnimationFrame(() => { er = 0; if (G?.box) eraseFlush(G); }); }
const ring = $('#ring'); function showRing(e) { ring.hidden = e.pointerType === 'touch' && !e.pressure && !G; ring.style.cssText = `width:${S.er.w}px;height:${S.er.w}px;transform:translate(${e.clientX - S.er.w / 2}px,${e.clientY - S.er.w / 2}px)`; }

/* ---------- live layer: current stroke, selection, laser ---------- */
let tipBox = null;
function paintTip() {
  const lc = tc, s = S.view.s, ink = G?.it?.p;
  if (tipBox && ink) { lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(...tipBox); } else wipe(lc); // while writing, clear only the nib area
  tipBox = null; setT(lc);
  if (G?.it?.p) { // gap between the drawn ink and the nib, plus one predicted step
    const p = G.it.p, n = p.length; lc.strokeStyle = G.it.c; lc.lineWidth = G.it.w; lc.lineCap = lc.lineJoin = 'round'; lc.beginPath(); lc.moveTo(G.mx ?? p[0], G.my ?? p[1]); lc.quadraticCurveTo(p[n - 2], p[n - 1], G.rx, G.ry); if (G.pr) lc.lineTo((G.rx + G.pr[0]) / 2, (G.ry + G.pr[1]) / 2); lc.stroke();
    const xs = [G.mx ?? p[0], p[n - 2], G.rx, G.pr ? G.pr[0] : G.rx], ys = [G.my ?? p[1], p[n - 1], G.ry, G.pr ? G.pr[1] : G.ry], m = G.it.w / 2 * s * dpr + 4, k = s * dpr, x0 = Math.floor(Math.min(...xs) * k + S.view.x * dpr - m), y0 = Math.floor(Math.min(...ys) * k + S.view.y * dpr - m);
    tipBox = [x0, y0, Math.ceil(Math.max(...xs) * k + S.view.x * dpr + m) - x0, Math.ceil(Math.max(...ys) * k + S.view.y * dpr + m) - y0]; return;
  }
  if (G?.it) drawItem(lc, G.it);
  if (G?.lasso) { lc.setLineDash([6 / s, 5 / s]); lc.strokeStyle = '#3aa0ff'; lc.lineWidth = 2 / s; lc.beginPath(); for (let i = 0; i < G.lasso.length; i += 2) lc.lineTo(G.lasso[i], G.lasso[i + 1]); lc.stroke(); lc.setLineDash([]); }
  if (S.sel.length) {
    const its = G?.m ? S.sel.map((i) => xform(i, G.m)) : S.sel; if (G?.m) its.forEach((i) => drawItem(lc, i));
    const b = unionBox(its), q = 6 / s; lc.setLineDash([7 / s, 5 / s]); lc.strokeStyle = '#3aa0ff'; lc.lineWidth = 2 / s; lc.strokeRect(b[0] - q, b[1] - q, b[2] - b[0] + 2 * q, b[3] - b[1] + 2 * q); lc.setLineDash([]);
    lc.fillStyle = '#3aa0ff'; lc.beginPath(); lc.arc(b[2] + q, b[3] + q, 10 / s, 0, 7); lc.fill();
  }
  if (trail.length) { const now = performance.now(); lc.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i]; if (b.up) continue; const k = 1 - (now - b.t) / 900; if (k <= 0) continue; lc.strokeStyle = `rgba(255,45,45,${k})`; lc.lineWidth = (3 + 6 * k) / s; lc.beginPath(); lc.moveTo(a.x, a.y); lc.lineTo(b.x, b.y); lc.stroke(); } const l = trail.at(-1); if (G?.kind === 'laser') { lc.fillStyle = '#ff2d2d'; lc.beginPath(); lc.arc(l.x, l.y, 8 / s, 0, 7); lc.fill(); } }
}
let lz = 0; function laserLoop() { if (lz) return; const f = () => { const n = performance.now(); trail = trail.filter((p, i) => n - p.t < 900 || (G?.kind === 'laser' && i === trail.length - 1)); paintTip(); lz = trail.length ? requestAnimationFrame(f) : 0; }; lz = requestAnimationFrame(f); }

/* ---------- select ---------- */
function selDown(x, y) {
  const r = 14 / S.view.s;
  if (S.sel.length) { const b = unionBox(S.sel), q = 6 / S.view.s;
    if (Math.hypot(x - b[2] - q, y - b[3] - q) < r * 2) { G.mode = 'scale'; G.b = b; }
    else if (x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r) G.mode = 'move'; }
  if (!G.mode) { const h = page().items.findLast((i) => hit(i, x, y, r * .8)); if (h) { S.sel = [h]; G.mode = 'move'; } else { S.sel = []; G.lasso = [x, y]; } }
  if (G.mode) { G.hide = new Set(S.sel); G.m = { k: 1, dx: 0, dy: 0, ox: 0, oy: 0 }; } G.x = x; G.y = y; $('#selbar').hidden = true;
}
function selMove(x, y) {
  if (G.lasso) G.lasso.push(x, y); else if (G.mode === 'move') G.m = { ...G.m, dx: x - G.x, dy: y - G.y };
  else { const b = G.b, d = Math.hypot(b[2] - b[0], b[3] - b[1]) || 1; G.m = { k: Math.max(.1, ((x - b[0]) * (b[2] - b[0]) + (y - b[1]) * (b[3] - b[1])) / (d * d)), ox: b[0], oy: b[1], dx: 0, dy: 0 }; }
  drawTip();
}
function selUp(g) {
  if (g.lasso) S.sel = g.lasso.length > 6 ? page().items.filter((i) => inLasso(i, g.lasso)) : [];
  else if (g.m && (Math.hypot(g.m.dx, g.m.dy) * S.view.s > 3 || g.m.k !== 1)) swapSel((i) => xform(i, g.m));
  placeSel();
}
function swapSel(f) { const m = new Map(S.sel.map((i) => [i, f(i)])); S.sel = [...m.values()]; commit(page().items.map((i) => m.get(i) || i)); }
function finishSel() { if (S.sel.length) { S.sel = []; placeSel(); draw(); } }
function placeSel() { const e = $('#selbar'); e.hidden = !S.sel.length; if (!S.sel.length) return; const b = unionBox(S.sel), v = S.view, x = (b[0] + b[2]) / 2 * v.s + v.x, y = b[1] * v.s + v.y - 70; e.style.left = Math.max(90, Math.min(innerWidth - 90, x)) + 'px'; e.style.top = Math.max(8, y) + 'px'; }
$('#sdel').onclick = () => { const s = new Set(S.sel); S.sel = []; placeSel(); commit(page().items.filter((i) => !s.has(i))); };
$('#sdup').onclick = () => { const d = 24 / S.view.s, c = S.sel.map((i) => xform(i, { k: 1, ox: 0, oy: 0, dx: d, dy: d })); S.sel = c; commit([...page().items, ...c]); placeSel(); };

/* ---------- toolbar ---------- */
const COL = ['#ffffff', '#111318', '#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#00d5ff', '#1677ff', '#c04dff', '#ff4fa3'];
const pop = $('#pop'); let popFor = ''; function closePop() { pop.hidden = true; popFor = ''; }
function openPop(btn, key, html, wire) {
  if (popFor === key) return closePop(); pop.innerHTML = html; pop.hidden = false; popFor = key; wire?.(pop);
  const r = btn.getBoundingClientRect(), w = pop.offsetWidth; pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; pop.style.bottom = innerHeight - r.top + 14 + 'px';
}
const colours = (o) => `<div class="row">${COL.map((c) => `<button class="sw${c === o.c ? ' on' : ''}" data-c="${c}" style="--c:${c}" aria-label="Colour ${c}"></button>`).join('')}<label class="sw any" aria-label="Any colour"><input type="color" value="${o.c}"></label></div>`;
const sizes = (o, l) => `<div class="row">${l.map((w) => `<button class="sz${w === o.w ? ' on' : ''}" data-w="${w}" aria-label="Size ${w}"><i style="width:${Math.min(w, 34)}px;height:${Math.min(w, 34)}px"></i></button>`).join('')}</div>`;
function wireInk(o, re) { return (p) => { p.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) o.c = b.dataset.c; if (b.dataset.w) o.w = +b.dataset.w; if (b.dataset.k) o.k = b.dataset.k; p.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('on', x.dataset.c === o.c)); p.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('on', +x.dataset.w === o.w)); p.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', x.dataset.k === o.k)); re(); }; const i = p.querySelector('input[type=color]'); if (i) i.oninput = () => { o.c = i.value; re(); }; }; }
const shapeIcon = (k) => { const it = { t: 'shape', k, w: 1, x1: 4, y1: /^(line|dash|arrow|darrow)$/.test(k) ? 28 : 5, x2: 30, y2: /^(line|dash|arrow|darrow)$/.test(k) ? 6 : 28 }; return `<svg viewBox="0 0 34 34"><path d="${segs(it).map((s) => 'M' + s.map((v, i) => (i && i % 2 === 0 ? 'L' : '') + v.toFixed(1)).join(' ')).join('')}" ${k === 'dash' ? 'stroke-dasharray="4 4"' : ''}/></svg>`; };
const upd = () => { paintBar(); savePrefs(); };
const OPT = {
  pen: (b) => openPop(b, 'pen', colours(S.pen) + sizes(S.pen, [2, 4, 6, 10, 16]), wireInk(S.pen, upd)),
  hl: (b) => openPop(b, 'hl', colours(S.hl) + sizes(S.hl, [14, 22, 34]), wireInk(S.hl, upd)),
  shape: (b) => openPop(b, 'shape', `<div class="grid">${Object.keys(SHAPES).map((k) => `<button class="sh${k === S.shape.k ? ' on' : ''}" data-k="${k}" title="${SHAPES[k]}" aria-label="${SHAPES[k]}">${shapeIcon(k)}</button>`).join('')}</div>` + colours(S.shape) + sizes(S.shape, [2, 4, 6, 10]), wireInk(S.shape, upd)),
  erase: (b) => openPop(b, 'erase', `<div class="row seg"><button data-m="part">Rub part</button><button data-m="whole">Whole stroke</button></div>${sizes(S.er, [18, 34, 60, 110])}<button class="wide danger" id="clr">Clear this slide</button>`, (p) => { const m = () => p.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x.dataset.m === S.er.mode)); m(); wireInk(S.er, upd)(p); const f = p.onclick; p.onclick = (e) => { const q = e.target.closest('[data-m]'); if (q) { S.er.mode = q.dataset.m; m(); savePrefs(); } else if (e.target.id === 'clr') { if (page().items.length) commit([]); closePop(); toast('Slide cleared. Undo brings it back.'); } else f(e); }; }),
};
function tool(t) { if (t !== 'select') finishSel(); S.tool = t; ring.hidden = true; stage.dataset.tool = t; paintBar(); draw(); }
function cursor() {
  const c = { pen: S.pen.c, hl: S.hl.c, shape: S.shape.c, laser: '#ff2d2d' }[S.tool]; if (!c) return void (stage.style.cursor = '');
  const o = lumOf(c) > .5 ? '#000' : '#fff'; stage.style.cursor = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><circle cx="8" cy="8" r="3.2" fill="${c}" stroke="${o}" stroke-opacity=".6"/></svg>`)}") 8 8, default`;
}
function paintBar() { cursor(); document.querySelectorAll('#tools [data-tool]').forEach((b) => { b.classList.toggle('on', b.dataset.tool === S.tool); b.setAttribute('aria-pressed', b.dataset.tool === S.tool); }); for (const k of ['pen', 'hl', 'shape']) $(`#tools [data-tool=${k}]`).style.setProperty('--ink', S[k].c); }
$('#tools').onclick = (e) => { const b = e.target.closest('[data-tool]'); if (!b) return; const t = b.dataset.tool; if (t !== S.tool) { closePop(); tool(t); } if (OPT[t]) OPT[t](b); else closePop(); };
$('.ui').addEventListener('click', (e) => { if (e.detail) e.target.closest('button')?.blur(); });
$('#undo').onclick = undo; $('#redo').onclick = redo;
document.querySelectorAll('.next').forEach((b) => b.onclick = () => { closePop(); next(); }); document.querySelectorAll('.prev').forEach((b) => b.onclick = () => { closePop(); prev(); });
$('#zin').onclick = () => zoomAt(1.25); $('#zout').onclick = () => zoomAt(.8); $('#zoomv').onclick = fit;
$('#add').onclick = (e) => openPop(e.currentTarget, 'add', `<p>New blank page after this slide</p><div class="row bgs">${[['white', 'White'], ['black', 'Black'], ['green', 'Green'], ['graph', 'Graph']].map(([k, n]) => `<button data-bg="${k}"><i class="${k}"></i>${n}</button>`).join('')}</div>`, (p) => { p.onclick = (ev) => { const b = ev.target.closest('[data-bg]'); if (b) { closePop(); addPage(b.dataset.bg); } }; });
$('#menu').onclick = (e) => openPop(e.currentTarget, 'menu', `<button class="wide" data-a="open">Open another file</button><button class="wide" data-a="replay">Replay animations on this slide</button><label class="wide chk"><input type="checkbox" id="oa" ${S.anim ? 'checked' : ''}>Play PPT animations</label><label class="wide chk"><input type="checkbox" id="of" ${S.finger ? 'checked' : ''}>Write with finger</label><label class="wide chk"><input type="checkbox" id="ol" ${S.fast ? 'checked' : ''}><span>Fast ink<small>Turn off only if writing flickers</small></span></label><button class="wide" data-a="home">Close and go to start</button>`, (p) => {
  p.onclick = (ev) => { const a = ev.target.dataset.a; if (!a) return; closePop(); if (a === 'open') $('#file').click(); if (a === 'replay') replay(); if (a === 'home') closeDoc().then(() => home(true)); };
  p.querySelector('#oa').onchange = (ev) => { S.anim = ev.target.checked; savePrefs(); const L = layers.get(page()), t = page().type === 'ppt' && timings.get(page().src); if (t) setState(L.el, t, S.anim ? page().step : 1e9, page().trig); paintNav(); };
  p.querySelector('#ol').onchange = (ev) => { S.fast = ev.target.checked; savePrefs(); makeLive(); };
  p.querySelector('#of').onchange = (ev) => { S.finger = ev.target.checked; savePrefs(); };
});
$('#save').onclick = (e) => openPop(e.currentTarget, 'save', `<button class="wide" data-a="pdf"><b>PDF, all slides</b><small>Slides with your writing, ready to share</small></button><button class="wide" data-a="ink"><b>PDF, only slides I wrote on</b><small>Skips untouched slides</small></button><button class="wide" data-a="png"><b>This slide as image</b><small>PNG</small></button><button class="wide" data-a="board"><b>Editable board file</b><small>Open it here later and keep writing</small></button>`, (p) => { p.onclick = (ev) => { const a = ev.target.closest('[data-a]')?.dataset.a; if (a) { closePop(); save(a); } }; });
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function full() { const d = document.documentElement; if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f) return toast('Full screen is not supported in this browser.'); Promise.resolve(f.call(d, { navigationUI: 'hide' })).catch(() => toast('Tap Full screen once more.')); } }
$('#full').onclick = full; for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => $('#full').classList.toggle('on', !!fsEl()));
function bar(h) { S.barHidden = h; document.body.classList.toggle('nobar', h); closePop(); if (S.doc) fit(); } $('#hide').onclick = () => bar(true); $('#showbar').onclick = () => bar(false);
function paintNav() {
  const n = S.doc.pages.length, p = page(), t = T(p); $('#count').textContent = `${S.cur + 1} / ${n}`; document.querySelectorAll('.prev').forEach((b) => b.disabled = S.cur === 0); document.querySelectorAll('.next').forEach((b) => { b.disabled = S.cur === n - 1 && p.step >= t.steps.length; b.classList.toggle('more', p.step < t.steps.length); });
  paintUndo();
  document.querySelectorAll('#list>li').forEach((l, i) => l.classList.toggle('on', i === S.cur)); if (document.body.classList.contains('panel')) $('#list>li.on')?.scrollIntoView({ block: 'nearest' });
}

/* ---------- slide list ---------- */
let io; const TW = 208;
function buildPanel() {
  io?.disconnect(); const ul = $('#list'); ul.querySelectorAll('li').forEach((l) => l._h?.dispose()); ul.replaceChildren();
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !e.target._done) { e.target._done = true; thumb(e.target); } }), { root: $('#panel'), rootMargin: '300px' });
  S.doc.pages.forEach((p, i) => { const li = document.createElement('li'); li._p = p; li.innerHTML = `<button class="th" aria-label="Slide ${i + 1}" style="height:${TW * p.h / p.w}px"><span class="im"></span><canvas width="${TW * 2}" height="${Math.round(TW * 2 * p.h / p.w)}"></canvas></button><span class="no">${i + 1}</span>${p.type === 'blank' || p.type === 'img' ? '<button class="rm" aria-label="Delete page">✕</button>' : ''}`; li.querySelector('.th').onclick = () => go(i); const r = li.querySelector('.rm'); if (r) r.onclick = () => { if (S.doc.pages.length < 2) return; if (p.items.length && !r.dataset.ok) { r.dataset.ok = 1; return toast('This page has writing. Tap ✕ again to delete it.'); } delPage(i); }; ul.appendChild(li); io.observe(li); });
}
async function thumb(li) {
  const p = li._p, d = li.querySelector('.im'); inkTo(li);
  if (p.type === 'ppt') li._h = viewer.renderThumbnailToContainer(p.src, d, { width: TW });
  else if (p.type === 'pdf') { const c = await pdfCanvas(p, TW * 2); c.style.width = TW + 'px'; d.replaceChildren(c); }
  else if (p.type === 'img') { const i = new Image(); i.src = p.img; i.style.width = TW + 'px'; d.appendChild(i); }
  else { const b = blankEl(p); b.style.transformOrigin = '0 0'; b.style.transform = `scale(${TW / p.w})`; d.appendChild(b); }
}
function inkTo(li) { const c = li.querySelector('canvas').getContext('2d'); wipe(c); const k = TW * 2 / li._p.w; c.setTransform(k, 0, 0, k, 0, 0); li._p.items.forEach((i) => drawItem(c, i)); }
const panelOn = () => document.body.classList.contains('panel');
const thumbInk = (i) => { const l = $('#list').children[i]; if (!l?._done) return; l._old = true; if (panelOn()) idle(freshThumbs); };
function thumbAdd(i, it) { const l = $('#list').children[i]; if (!l?._done) return; if (l._old || !panelOn()) { l._old = true; return; } idle(() => { if (!l._old) drawItem(l.querySelector('canvas').getContext('2d'), it); }); }
function freshThumbs() { for (const l of $('#list').children) if (l._old) { l._old = false; inkTo(l); } }
$('#slides').onclick = () => { closePop(); const on = document.body.classList.toggle('panel'); $('#slides').classList.toggle('on', on); paintNav(); fit(); if (on) freshThumbs(); }; $('#pclose').onclick = () => $('#slides').click();

/* ---------- saving ---------- */
let dT; function dirty() { clearTimeout(dT); dT = setTimeout(tick, 1500); }
function tick() { if (busyInk()) dT = setTimeout(tick, 600); else idle(() => busyInk() ? dirty() : saveNow()); }
async function saveNow() { clearTimeout(dT); const d = S.doc; if (!d) return; try { await store.putMeta({ id: d.id, name: d.name, kind: d.kind, pages: d.pages, cur: Math.max(0, S.cur), time: Date.now() }); } catch { /* storage blocked; Save still works */ } }
addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); }); addEventListener('beforeunload', () => { saveNow(); });
async function pageCanvas(p, width) {
  const k = width / p.w; let im = null, bg = '#ffffff', tmp = null, h = null;
  if (p.type === 'pdf') im = await pdfCanvas(p, width);
  else if (p.type === 'img') { im = new Image(); im.src = p.img; await im.decode(); }
  else { tmp = document.createElement('div'); tmp.className = 'layer'; tmp.style.width = p.w + 'px'; tmp.style.height = p.h + 'px'; $('#off').appendChild(tmp); try { if (p.type === 'ppt') { h = viewer.renderSlideToContainer(p.src, tmp, 1); await h?.ready; } else { tmp.appendChild(blankEl(p)); bg = BG[p.bg]; } im = await domToImage(tmp.firstElementChild, p.w, p.h, k, fontCss); } finally { h?.dispose(); tmp.remove(); } }
  return compose(im, p, k, bg);
}
function download(b, n) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Saved: ' + n + ' (in Downloads)', 4000); }
async function save(kind) {
  const d = S.doc, stamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-'), nm = d.name + ' ' + stamp; let failed = [];
  try {
    if (kind === 'board') { await busy('Saving…'); const z = new JSZip(); z.file('board.json', JSON.stringify({ name: d.name, kind: d.kind, pages: d.pages }, (k, v) => v instanceof Float32Array ? Array.from(v, (n) => Math.round(n * 100) / 100) : v)); if (srcBlob) z.file('source', srcBlob); download(await z.generateAsync({ type: 'blob', compression: 'DEFLATE' }), nm + '.board'); return busy(''); }
    if (kind === 'png') { await busy('Saving…'); download(await toBlob(await pageCanvas(page(), 2560), 'image/png'), `${nm} slide ${S.cur + 1}.png`); return busy(''); }
    const list = kind === 'ink' ? d.pages.filter((p) => p.items.length) : d.pages; if (!list.length) return toast('Nothing is written on any slide yet.');
    const doc = new Pdf(); for (const [i, p] of list.entries()) {
      await busy(`Making PDF… ${i + 1} of ${list.length}`); let c; try { c = await pageCanvas(p, 1920); } catch (e) { console.error(e); failed.push(d.pages.indexOf(p) + 1); c = compose(null, p, 1920 / p.w, '#ffffff'); }
      doc.add(new Uint8Array(await rd(await toBlob(c, 'image/jpeg', .9))), c.width, c.height); c.width = 0;
    }
    download(doc.end(), nm + '.pdf'); if (failed.length) toast('PDF saved, but the slide background could not be added on: ' + failed.join(', '), 9000);
  } catch (e) { console.error(e); toast('Saving failed. Your writing is still on the board.', 6000); }
  busy('');
}

/* ---------- start screen ---------- */
async function home(on) {
  document.body.classList.toggle('home', on); art(on); if (!on) return; document.body.classList.remove('panel'); $('#slides').classList.remove('on'); document.title = 'Satyansh’s Smart Board'; const ul = $('#recent'); ul.replaceChildren();
  try { const l = (await store.list()).slice(0, 8); $('#rwrap').hidden = !l.length; for (const m of l) { const b = document.createElement('li'); b.innerHTML = '<button class="go"><b></b><small></small></button><button class="rm" aria-label="Remove">✕</button>'; b.querySelector('b').textContent = m.name; const w = m.pages.filter((p) => p.items.length).length; b.querySelector('small').textContent = `${m.pages.length} slide${m.pages.length > 1 ? "s" : ""} · written on ${w} · ${new Date(m.time).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`; b.querySelector('.go').onclick = () => openRecent(m); b.querySelector('.rm').onclick = async () => { await store.del(m.id); home(true); }; ul.appendChild(b); } } catch { $('#rwrap').hidden = true; }
}
$('#file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
$('#openb').onclick = () => $('#file').click();
$('#blankb').onclick = async () => { await closeDoc(); await start({ id: uid(), name: 'Board', kind: 'none', pages: [newPage({ bg: 'black' })] }, 0); };
addEventListener('dragover', (e) => e.preventDefault()); addEventListener('drop', (e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) openFile(f); });
let spaceDown = false;
addEventListener('keydown', (e) => {
  if (!S.doc || /INPUT/.test(e.target.tagName) && e.target.type !== 'checkbox') return; const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey;
  if (c) { if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if (k === 'y') { e.preventDefault(); redo(); } else if (k === 's') { e.preventDefault(); save('pdf'); } else if (k === '=' || k === '+') { e.preventDefault(); zoomAt(1.25); } else if (k === '-') { e.preventDefault(); zoomAt(.8); } else if (k === '0') { e.preventDefault(); fit(); } return; }
  if (['arrowright', 'arrowdown', 'pagedown', 'enter'].includes(k)) { e.preventDefault(); next(); } else if (['arrowleft', 'arrowup', 'pageup'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === ' ') { e.preventDefault(); spaceDown = true; } else if ((k === 'delete' || k === 'backspace') && S.sel.length) $('#sdel').click(); else if (k === 'escape') { closePop(); finishSel(); }
  else { const t = { v: 'play', s: 'select', p: 'pen', h: 'hl', e: 'erase', g: 'shape', m: 'hand', l: 'laser' }[k]; if (t) tool(t); else if (k === 'f') full(); }
});
addEventListener('keyup', (e) => { if (e.key === ' ') spaceDown = false; });
new ResizeObserver(resize).observe(stage);
makeLive(); tool('pen'); home(true); boards(); window.__board = S;
