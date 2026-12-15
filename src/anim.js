// Reads PowerPoint click builds from slide XML and plays them on the rendered slide
const kids = (n, name) => [...n.children].filter((c) => c.localName === name);
const all = (n, name) => [...n.getElementsByTagNameNS('*', name)];
function effects(par) {
  let cts = all(par, 'cTn').filter((c) => c.hasAttribute('presetClass'));
  const out = []; let start = 0, end = 0;
  for (const c of cts) {
    const tg = all(c, 'spTgt')[0]; if (!tg) continue;
    const pr = all(tg, 'pRg')[0];
    const cond = kids(c, 'stCondLst')[0]?.children[0]; const delay = +(cond?.getAttribute('delay')) || 0;
    const dur = Math.min(4000, Math.max(0, ...all(c, 'cTn').map((x) => +x.getAttribute('dur') || 0)));
    const nt = c.getAttribute('nodeType') || '';
    if (nt.startsWith('after')) start = end;
    const at = start + delay; end = Math.max(end, at + dur);
    out.push({ id: tg.getAttribute('spid'), p: pr ? [+pr.getAttribute('st'), +pr.getAttribute('end')] : null, cls: c.getAttribute('presetClass'), pid: +c.getAttribute('presetID'), sub: +c.getAttribute('presetSubtype') || 0, at, dur });
  }
  if (!cts.length) for (const s of [...all(par, 'set'), ...all(par, 'animEffect')]) {
    const tg = all(s, 'spTgt')[0]; if (!tg) continue;
    const eff = s.localName === 'animEffect' ? s.getAttribute('transition') : all(s, 'strVal')[0]?.getAttribute('val') === 'hidden' ? 'out' : all(s, 'attrName')[0]?.textContent === 'style.visibility' ? 'in' : '';
    if (!eff) continue;
    out.push({ id: tg.getAttribute('spid'), p: null, cls: eff === 'out' ? 'exit' : 'entr', pid: 10, sub: 0, at: 0, dur: 400 });
  }
  return { fx: out, first: cts[0]?.getAttribute('nodeType') || 'clickEffect' };
}
export function parseTiming(xml) {
  const r = { steps: [], auto: false, trig: {} };
  if (!/<p:timing/.test(xml)) return r;
  const d = new DOMParser().parseFromString(xml, 'application/xml');
  for (const seq of all(d, 'seq')) {
    const ct = kids(seq, 'cTn')[0]; if (!ct) continue;
    const list = kids(ct, 'childTnLst')[0]; if (!list) continue;
    const steps = kids(list, 'par').map(effects).filter((s) => s.fx.length);
    if (!steps.length) continue;
    if (ct.getAttribute('nodeType') === 'interactiveSeq') {
      const sp = all(kids(ct, 'stCondLst')[0] || ct, 'spTgt')[0]?.getAttribute('spid');
      if (sp) (r.trig[sp] ||= []).push(...steps.map((s) => s.fx));
    } else { r.auto = !steps[0].first.startsWith('click'); r.steps.push(...steps.map((s) => s.fx)); }
  }
  return r;
}
function els(root, f) {
  const e = root.querySelector(`[data-spid="${CSS.escape(f.id)}"]`); if (!e) return [];
  if (!f.p) return [e];
  const o = []; for (let i = f.p[0]; i <= f.p[1]; i++) { const q = e.querySelector(`[data-para="${i}"]`); if (q) o.push(q); } return o;
}
const show = (e, v) => { e.style.visibility = v ? '' : 'hidden'; };
const key = (f) => f.id + ':' + (f.p || '');
// put slide in the state it has after n main steps and the given trigger counts
export function setState(root, T, n, tr = {}) {
  root.getAnimations?.({ subtree: true }).forEach((a) => a.cancel());
  const st = new Map(); const seqs = [[T.steps, n], ...Object.entries(T.trig).map(([k, s]) => [s, tr[k] || 0])];
  for (const [s] of seqs) for (const fx of s) for (const f of fx) if (!st.has(key(f)) && (f.cls === 'entr' || f.cls === 'exit')) st.set(key(f), [f, f.cls !== 'entr']);
  for (const [s, k] of seqs) s.slice(0, k).forEach((fx) => fx.forEach((f) => { if (f.cls === 'entr' || f.cls === 'exit') st.set(key(f), [f, f.cls === 'entr']); }));
  for (const [f, v] of st.values()) els(root, f).forEach((e) => show(e, v));
}
export function play(root, fx, W, H) {
  for (const f of fx) for (const e of els(root, f)) {
    const dur = Math.max(f.pid === 1 ? 1 : 250, Math.min(f.dur || 400, 2500)), o = { duration: dur, delay: f.at, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' };
    if (f.cls === 'emph') { e.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { ...o, duration: Math.max(dur, 500) }); continue; }
    if (f.cls !== 'entr' && f.cls !== 'exit') continue;
    const inn = f.cls === 'entr'; show(e, true);
    const clip = { 1: 'inset(0 0 100% 0)', 4: 'inset(100% 0 0 0)', 2: 'inset(0 0 0 100%)', 8: 'inset(0 100% 0 0)' };
    const off = { 1: `0px ${-H}px`, 4: `0px ${H}px`, 2: `${W}px 0px`, 8: `${-W}px 0px` };
    let a;
    if (f.pid === 1) a = [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }];
    else if (f.pid === 2) a = [{ translate: off[f.sub] || off[4] }, { translate: '0px 0px' }];
    else if (f.pid === 22 || f.pid === 16 || f.pid === 18) a = [{ clipPath: clip[f.sub] || clip[8] }, { clipPath: 'inset(0 0 0 0)' }];
    else if ([23, 53, 31, 17].includes(f.pid)) a = [{ scale: .1, opacity: 0 }, { scale: 1, opacity: 1 }];
    else a = [{ opacity: 0 }, { opacity: 1 }];
    const an = e.animate(inn ? a : [...a].reverse().map(({ offset, ...k }) => k), { ...o, fill: inn ? 'backwards' : 'both' });
    if (!inn) an.onfinish = () => { show(e, false); an.cancel(); };
  }
}
