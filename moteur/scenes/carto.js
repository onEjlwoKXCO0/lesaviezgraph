// Cartogrammes « Le monde redimensionné » (01/01/2027) : chaque île / masse de chaque pays grossit ou rétrécit autour de son propre centre
// jusqu'à une surface proportionnelle à une donnée (km² de mer, habitants, francophones). La vraie carte reste en fantôme pointillé.
// Facteur linéaire d'un anneau = √(valeur de l'anneau / surface de l'anneau), la valeur du pays étant répartie entre ses anneaux au prorata de leur surface
// (sauf « split » : valeurs propres à certains anneaux, ex. outre-mer français). Sans valeur : « vanish » (rétrécit jusqu'à 0) ou « fade » (reste, s'efface).
import * as THREE from 'three';
import { G, clamp, ease, lerp, proj, frameAt, local, onSphere, toVec, P } from './lib.js';
const R2 = 6371 * 6371;
function ringCentre(r) { const v = new THREE.Vector3(); for (const [lo, la] of r) v.add(toVec(la, lo, 1)); v.normalize(); return [Math.atan2(-v.z, v.x) * 180 / Math.PI, Math.asin(v.y) * 180 / Math.PI]; }
function areaLocal(pts) { let s = 0; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2 * R2; }

// value(id) → km² visés pour le pays (ou null) ; split(id, centre, aire) → valeur propre de l'anneau ou undefined ; timing(country) → {t0, du, col}
export function buildCarto({ value, value0 = null, split = () => undefined, timing, unit = 1, cap = Infinity }) {
  const L = [], RG = new Map(), TOT = {};
  // un même code peut avoir plusieurs objets (ex. Australie + îles Ashmore-et-Cartier, 02/01) : la valeur se répartit sur la surface de tous
  for (const c of G.COUNTRIES) { const rings = c.rings.filter((r) => r.length > 3).map((r) => { const ctr = ringCentre(r); const F = frameAt(...ctr); const pts = r.map(([lo, la]) => local(F, lo, la)); return { ctr, F, pts, area: areaLocal(pts) }; });
    RG.set(c, rings); TOT[c.id] = (TOT[c.id] || 0) + rings.reduce((s, r) => s + r.area, 0); }
  for (const c of G.COUNTRIES) {
    const rings = RG.get(c);
    if (!rings.length) continue; const tot = TOT[c.id]; const v = value(c.id); const tm = timing(c);
    for (const r of rings) { const sv = split(c.id, r.ctr, r.area, tot); const val = sv !== undefined ? sv : v == null ? null : v * r.area / tot;
      const f = val == null ? null : Math.min(cap, Math.sqrt(Math.max(0, val * unit) / r.area));
      const v0 = value0 ? value0(c.id) : null; const f0 = v0 == null ? 1 : Math.min(cap, Math.sqrt(Math.max(0, v0 * r.area / tot * unit) / r.area));
      // petites îles très agrandies : bulle de même surface (cartogramme de Dorling), plus lisible qu'un atoll étiré
      const circle = f != null && f > 4 && r.area < 4000;
      L.push({ id: c.id, c, ...r, f, f0, circle, r0: Math.sqrt(r.area / Math.PI) / 6371, r1: f != null ? Math.sqrt(Math.max(0, val * unit) / Math.PI) / 6371 : 0, final: val == null ? r.area : val * unit, ...tm }); }
  }
  L.sort((a, b) => b.final - a.final); // les grandes formes d'abord, les petites restent visibles par-dessus
  return L;
}
export const kOf = (o, t) => ease((t - o.t0) / o.du);
// drapeaux (préférence de l'utilisateur, 01/01 : « les flags à la place des couleurs ») : moteur/flags/s/<code>.png, 160×120
export async function loadFlagsNum() { const M = await fetch('/data/drapeaux-num.json').then((r) => r.json()); const F = {};
  await Promise.all(Object.entries(M).map(([num, a2]) => new Promise((ok) => { const im = new Image(); im.onload = () => { F[num] = im;
    // version grise et sombre précalculée (ctx.filter à chaque image est trop lent : 8 s par image, 02/01)
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < d.data.length; i += 4) { const y = (0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2]) * 0.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = y; } g.putImageData(d, 0, 0); F[num + 'g'] = c; ok(); };
    im.onerror = ok; im.src = `/flags/s/${a2}.png`; }))); return F; }
// remplit le chemin courant avec un drapeau (cadré sur la boîte du chemin, sans déformation)
export function fillFlag(X, im, box) { const [x0, y0, x1, y1] = box; const w = Math.max(6, x1 - x0), h = Math.max(4, y1 - y0); const r = im.width / im.height; let W = w, H = w / r; if (H < h) { H = h; W = h * r; }
  X.save(); X.clip(); X.drawImage(im, (x0 + x1) / 2 - W / 2, (y0 + y1) / 2 - H / 2, W, H); X.restore(); }
const BOX = [0, 0, 0, 0]; const box0 = () => { BOX[0] = BOX[1] = 1e9; BOX[2] = BOX[3] = -1e9; }; const boxAdd = (x, y) => { if (x < BOX[0]) BOX[0] = x; if (y < BOX[1]) BOX[1] = y; if (x > BOX[2]) BOX[2] = x; if (y > BOX[3]) BOX[3] = y; };
function ringPath(X, o, sc, r = 1.006) { let pen = false, any = false; for (const [x, y] of o.pts) { const [px, py, v] = proj(onSphere(o.F, x * sc, y * sc, r)); if (!v) { pen = false; continue; } any = true; boxAdd(px, py); if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } if (any) X.closePath(); return any; }
export function drawCarto(X, LIST, t, { colOf = (o) => o.col, glowOf = () => 0, ghost = true, pre = null, flags = null, dimOf = null } = {}) {
  // pre = {t0, du} : passage de la vraie carte à l'état de départ (f0) avant l'animation principale
  const base = (o) => (pre ? lerp(1, o.f0, ease((t - pre.t0) / pre.du)) : o.f0);
  if (ghost) { X.save(); X.strokeStyle = 'rgba(243,238,227,.42)'; X.lineWidth = 0.8; X.setLineDash([3, 4]); X.beginPath(); for (const o of LIST) { if (kOf(o, t) < 0.02) continue; if (o.f != null && Math.abs(1 - o.f) < 0.04) continue; ringPath(X, o, 1, 1.005); } X.stroke(); X.restore(); }
  for (const o of LIST) { const k = kOf(o, t); let sc = 1, a = 1;
    if (o.f == null) { a = 1 - 0.75 * k; } else sc = lerp(base(o), o.f, k);
    if (sc < 0.004) continue; X.beginPath(); box0();
    if (o.circle) { const rr = lerp(o.r0 * base(o), o.r1, k); let pen = false, any = false; for (let i = 0; i <= 40; i++) { const an = i / 40 * Math.PI * 2; const [px, py, v] = proj(onSphere(o.F, Math.cos(an) * rr, Math.sin(an) * rr, 1.006)); if (!v) { pen = false; continue; } any = true; boxAdd(px, py); if (pen) X.lineTo(px, py); else { X.moveTo(px, py); pen = true; } } if (!any) continue; X.closePath(); }
    else if (!ringPath(X, o, sc)) continue;
    const g = glowOf(o, t); const im = flags && flags[o.id]; const dm = dimOf ? dimOf(o, t) : 0; X.save(); X.globalAlpha = 0.95 * a * (1 - 0.3 * dm); if (g) { X.shadowColor = im ? '#fff' : colOf(o, t); X.shadowBlur = 16 * g; } X.fillStyle = colOf(o, t); X.fill(); X.shadowBlur = 0;
    if (im && BOX[2] - BOX[0] > 1.5) { if (dm > 0.02) { fillFlag(X, flags[o.id + 'g'], BOX); if (dm < 0.98) { const ga = X.globalAlpha; X.globalAlpha = ga * (1 - dm); fillFlag(X, im, BOX); X.globalAlpha = ga; } } else fillFlag(X, im, BOX); } X.lineWidth = g ? 2.4 : 0.9; X.strokeStyle = g ? '#FFFFFF' : dm > 0.5 ? 'rgba(10,12,16,.7)' : 'rgba(255,255,255,.55)'; X.stroke(); X.restore(); }
}
// pastille posée sur un lieu ; style « tag » de 051
export function tagAt(X, lonlat, txt, a, { col = 'rgba(12,14,20,.86)', fg = '#fff', size = 13, dy = -40, sc = 1 } = {}) { if (a <= 0) return; const [x, y, v] = P(...lonlat, 1.01); if (!v) return;
  X.save(); X.globalAlpha = a; X.translate(x, y + dy + (1 - a) * 10); X.scale(sc, sc); X.font = `900 ${size}px Archivo`; X.textAlign = 'center'; X.textBaseline = 'middle'; const w = X.measureText(txt).width + size * 1.3, h = size * 1.9;
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 8; X.fillStyle = col; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2.6); X.fill(); X.shadowBlur = 0; X.fillStyle = fg; X.fillText(txt, 0, 1); X.restore(); }
// jauge du bas : lignes [nom, valeur, texte, couleur, [min, max] facultatif (fourchette hachurée)] ; les barres montent pendant la phrase
export function bars(X, t, a, title, rows, t0, M) { if (a <= 0) return; const x = 60, w = innerWidth - 120, y = 770, h = 40 + rows.length * 34;
  X.save(); X.globalAlpha = a; X.translate(0, (1 - a) * 14); X.fillStyle = 'rgba(12,14,20,.84)'; X.beginPath(); X.roundRect(x - 14, y - 40, w + 28, h, 14); X.fill();
  X.font = '700 12px Grotesk'; X.fillStyle = '#F3EEE3'; X.textBaseline = 'middle'; X.textAlign = 'left'; X.fillText(title, x, y - 22);
  rows.forEach(([n, v, s, col, rg], i) => { const g = ease((t - t0 - i * 0.3) / 1.1); const yy = y + 6 + i * 34, bw = w - 230; X.fillStyle = '#F3EEE3'; X.font = '700 13px Grotesk'; X.textAlign = 'left'; X.fillText(n, x, yy);
    X.fillStyle = col; X.fillRect(x + 100, yy - 9, bw * (v / M) * g, 18);
    if (rg && g > 0.98) { X.save(); X.globalAlpha = a * 0.9; X.strokeStyle = '#fff'; X.setLineDash([3, 3]); X.lineWidth = 1.5; X.strokeRect(x + 100 + bw * rg[0] / M, yy - 11, bw * (rg[1] - rg[0]) / M, 22); X.restore(); }
    X.font = '900 13px Archivo'; X.textAlign = 'right'; X.fillStyle = '#F3EEE3'; X.fillText(s, x + w, yy); });
  X.restore(); }
