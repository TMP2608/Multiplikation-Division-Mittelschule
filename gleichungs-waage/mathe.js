/* Gleichungs-Waage – Rechenlogik (ohne Bildschirm). Gleichung: p·x + q = r mit Brüchen. */
(function (w) {
  'use strict';
  const ggt = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = ggt(n, d); return { n: n / g, d: d / g }; };
  const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => Q(a.n * b.n, a.d * b.d), div = (a, b) => Q(a.n * b.d, a.d * b.n);
  const isInt = a => a.d === 1, gleich = (a, b) => a.n === b.n && a.d === b.d, num = a => a.n / a.d;
  const M = '−';
  function fmt(a) {
    let d = a.d, k = 0; while (d % 2 === 0) { d /= 2; k++; } let m = 0; while (d % 5 === 0) { d /= 5; m++; }
    const s = d === 1 && Math.max(k, m) <= 3 ? String(Math.abs(num(a))).replace('.', ',') : Math.abs(a.n) + '/' + a.d;
    return (a.n < 0 ? M : '') + s;
  }
  const xTerm = p => p.n === p.d ? 'x' : isInt(p) ? fmt(p) + 'x' : p.n === 1 ? 'x : ' + p.d : fmt(p) + ' · x';
  const links = (p, q) => xTerm(p) + (q.n > 0 ? ' + ' + fmt(q) : q.n < 0 ? ' ' + M + ' ' + fmt(Q(-q.n, q.d)) : '');
  const gl = (p, q, r) => ({ p, q, r, text: links(p, q) });
  const geloest = e => gleich(e.p, Q(1)) && e.q.n === 0;
  const schritte = e => (e.q.n !== 0 ? 1 : 0) + (gleich(e.p, Q(1)) ? 0 : 1);
  /* dieselbe Rechnung auf beiden Seiten */
  function wende(e, op, k) {
    const n = Q(k);
    if (op === ':' && k === 0) return { fehler: 'div0' };
    if (op === '·' && k === 0) return { fehler: 'mal0' };
    const f = op === '+' ? x => add(x, n) : op === M ? x => sub(x, n) : null;
    if (f) return gl(e.p, f(e.q), f(e.r));
    const g = op === '·' ? x => mul(x, n) : x => div(x, n);
    const neu = gl(g(e.p), g(e.q), g(e.r));
    if (e.q.n !== 0 && k !== 1 && !(isInt(neu.q) && isInt(neu.r) && (isInt(neu.p) || neu.p.n === 1))) neu.text = '(' + e.text + ') ' + op + ' ' + k;
    return neu;
  }
  /* 'nuetzlich' | 'umweg' (richtig, aber x steht danach nicht näher bei allein) | 'nichts' | 'div0' | 'mal0' */
  function bewerte(e, op, k) {
    const neu = wende(e, op, k);
    if (neu.fehler) return neu.fehler;
    if ((k === 0 && (op === '+' || op === M)) || (k === 1 && (op === '·' || op === ':'))) return 'nichts';
    return schritte(neu) < schritte(e) && isInt(neu.q) && isInt(neu.r) ? 'nuetzlich' : 'umweg';
  }
  const wert = e => div(sub(e.r, e.q), e.p);
  const weiterMoeglich = e => isInt(e.q) && isInt(e.r) && (isInt(e.p) || e.p.n === 1) && Math.abs(num(e.q)) <= 999 && Math.abs(num(e.r)) <= 999 && e.p.d <= 99 && Math.abs(e.p.n) <= 99;

  /* ---------- Gleichung aus Bausteinen lesen (nur diese Zeichen, kein eval) ---------- */
  function baum(t) {
    let i = 0;
    const faktor = () => { const z = t[i]; if (z === 'x' || /^\d+$/.test(z || '')) { i++; return z === 'x' ? 'x' : +z; } return null; };
    function term() {
      let a = faktor(); if (a === null) return null;
      for (;;) {
        if (t[i] === '·' || t[i] === ':') { const o = t[i++], b = faktor(); if (b === null) return null; a = [o, a, b]; }
        else if (t[i] === 'x' && typeof a === 'number') { i++; a = ['·', a, 'x']; }
        else return a;
      }
    }
    let a = term(); if (a === null) return null;
    while (t[i] === '+' || t[i] === M) { const o = t[i++], b = term(); if (b === null) return null; a = [o, a, b]; }
    return i === t.length ? a : null;
  }
  const summanden = a => Array.isArray(a) && a[0] === '+' ? summanden(a[1]).concat(summanden(a[2])) : [a];
  function form(a) {
    if (!Array.isArray(a)) return String(a);
    if (a[0] === '+') { const s = summanden(a); if (s.length > 1 && s.every(v => v === 'x')) return '·(' + [String(s.length), 'x'].sort() + ')'; return '+(' + s.map(form).sort() + ')'; }
    if (a[0] === '·') return '·(' + [form(a[1]), form(a[2])].sort() + ')';
    return a[0] + '(' + [form(a[1]), form(a[2])] + ')';
  }
  /* typ 1: x+a=b · 2: x−a=b · 3: a·x=b · 4: x:a=b → 'ok' | 'loesung' | 'falsch' | 'unfertig' */
  function pruefeBau(tokens, typ, a, b) {
    const k = tokens.indexOf('='); if (k < 0 || tokens.lastIndexOf('=') !== k) return 'unfertig';
    const l = baum(tokens.slice(0, k)), r = baum(tokens.slice(k + 1)); if (l === null || r === null) return 'unfertig';
    const soll = form([['+', M, '·', ':'][typ - 1], typ === 3 ? a : 'x', typ === 3 ? 'x' : a]);
    const fl = form(l), fr = form(r);
    if ((fl === soll && fr === String(b)) || (fr === soll && fl === String(b))) return 'ok';
    return l === 'x' || r === 'x' ? 'loesung' : 'falsch';
  }
  const M2 = { Q, add, sub, mul, div, isInt, gleich, num, fmt, links, gl, geloest, schritte, wende, bewerte, wert, weiterMoeglich, baum, pruefeBau };
  w.GWMathe = M2; if (typeof module !== 'undefined') module.exports = M2;
})(typeof window !== 'undefined' ? window : globalThis);
