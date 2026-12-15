# Recreates src/renderer.js from the original package:
#   npm install --no-save @aiden0z/pptx-renderer@1.4.0 && python3 tools/patch_renderer.py
p='node_modules/@aiden0z/pptx-renderer/dist/aiden0z-pptx-renderer.es.js'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# node + paragraph markers for animation
r('''function Ya(e, t) {
  if (e.hidden) return null;''','''function Ya(e, t) {
  const el0 = Ya0(e, t);
  if (el0 && t.nodeOrigin !== "master" && t.nodeOrigin !== "layout" && el0.dataset) el0.dataset.spid = e.id;
  return el0;
}
function Ya0(e, t) {
  if (e.hidden) return null;''')
r('const P = document.createElement("div");\n    P.style.width = "100%"','const P = document.createElement("div");\n    P.dataset.para = E;\n    P.style.width = "100%"')
# maths: complete OMML
r('''      case "func":
        return Ym(e);
      default:
        return;''','''      case "func":
        return Ym(e);
      default:
        return omX(e);''')
r('function Ul(e) {','''function omKid(e, n) { return Vn(e, n) || { kind: "row", children: [] }; }
function omVal(e, pr, n, d) { const p = gi(e, pr), c = p && p.child(n); return c && c.exists() ? c.attr("val") ?? d : d; }
function omOn(e, pr, n) { const v = omVal(e, pr, n, null); const p = gi(e, pr); return !!(p && p.child(n).exists()) && v !== "0" && v !== "off" && v !== "false"; }
function omX(e) {
  const x = (op, o) => ({ kind: "x", op, ...o });
  switch (e.localName) {
    case "acc": return x("over", { a: omKid(e, "e"), ch: omVal(e, "accPr", "chr", "\\u0302"), acc: !0 });
    case "bar": return x(omVal(e, "barPr", "pos", "bot") === "top" ? "over" : "under", { a: omKid(e, "e"), ch: "\\u00AF" });
    case "groupChr": return x(omVal(e, "groupChrPr", "pos", "bot") === "top" ? "over" : "under", { a: omKid(e, "e"), ch: omVal(e, "groupChrPr", "chr", "\\u23DF") });
    case "limLow": return x("under", { a: omKid(e, "e"), b: omKid(e, "lim") });
    case "limUpp": return x("over", { a: omKid(e, "e"), b: omKid(e, "lim") });
    case "sPre": return x("pre", { a: omKid(e, "e"), b: omKid(e, "sub"), c: omKid(e, "sup") });
    case "borderBox": return x("box", { a: omKid(e, "e") });
    case "eqArr": return x("eq", { rows: e.allChildren().filter((n) => on(n, "e")).map((n) => da(n) || { kind: "row", children: [] }) });
    case "phant": return omVal(e, "phantPr", "show", "1") === "0" ? { kind: "row", children: [] } : omKid(e, "e");
    default: {
      if (/Pr$/.test(e.localName)) return { kind: "row", children: [] };
      const c = e.allChildren().filter((n) => on(n) && !/Pr$/.test(n.localName)).map(Zm).filter(Boolean);
      return { kind: "row", children: c };
    }
  }
}
function omWt(e) { return (e.rows || [e.a, e.b, e.c]).filter(Boolean).map(wt).join(" "); }
function omAt(e) {
  const A = { "\\u0302": "^", "\\u0303": "~", "\\u0307": "\\u02D9", "\\u0308": "\\u00A8", "\\u0305": "\\u00AF", "\\u0304": "\\u00AF", "\\u20D7": "\\u2192", "\\u20D6": "\\u2190", "\\u030C": "\\u02C7", "\\u0301": "\\u00B4", "\\u0300": "`" };
  if (e.op === "eq") {
    const t = He("mtable");
    for (const r of e.rows) {
      const c = He("mtd"); c.setAttribute("style", "text-align:left;padding:.15em .2em"); c.appendChild(at(r));
      c.querySelectorAll("mo").forEach((m) => { if (m.textContent === "&") m.remove(); });
      const w = He("mtr"); w.appendChild(c); t.appendChild(w);
    }
    return t;
  }
  if (e.op === "box") { const r = Zt(He("mrow"), at(e.a)); r.setAttribute("style", "border:.06em solid currentColor;padding:.2em .3em"); return r; }
  if (e.op === "pre") return Zt(He("mrow"), Zt(He("msubsup"), He("mrow"), at(e.b), at(e.c)), at(e.a));
  let m;
  if (e.b) m = at(e.b);
  else { m = He("mo", A[e.ch] || e.ch); const one = e.acc && wt(e.a).length < 2; m.setAttribute("stretchy", one ? "false" : "true"); }
  const o = Zt(He(e.op === "over" ? "mover" : "munder"), at(e.a), m);
  if (!e.b) o.setAttribute(e.op === "over" ? "accent" : "accentunder", "true");
  return o;
}
function Ul(e) {''')
r('''  switch (e.kind) {
    case "row":
      return e.children.map(wt).join("");''','''  switch (e.kind) {
    case "x": return omWt(e);
    case "row":
      return e.children.map(wt).join("");''')
r('''    case "row":
      return Zt(He("mrow"), ...e.children.map(at));''','''    case "x": return omAt(e);
    case "row":
      return Zt(He("mrow"), ...e.children.map(at));''')
# runs: tolerate foreign rPr, honour upright style
r('''!(js.has(d) && l.localName === "rPr"))
      return;''','''l.localName !== "rPr")
      continue;''')
r('i != null && i.exists() ? pt(i.attr("val") ?? "1") : void 0;\n  return {\n    kind: "text"','i != null && i.exists() ? pt(i.attr("val") ?? "1") : omVal(e, "rPr", "sty", "") === "p" ? !0 : void 0;\n  return {\n    kind: "text"')
r('"font-family: inherit; font-size: inherit"','''"font-family: 'Cambria Math','STIX Two Math',math; font-size: inherit"''')
r('a.setOption(t), n == null','a.setOption({ ...t, animation: false }), n == null')
open('src/renderer.js','w').write(s)
