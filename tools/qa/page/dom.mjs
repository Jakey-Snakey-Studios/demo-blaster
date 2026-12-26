/* Just enough of a page to run the real src/main.js on the real next/index.html, with real event order (window capture first) */
const VOID = new Set(['img', 'meta', 'link', 'input', 'br', 'hr']);
const mk2d = () => new Proxy({}, { get: () => () => ({ addColorStop() { } }) });
let DOC = null;
class CL { constructor(e) { this.e = e } get s() { return new Set((this.e.attrs.class || '').split(/\s+/).filter(Boolean)) } put(s) { this.e.attrs.class = [...s].join(' ') }
  add(...n) { const s = this.s; n.forEach(x => s.add(x)); this.put(s) } remove(...n) { const s = this.s; n.forEach(x => s.delete(x)); this.put(s) } contains(n) { return this.s.has(n) }
  toggle(n, f) { const s = this.s, on = f === undefined ? !s.has(n) : !!f; on ? s.add(n) : s.delete(n); this.put(s); return on } }
export class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.tag = tag.toLowerCase(); this.attrs = {}; this.kids = []; this.parentNode = null; this._L = []; this.classList = new CL(this); this.style = { setProperty(k, v) { this[k] = String(v) }, getPropertyValue(k) { return this[k] } };
    this.dataset = new Proxy({}, { get: (_, k) => typeof k === 'string' ? this.attrs['data-' + k] : undefined, set: (_, k, v) => { this.attrs['data-' + k] = String(v); return true } }) }
  get id() { return this.attrs.id || '' } set id(v) { this.attrs.id = v }
  get className() { return this.attrs.class || '' } set className(v) { this.attrs.class = String(v) }
  get hidden() { return 'hidden' in this.attrs } set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden }
  get src() { return this.attrs.src } set src(v) { this.attrs.src = String(v) }
  getAttribute(k) { return this.attrs[k] ?? null } setAttribute(k, v) { this.attrs[k] = String(v) } hasAttribute(k) { return k in this.attrs } removeAttribute(k) { delete this.attrs[k] }
  toggleAttribute(k, f) { const on = f === undefined ? !(k in this.attrs) : !!f; if (on) this.attrs[k] = ''; else delete this.attrs[k]; return on }
  get children() { return this.kids.filter(k => k instanceof El) } get firstElementChild() { return this.children[0] || null } get firstChild() { return this.kids[0] || null }
  get offsetWidth() { return 0 }
  get textContent() { return this.kids.map(k => k instanceof El ? k.textContent : k).join('') } set textContent(v) { for (const k of this.kids) if (k instanceof El) k.parentNode = null; this.kids = v === '' ? [] : [String(v)] }
  set innerHTML(h) { for (const k of this.kids) if (k instanceof El) k.parentNode = null; this.kids = []; parseInto(this, String(h)) }
  get innerHTML() { return '(' + this.textContent + ')' }
  append(...n) { for (const k of n) { if (k instanceof El) { k.remove(); k.parentNode = this } this.kids.push(k) } } before(...n) { const p = this.parentNode; for (const k of n) { k.remove(); k.parentNode = p; p.kids.splice(p.kids.indexOf(this), 0, k) } } remove() { const p = this.parentNode; if (p) { p.kids.splice(p.kids.indexOf(this), 1); this.parentNode = null } }
  contains(e) { for (let n = e; n; n = n.parentNode) if (n === this) return true; return false }
  matches(q) { return sel(q).some(s => hit(this, s, s.length - 1)) } closest(q) { for (let n = this; n; n = n.parentNode) if (n.matches(q)) return n; return null }
  querySelectorAll(q) { const S = sel(q), out = [], go = e => { for (const k of e.children) { if (S.some(s => hit(k, s, s.length - 1))) out.push(k); go(k) } }; go(this); return out } querySelector(q) { return this.querySelectorAll(q)[0] || null }
  addEventListener(t, f, o) { this._L.push({ t, f, c: o === true || !!o?.capture }) } removeEventListener(t, f) { this._L = this._L.filter(l => l.t !== t || l.f !== f) }
  get shown() { for (let n = this; n; n = n.parentNode) if (n.hidden) return false; return !!DOC.documentElement.contains(this) }
  getClientRects() { return this.shown ? [this.getBoundingClientRect()] : [] } getBoundingClientRect() { return { left: 10, top: 10, right: 110, bottom: 50, width: 100, height: 40 } }
  focus() { if (this.shown) DOC.activeElement = this } blur() { if (DOC.activeElement === this) DOC.activeElement = DOC.body } click() { fire(this, 'click') }
  getContext() { return mk2d() } }
/* ---- selectors: tag #id .class [a] [a=v] :not() :is(), descendant and child ---- */
const CACHE = new Map(); function sel(q) { let r = CACHE.get(q); if (!r) CACHE.set(q, r = splitTop(q, ',').map(compile)); return r }
function splitTop(q, ch) { const out = []; let d = 0, cur = ''; for (const c of q) { if ('(['.includes(c)) d++; if (')]'.includes(c)) d--; if (c === ch && !d) { out.push(cur); cur = '' } else cur += c } out.push(cur); return out.map(s => s.trim()).filter(Boolean) }
function compile(s) { const parts = []; let i = 0, comb = ' '; while (i < s.length) { while (s[i] === ' ') i++; if (s[i] === '>') { comb = '>'; i++; continue } const c = { comb, tests: [] }; comb = ' ';
    while (i < s.length && s[i] !== ' ' && s[i] !== '>') { let m; const r = s.slice(i);
      if (m = /^#([\w-]+)/.exec(r)) { const v = m[1]; c.tests.push(e => e.attrs.id === v) } else if (m = /^\.([\w-]+)/.exec(r)) { const v = m[1]; c.tests.push(e => e.classList.contains(v)) }
      else if (m = /^\[([\w-]+)(?:=["']?([^\]"']*)["']?)?\]/.exec(r)) { const [, k, v] = m; c.tests.push(e => v === undefined ? k in e.attrs : e.attrs[k] === v) }
      else if (m = /^:(not|is)\(/.exec(r)) { let d = 1, j = m[0].length; while (d) { if (r[j] === '(') d++; if (r[j] === ')') d--; j++ } const S = sel(r.slice(m[0].length, j - 1)), no = m[1] === 'not'; c.tests.push(e => S.some(q => hit(e, q, q.length - 1)) !== no); i += j; continue }
      else if (m = /^\*/.exec(r)) { } else if (m = /^[\w-]+/.exec(r)) { const v = m[0]; c.tests.push(e => e.tag === v) } else throw new Error('selector? ' + s); i += m[0].length } parts.push(c) } return parts }
function hit(e, s, i) { if (!s[i].tests.every(t => t(e))) return false; if (!i) return true; if (s[i].comb === '>') return !!e.parentNode && hit(e.parentNode, s, i - 1); for (let p = e.parentNode; p; p = p.parentNode) if (hit(p, s, i - 1)) return true; return false }
/* ---- the parser ---- */
function parseInto(root, h) { const st = [root]; let i = 0; while (i < h.length) { const top = st[st.length - 1]; if (h.startsWith('<!--', i)) { i = h.indexOf('-->', i) + 3; continue } if (h[i] === '<' && h[i + 1] === '!') { i = h.indexOf('>', i) + 1; continue }
    if (h[i] === '<' && h[i + 1] === '/') { const e = h.indexOf('>', i), t = h.slice(i + 2, e).trim().toLowerCase(); let k = st.length - 1; while (k > 0 && st[k].tag !== t) k--; if (k > 0) st.length = k; i = e + 1; continue }
    if (h[i] === '<' && /[a-z]/i.test(h[i + 1])) { const m = /^<([\w-]+)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/.exec(h.slice(i)); if (!m) throw new Error('html? ' + h.slice(i, i + 80)); const el = new El(m[1]); for (const a of m[2].matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) el.attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
      top.append(el); i += m[0].length; if (['script', 'style'].includes(el.tag)) { const e = h.indexOf('</' + el.tag, i); el.kids = [h.slice(i, e)]; i = h.indexOf('>', e) + 1; continue } if (!m[3] && !VOID.has(el.tag)) st.push(el); continue }
    let e = h.indexOf('<', i + 1); if (e < 0) e = h.length; const t = h.slice(i, e).replace(/&amp;/g, '&'); if (t.trim()) top.kids.push(t); i = e } }
/* ---- events, in the order a browser runs them ---- */
export const win = { _L: [] };
export function fire(target, type, init = {}) { const e = { type, target, defaultPrevented: false, _s: false, _n: false, preventDefault() { this.defaultPrevented = true }, stopPropagation() { this._s = true }, stopImmediatePropagation() { this._s = this._n = true }, ...init }, path = []; for (let n = target; n && n !== DOC && n !== win; n = n.parentNode) path.push(n); if (target !== win) path.push(DOC); path.push(win);
  const run = (n, cap) => { for (const l of [...n._L]) if (l.t === type && l.c === cap && !e._n) l.f.call(n, e) };
  for (let i = path.length - 1; i > 0 && !e._s; i--) run(path[i], true); if (!e._s) { run(path[0], true); if (!e._n) run(path[0], false) } for (let i = 1; i < path.length && !e._s; i++) run(path[i], false); return e }
export function page(html) { const root = new El('#root'); parseInto(root, html); const H = root.children.find(e => e.tag === 'html'); H.parentNode = null; const B = H.children.find(e => e.tag === 'body');
  DOC = { _L: [], documentElement: H, body: B, head: H.children.find(e => e.tag === 'head'), activeElement: B, hidden: false, over: null, createElement: t => new El(t), createElementNS: (_, t) => new El(t), querySelector: q => H.matches(q) ? H : H.querySelector(q), querySelectorAll: q => H.querySelectorAll(q), getElementById: i => H.querySelector('#' + i),
    addEventListener(t, f, o) { this._L.push({ t, f, c: o === true || !!o?.capture }) }, removeEventListener() { }, /* what lies under the sight: set by the test */ elementFromPoint() { return this.over && this.over.shown ? this.over : (H.querySelector('.panel:not([hidden])') || H.querySelector('#c')) } }; return DOC }
