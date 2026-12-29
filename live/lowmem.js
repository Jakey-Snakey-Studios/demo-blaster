// Phone and iPad picture sizes (0.22.1). iOS closes a page that uses too much graphics memory, so on phones and tablets every picture is shrunk
// as soon as it is decoded, before it reaches the graphics chip. On a PC (touchscreen laptops included) nothing here runs: full-size pictures.
// From Bunker Zero's lowmem.js, plus: pictures are unpacked three at a time, and the skies are halved.
// ?tier=phone|touch tests a phone or an iPad on a PC; ?tier=desktop turns it off.
import { ImageLoader, ImageBitmapLoader } from '../lib/three.module.min.js';
const T = (location.search.match(/[?&]tier=(\w+)/) || [])[1], mq = q => matchMedia(q).matches, ua = navigator.userAgent;
/* an iPad says it is a Mac, but no Mac has a touchscreen; Windows is always a PC, touchscreen or not */
export const HANDHELD = T === 'phone' || T === 'touch' ? true : T === 'desktop' || T === 'full' ? false
  : !/Windows/.test(ua) && (/iPhone|iPad|iPod|Android/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (mq('(pointer:coarse)') && !mq('(any-pointer:fine)')));
export const PHONE = HANDHELD && (T === 'phone' || (T !== 'touch' && Math.min(screen.width, screen.height) <= 500));
/* longest side in px: pictures inside models / walls and ground / smoke and fire sheets */
const CAP = PHONE ? { model: 256, tile: 384, sheet: 768 } : { model: 384, tile: 512, sheet: 1024 };
const capOf = u => /\/fx/.test(u) ? CAP.sheet : /^(blob|data):|\/props\//.test(u) ? CAP.model : CAP.tile;
function small(im, cap) {
  const w = im.width, h = im.height, s = cap / Math.max(w, h); if (!(s < 1)) return null;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); return c;
}
let busy = 0; const line = [], next = () => { while (busy < 3 && line.length) { busy++; line.shift()() } }, done = () => { busy--; next() };
if (HANDHELD) {
  const a = ImageLoader.prototype.load, b = ImageBitmapLoader.prototype.load;
  ImageLoader.prototype.load = function (u, ok, prog, no) { line.push(() => a.call(this, u, im => { done(); ok && ok(small(im, capOf(u)) || im) }, prog, e => { done(); no && no(e) })); next() };
  ImageBitmapLoader.prototype.load = function (u, ok, prog, no) {
    line.push(() => b.call(this, u, im => { const c = small(im, capOf(u)); if (!c) { done(); return ok && ok(im) }
      createImageBitmap(c, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(n => { im.close(); c.width = c.height = 0; return n }, () => im).then(n => { done(); ok && ok(n) }) }, prog, e => { done(); no && no(e) })); next() };
}
/* a sky at half size: a quarter of the memory, and the light made from it shrinks the same way */
export function fitSky(t) {
  if (!HANDHELD) return t; const { data: d, width: w, height: h } = t.image, W = w >> 1, H = h >> 1, o = new d.constructor(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * 2 * w + x * 2) * 4, j = (y * W + x) * 4; o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; o[j + 3] = d[i + 3] }
  t.image = { data: o, width: W, height: H }; t.needsUpdate = true; return t }
