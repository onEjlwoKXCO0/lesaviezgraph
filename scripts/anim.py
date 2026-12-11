"""Vidéo TikTok/Reels 9:16 animée (1080x1920) à partir du champ `anim` d'un post.

Pourquoi (recherche du 03/12/2026, claude/recherche-format-tiktok.md) : sur les 3 premiers TikTok,
les spectateurs partaient à 0:01 devant un diaporama de slides fixes. Ce format-ci :
  - bouge dès l'image 0 (la grille se remplit, le compteur défile) ;
  - affiche une accroche courte lisible tout de suite, le chiffre clé avant 3 s ;
  - révèle le texte suivant mot à mot, au rythme de la lecture ;
  - garde tout le texte dans la zone que l'interface TikTok/Reels ne recouvre pas
    (x 120-900, y 270-1248 ; rien à droite de x 900 sous y 840).

Rendu image par image avec une horloge pilotée (seek(t) en JS + capture Playwright),
encodé en H.264 par ffmpeg : déterministe, net, gratuit, compatible GitHub Actions.

Champ `anim` (exemple : post 011) :
  "anim": {
    "duration": 14.5,
    "visual": {"type": "grid", "n": 645, "cols": 36, "fill": [0, 2.6],
               "counter_suffix": "Luxembourg", "legend": "1 carré = 1 Luxembourg (2 586 km²)"},
    "captions": [{"t": 0, "text": "Le Québec, c'est combien de *Luxembourg* ?"},
                 {"t": 3.0, "text": "*645 Luxembourg* tiennent dans le Québec.", "sub": "En superficie."}],
    "cta": {"t": 9.4, "target": "qui habite au Québec… ou au *Luxembourg*."}
  }
Types de visuel : "fit" (série « Combien de France ? » : host, n_fr, n_be, times{fr:[t0,pas],be:[t,c0,c1]}), "grid" (1 carré = 1 unité, se remplit ; option "path": [[t, carrés], …] pour remplir par étapes
au lieu de "fill", "ghost": true pour afficher les carrés vides, et "counter_mult" pour afficher carrés × N au compteur, ex. 006 : 1 carré = 1 an = 1 607 h), "count" (un grand compteur seul),
"zoom" (zoom arrière sur des cartes à la même échelle, emboîtées, avec un compteur dans l'unité choisie) :
    "visual": {"type": "zoom", "unit": "Luxembourg",
               "steps": [{"t": 0, "shape": "lux", "name": "Luxembourg", "area": "2 586 km²", "value": 1},
                         {"t": 1.8, "shape": "bel", "name": "Belgique", "area": "30 690 km²", "value": 12, "note": "…"}]}
  Formes dans assets/map/zoom-shapes.js (Natural Earth 50m, domaine public ; projection azimutale
  équivalente : les surfaces dessinées sont proportionnelles). Chaque étape : transition de 1 s
  (champ "tr" pour changer), puis léger zoom arrière continu pour que l'image ne soit jamais figée.

Usage : python scripts/anim.py 011   → output/011/tiktok.mp4
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRAND = json.loads((ROOT / "design/brand.json").read_text(encoding="utf-8"))
POSTS = ROOT / "content/posts.json"
OUT = ROOT / "output"
C = BRAND["colors"]
W, H, FPS = 1080, 1920, 30
SAFE = {"x0": 120, "x1": 900, "y0": 270, "y1": 1248}
WORD_STEP = 0.28          # s entre deux mots révélés (≈ 3,5 mots/s, puis le texte reste affiché)


ZOOM_CSS = """
body.z h1{font-size:68px}
body.z .cap{top:352px}
body.z #vis{left:0;top:0;width:1080px;height:1920px}
body.z .counter{display:none}
#map{position:absolute;left:0;top:0}
#mark circle:last-child{fill:#FF4F1F} #mark circle:first-child{stroke:#FF4F1F}
#hand{fill:#FF4F1F;paint-order:stroke;stroke:#F3EEE3;stroke-width:9px;stroke-linejoin:round}
.lab{font-family:Grotesk;font-weight:700;font-size:26px;letter-spacing:.06em;fill:#6B655B;paint-order:stroke;stroke:#F3EEE3;stroke-width:7px;stroke-linejoin:round}
#zl{position:absolute;left:120px;width:780px;top:586px;padding:14px 0 10px;border-top:4px solid #151515;background:rgba(243,238,227,.88);box-shadow:0 0 0 14px rgba(243,238,227,.88)}
#zl .k{font-family:Grotesk;font-weight:700;font-size:30px;letter-spacing:.06em;text-transform:uppercase}
#zl .v{display:flex;align-items:baseline;gap:16px;margin-top:2px}
#zl .n{font-family:Archivo;font-weight:900;font-size:118px;line-height:1;color:#FF4F1F;letter-spacing:-.03em;font-variant-numeric:tabular-nums;transform-origin:0 70%;display:inline-block;margin-right:8px}
#zl .u{font-family:Archivo;font-weight:900;font-size:46px}
#zl .nt{font-family:Archivo;font-weight:900;font-size:40px;letter-spacing:-.02em;margin-top:8px;min-height:46px}
"""

# Visuel « timeline » (frise à l'échelle) : axe horizontal, bandes qui se dessinent (durées réelles),
# crochet d'écart en orange. Positions calculées en Python (proportionnelles aux années, av. J.-C. = négatif).
TL_CSS = """
.counter{display:none}
#tl{position:relative;height:490px}
#tl .ax{position:absolute;left:0;width:100%;height:5px;background:#151515}
#tl .tk{position:absolute;width:4px;height:20px;background:#151515}
#tl .tk span{position:absolute;top:28px;font-family:Grotesk;font-weight:700;font-size:26px;color:#6B655B;white-space:nowrap}
#tl .bd{position:absolute;height:48px;background:#151515;width:0;border-radius:2px}
#tl .bd.acc{background:#FF4F1F}
#tl .bd.open{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 70px);mask-image:linear-gradient(90deg,transparent 0,#000 70px)}
#tl .bl{position:absolute;white-space:nowrap;opacity:0}
#tl .bl b{display:block;font-family:Archivo;font-weight:900;font-size:46px;line-height:1.05;letter-spacing:-.02em}
#tl .bl span{display:block;font-size:27px;font-weight:600;color:#6B655B;margin-top:4px}
#tl .bl.acc b{color:#FF4F1F}
#tl .gp{position:absolute;height:30px;border:5px solid #FF4F1F;border-top:0;opacity:0;transform-origin:0 0}
#tl .gt{position:absolute;font-family:Archivo;font-weight:900;font-size:64px;color:#FF4F1F;letter-spacing:-.03em;white-space:nowrap;opacity:0;transform-origin:0 50%}
"""

TL_JS = r"""
const TV = D.visual;
function tlSeek(t) {
  document.querySelectorAll('#tl .bd').forEach((el, i) => { const b = TV.bands[i];
    el.style.width = (ease((t - b.t) / (b.dur || 1.4)) * el.dataset.w) + 'px'; });
  document.querySelectorAll('#tl .bl').forEach((el, i) => { el.style.opacity = clamp((t - TV.bands[i].t) / 0.3); });
  document.querySelectorAll('#tl .gp').forEach((el, i) => { const g = TV.gaps[i];
    el.style.opacity = clamp((t - g.t) / 0.2); el.style.transform = `scaleX(${ease((t - g.t) / 0.6)})`; });
  document.querySelectorAll('#tl .gt').forEach((el, i) => { const g = TV.gaps[i], p = clamp((t - g.t - 0.4) / 0.3);
    el.style.opacity = p; el.style.transform = `scale(${1 + 0.12 * Math.sin(Math.PI * p)})`; });
}
"""

# Visuel « lat » : carte en points (Mercator : les latitudes restent des lignes droites), villes,
# ligne de latitude en pointillés, écart nord-sud, températures, flèches de vent.
LAT_CSS = """
.counter{display:none}
#lat{position:absolute;left:-120px;top:0;width:1080px;height:560px}
#lat .city{font-family:Archivo;font-weight:900;font-size:36px;paint-order:stroke;stroke:#F3EEE3;stroke-width:8px;stroke-linejoin:round}
#lat .tmp{font-family:Archivo;font-weight:900;font-size:76px;letter-spacing:-.03em;paint-order:stroke;stroke:#F3EEE3;stroke-width:10px;stroke-linejoin:round}
#lat .dl{font-family:Hand;font-weight:700;font-size:54px;fill:#FF4F1F;paint-order:stroke;stroke:#F3EEE3;stroke-width:9px;stroke-linejoin:round}
#lat .wl{font-family:Grotesk;font-weight:700;font-size:28px;fill:#6B655B;paint-order:stroke;stroke:#F3EEE3;stroke-width:7px;stroke-linejoin:round}
"""

LAT_JS = r"""
const LV = D.visual, NSL = 'http://www.w3.org/2000/svg', LW = 1080, LH = 560;
const svgL = document.getElementById('lat');
const projL = d3.geoMercator();
{ const [a, b, c, d] = LV.view, pts = [];
  for (let i = 0; i <= 20; i++) { const s = i / 20; pts.push([a + (c - a) * s, b], [a + (c - a) * s, d], [a, b + (d - b) * s], [c, b + (d - b) * s]); }
  projL.fitExtent([[LV.x0 || 150, 0], [LV.x1 || 870, LH]], {type: 'MultiPoint', coordinates: pts}); }
const landL = topojson.feature(WORLD, WORLD.objects.countries).features.filter(f => f.id !== '010');
const pathL = d3.geoPath(projL), BL = landL.map(f => pathL.bounds(f));
let dotsL = ''; const stL = LV.cell || 15;
for (let y = stL / 2; y < LH; y += stL) for (let x = stL / 2; x < LW; x += stL) {
  const p = projL.invert([x, y]);
  for (let i = 0; i < landL.length; i++) { const b = BL[i]; if (x < b[0][0] || x > b[1][0] || y < b[0][1] || y > b[1][1]) continue;
    if (d3.geoContains(landL[i], p)) { dotsL += `<circle cx="${x}" cy="${y}" r="${stL * 0.34}" fill="#CFC7B8"/>`; break; } }
}
const PL = LV.cities.map(c => projL([c.lon, c.lat]));
const lineY = projL([0, LV.line.lat])[1], lx0 = projL([LV.line.from, LV.line.lat])[0], lx1 = projL([LV.line.to, LV.line.lat])[0];
const mc = PL[LV.drop.city];
const arrow = (x0, y0, x1, y1, col, id) => { const a = Math.atan2(y1 - y0, x1 - x0), h = 22;
  return `<g id="${id}"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M${x1},${y1} L${x1 - h * Math.cos(a - 0.5)},${y1 - h * Math.sin(a - 0.5)} L${x1 - h * Math.cos(a + 0.5)},${y1 - h * Math.sin(a + 0.5)} Z" fill="${col}"/></g>`; };
let winds = '';
(LV.winds || []).forEach((w, i) => { const [x0, y0] = projL(w.from), [x1, y1] = projL(w.to);
  winds += `<g class="wind" id="wd${i}" style="opacity:0">${arrow(x0, y0, x1, y1, '#151515', 'wa' + i)}` +
    `<text class="wl" x="${w.anchor === 'start' ? x0 : (x0 + x1) / 2}" y="${Math.min(y0, y1) + (w.dy || -24)}" text-anchor="${w.anchor || 'middle'}">${w.label}</text></g>`; });
svgL.innerHTML = `<g>${dotsL}</g>` +
  `<line id="latl" x1="${lx0}" y1="${lineY}" x2="${lx0}" y2="${lineY}" stroke="#151515" stroke-width="4" stroke-dasharray="14 10"/>` +
  `<g id="drop" style="opacity:0">${arrow(mc[0], lineY, mc[0], mc[1] - 22, '#FF4F1F', 'da')}` +
  `<text class="dl" x="${mc[0] + 26}" y="${(lineY + mc[1]) / 2 + 30}">${LV.drop.text}</text></g>` + winds +
  LV.cities.map((c, i) => { const [x, y] = PL[i], col = c.accent ? '#FF4F1F' : '#151515', ty = y + (c.tdy || -40);
    return `<g class="cm" id="cm${i}"><circle cx="${x}" cy="${y}" r="13" fill="${col}"/><circle cx="${x}" cy="${y}" r="24" fill="none" stroke="${col}" stroke-width="4"/>` +
      `<text class="city" x="${x + (c.dx || 0)}" y="${y + (c.dy || 62)}" text-anchor="${c.anchor || 'middle'}" fill="${col}">${c.name}</text>` +
      `<text class="tmp" id="tp${i}" x="${x + (c.tdx || 0)}" y="${ty}" text-anchor="${c.anchor || 'middle'}" fill="${col}" style="opacity:0">${c.temp || ''}</text></g>`; }).join('');
function latSeek(t) {
  const L = LV.line, p = ease((t - L.t) / (L.dur || 1.4));
  document.getElementById('latl').setAttribute('x2', lx0 + (lx1 - lx0) * p);
  const dr = document.getElementById('drop'); dr.style.opacity = clamp((t - LV.drop.t) / 0.3) * (LV.winds ? 1 - clamp((t - LV.winds[0].t) / 0.4) : 1);
  LV.cities.forEach((c, i) => { const e = document.getElementById('tp' + i), q = clamp((t - (c.temp_t || 1e9)) / 0.3);
    e.style.opacity = q; e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 70%';
    e.style.transform = `scale(${1 + 0.15 * Math.sin(Math.PI * q)})`; });
  (LV.winds || []).forEach((w, i) => { document.getElementById('wd' + i).style.opacity = clamp((t - w.t) / 0.4); });
}
"""

ZOOM_JS = r"""
const ZV = D.visual, BOX = {x: 540, y: 1112, w: 860, h: 500};
const NS = 'http://www.w3.org/2000/svg';
const steps = ZV.steps.map(s => Object.assign({tr: 1.0}, s));
// projection azimutale équivalente centrée sur chaque forme (surfaces justes) ; qc et can partagent celle du Québec
const geo = {};
const projFor = c => d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(6371.0088).translate([0, 0]);
const qcC = d3.geoCentroid(SHAPES.qc);
for (const s of steps) {
  const f = SHAPES[s.shape];
  const pr = (s.shape === 'qc' || s.shape === 'can') ? projFor(qcC) : projFor(d3.geoCentroid(f));
  const path = d3.geoPath(pr);
  geo[s.shape] = {d: path(f), b: path.bounds(f), c: path.centroid(f)};
}
// centrage : chaque forme européenne sur l'origine ; Québec + Canada décalés pour que le Québec y soit
const off = {}; const q = geo.qc ? geo.qc.c : [0, 0];
for (const s of steps) off[s.shape] = (s.shape === 'qc' || s.shape === 'can') ? [-q[0], -q[1]] : [-geo[s.shape].c[0], -geo[s.shape].c[1]];
const world = document.getElementById('world'), labels = document.getElementById('labels');
const els = {};
[...steps].reverse().forEach(s => {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', geo[s.shape].d);
  p.setAttribute('transform', `translate(${off[s.shape][0]},${off[s.shape][1]})`);
  p.setAttribute('vector-effect', 'non-scaling-stroke');
  p.setAttribute('stroke-linejoin', 'round');
  world.appendChild(p); els[s.shape] = p;
  const l = document.createElementNS(NS, 'text'); l.setAttribute('class', 'lab'); l.setAttribute('text-anchor', 'middle');
  l.textContent = s.name.toUpperCase(); labels.appendChild(l); s.lab = l;
});
const bb = s => { const b = geo[s.shape].b, o = off[s.shape]; return [b[0][0] + o[0], b[0][1] + o[1], b[1][0] + o[0], b[1][1] + o[1]]; };
const cams = steps.map(s => { const b = bb(s), w = b[2] - b[0], h = b[3] - b[1];
  return {z: 0.92 * Math.min(BOX.w / w, BOX.h / h), x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2}; });
const inout = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const DRIFT = 0.035;   // zoom arrière continu pendant les pauses (par seconde)
function camAt(t) {
  let k = 0; while (k + 1 < steps.length && t >= steps[k + 1].t) k++;
  const s = steps[k], c = cams[k];
  const next = steps[k + 1];
  const holdEnd = next ? next.t : 1e9;
  const tIn = k === 0 ? 0 : s.t + s.tr;          // fin de la transition d'arrivée
  if (k > 0 && t < tIn) {                        // en transition depuis l'étape k-1
    const pc = cams[k - 1], ps = steps[k - 1];
    const zs = pc.z * Math.exp(-DRIFT * (s.t - (k - 1 === 0 ? 0 : ps.t + ps.tr)) * (k - 1 === 0 ? 1 : 1));
    const p = inout((t - s.t) / s.tr);
    return {z: Math.exp(Math.log(zs) + (Math.log(c.z) - Math.log(zs)) * p), x: pc.x + (c.x - pc.x) * p, y: pc.y + (c.y - pc.y) * p, k, p};
  }
  const z0 = k === 0 ? c.z * 1.12 : c.z, t0 = k === 0 ? 0 : tIn;
  const z = k === 0 ? c.z * 1.12 * Math.exp(-DRIFT * 2 * (t - t0)) : z0 * Math.exp(-DRIFT * (t - t0));
  return {z, x: c.x, y: c.y, k, p: 1};
}
// corrige la continuité : la transition part de la valeur atteinte en fin de pause
for (let k = 1; k < steps.length; k++) {
  const prev = k - 1, ps = steps[prev], t0 = prev === 0 ? 0 : ps.t + ps.tr;
  cams[prev].zEnd = prev === 0 ? cams[0].z * 1.12 * Math.exp(-DRIFT * 2 * (steps[k].t - t0)) : cams[prev].z * Math.exp(-DRIFT * (steps[k].t - t0));
}
function cam(t) {
  const r = camAt(t);
  if (r.k > 0 && r.p < 1) {
    const pc = cams[r.k - 1], c = cams[r.k], s = steps[r.k], p = inout((t - s.t) / s.tr);
    r.z = Math.exp(Math.log(pc.zEnd) + (Math.log(c.z) - Math.log(pc.zEnd)) * p);
  }
  return r;
}
const fmtV = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function zoomSeek(t) {
  const c = cam(t), z = c.z, tx = BOX.x - z * c.x, ty = BOX.y - z * c.y;
  world.setAttribute('transform', `translate(${tx},${ty}) scale(${z})`);
  // fond : grille de points qui suit le zoom (zoom « infini »)
  const L = Math.log2(z * 40), f = L - Math.floor(L), sp = 40 * Math.pow(2, f);
  [['pd0', sp, 1 - f], ['pd1', sp * 2, f]].forEach(([id, spc, o], i) => {
    const pt = document.getElementById(id);
    pt.setAttribute('width', spc); pt.setAttribute('height', spc);
    pt.setAttribute('x', ((tx % spc) + spc) % spc); pt.setAttribute('y', ((ty % spc) + spc) % spc);
    document.getElementById('bg' + i).setAttribute('opacity', (0.9 * (i ? f : 1 - f)).toFixed(3));
  });
  // formes
  steps.forEach((s, i) => {
    const e = els[s.shape];
    const shown = i === 0 ? 1 : clamp((t - s.t) / (s.tr * 0.5));
    const cur = i === c.k;
    e.style.opacity = shown;
    if (s.shape === 'lux') { e.setAttribute('fill', '#FF4F1F'); e.setAttribute('stroke', 'none'); }
    else {
      e.setAttribute('fill', 'rgba(21,21,21,0.055)');
      e.setAttribute('stroke', cur ? '#151515' : '#8C857A');
      e.setAttribute('stroke-width', cur ? 4 : 2.5);
    }
    // étiquette des formes déjà dépassées, si elles sont assez grandes à l'écran
    const b = bb(s), hpx = (b[3] - b[1]) * z;
    const lo = (!cur && i < c.k && s.shape !== 'lux' && hpx > 120) ? clamp((hpx - 120) / 40) * shown : 0;
    s.lab.setAttribute('x', tx + z * (b[0] + b[2]) / 2); s.lab.setAttribute('y', ty + z * b[1] + 34);
    s.lab.style.opacity = lo;
  });
  // repère du Luxembourg quand il devient minuscule
  const lux = steps.find(s => s.shape === 'lux'), lb = bb(lux), lpx = (lb[3] - lb[1]) * z;
  const mx = tx + z * (lb[0] + lb[2]) / 2, my = ty + z * (lb[1] + lb[3]) / 2;
  const mo = clamp((26 - lpx) / 10);
  const mk = document.getElementById('mark');
  mk.setAttribute('transform', `translate(${mx},${my}) scale(${1 + 0.15 * Math.sin(t * 6)})`); mk.style.opacity = mo;
  const hd = document.getElementById('hand');
  hd.textContent = 'le Luxembourg →'; hd.setAttribute('text-anchor', 'end'); hd.setAttribute('x', mx - 30); hd.setAttribute('y', my + 14); hd.style.opacity = mo;
  // étiquette : nom, surface, compteur (il défile pendant la transition), note
  const s = steps[c.k], ps = steps[Math.max(0, c.k - 1)];
  const p = c.k === 0 ? 1 : clamp((t - s.t) / s.tr);
  const val = Math.exp(Math.log(ps.value) + (Math.log(s.value) - Math.log(ps.value)) * inout((p - 0.5) / 0.5));
  const show = p < 0.5 && c.k > 0 ? ps : s;
  document.getElementById('zk').textContent = `${show.name} · ${show.area}`;
  const zn = document.getElementById('zn');
  zn.textContent = (val > 1.5 ? '≈ ' : '') + fmtV(val);
  const pop = c.k > 0 ? clamp((t - s.t - s.tr) / 0.35) : 1;
  zn.style.transform = `scale(${1 + 0.06 * Math.sin(Math.PI * pop) * (pop < 1 ? 1 : 0)})`;
  const nt = document.getElementById('znt');
  nt.innerHTML = (s.note || '').replace(/\*(.+?)\*/g, '<em>$1</em>'); nt.style.opacity = s.note ? clamp((t - s.t - s.tr - 0.3) / 0.3) : 0;
}
"""


FILL_CSS = """
body.z h1{font-size:72px}
body.z .sub{font-family:Archivo;font-weight:900;font-size:46px;color:#151515;letter-spacing:-.02em}
.band-n{font-family:Archivo;font-weight:900;fill:#F3EEE3}
.band-l{font-family:Grotesk;font-weight:700;fill:#F3EEE3;letter-spacing:.06em}
#mark,#hand{display:none}
#fhand{font-family:Hand;font-weight:700;font-size:46px;fill:#FF4F1F;paint-order:stroke;stroke:#F3EEE3;stroke-width:9px;stroke-linejoin:round}
"""

FILL_JS = r"""
// Visuel « fill » : le Québec rempli de France (bandes de même surface) puis de Belgique (carrés de même
// surface), puis zoom arrière sur le Canada. Surfaces dessinées à la même échelle (projection équivalente).
const FV = D.visual, T = FV.times, NS = 'http://www.w3.org/2000/svg';
const BOX = {x: 540, y: 1120, w: 900, h: 880};
const R = 6371.0088, qcC = d3.geoCentroid(SHAPES.qc);
const pQ = d3.geoAzimuthalEqualArea().rotate([-qcC[0], -qcC[1]]).scale(R).translate([0, 0]);
const gQ = d3.geoPath(pQ);
const own = f => { const c = d3.geoCentroid(f); return d3.geoPath(d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(R).translate([0, 0])); };
const qcD = gQ(SHAPES.qc), qcB = gQ.bounds(SHAPES.qc), canB = gQ.bounds(SHAPES.can);
const provD = gQ(SHAPES.canprov);
const frP = own(SHAPES.fra), frD = frP(SHAPES.fra), frC = frP.centroid(SHAPES.fra), frB = frP.bounds(SHAPES.fra);
const beP = own(SHAPES.bel), beD = beP(SHAPES.bel), beC = beP.centroid(SHAPES.bel), beB = beP.bounds(SHAPES.bel);
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || world).appendChild(e); return e; };
const world = document.getElementById('world');
const svg = document.getElementById('map');
const defs = svg.querySelector('defs');
el('clipPath', {id: 'qcclip'}, defs).appendChild(Object.assign(document.createElementNS(NS, 'path'), {})).setAttribute('d', qcD);
// --- rasterisation du Québec pour couper des bandes / une grille de même surface
const RES = 2;   // km par pixel
const W0 = Math.ceil((qcB[1][0] - qcB[0][0]) / RES), H0 = Math.ceil((qcB[1][1] - qcB[0][1]) / RES);
const cv = document.createElement('canvas'); cv.width = W0; cv.height = H0;
const cx = cv.getContext('2d'); cx.setTransform(1 / RES, 0, 0, 1 / RES, -qcB[0][0] / RES, -qcB[0][1] / RES);
cx.fill(new Path2D(qcD)); const px = cx.getImageData(0, 0, W0, H0).data;
const inside = (x, y) => { const i = Math.floor((y - qcB[0][1]) / RES), j = Math.floor((x - qcB[0][0]) / RES);
  return i >= 0 && j >= 0 && i < H0 && j < W0 && px[(i * W0 + j) * 4 + 3] > 127; };
const rows = []; let tot = 0;
for (let i = 0; i < H0; i++) { let n = 0, sx = 0; for (let j = 0; j < W0; j++) if (px[(i * W0 + j) * 4 + 3] > 127) { n++; sx += j; } rows.push([n, sx]); tot += n; }
// bandes : chacune = surface d'une France (ratio officiel FV.n_fr), du nord vers le sud
const cuts = [qcB[0][1]]; const bandX = [];
{ let acc = 0, k = 1, sx = 0, sn = 0;
  for (let i = 0; i < H0 && k <= Math.floor(FV.n_fr); i++) { acc += rows[i][0]; sx += rows[i][1]; sn += rows[i][0];
    if (acc >= tot * k / FV.n_fr) { cuts.push(qcB[0][1] + (i + 1) * RES); bandX.push(qcB[0][0] + (sx / Math.max(1, sn)) * RES); sx = 0; sn = 0; k++; } } }
const bands = [];
for (let k = 0; k + 1 < cuts.length; k++) {
  const y0 = cuts[k], y1 = cuts[k + 1];
  const g = el('g', {'clip-path': 'url(#qcclip)'});
  const r = el('rect', {x: qcB[0][0] - 10, y: y0, width: qcB[1][0] - qcB[0][0] + 20, height: 0, fill: '#FF4F1F'}, g);
  const ln = el('line', {x1: qcB[0][0] - 10, x2: qcB[1][0] + 10, y1: y1, y2: y1, stroke: '#F3EEE3', 'stroke-width': 5, 'vector-effect': 'non-scaling-stroke', opacity: 0}, g);
  bands.push({y0, y1, r, ln, x: bandX[k], k});
}
// grille de carrés : N carrés (FV.n_be) dont le centre tombe dans le Québec → 1 carré = 1 Belgique en surface
let qcells = [];
{ let lo = 40, hi = 400;
  for (let it = 0; it < 40; it++) { const s = (lo + hi) / 2; const c = [];
    for (let y = qcB[0][1] + s / 2; y < qcB[1][1]; y += s) for (let x = qcB[0][0] + s / 2; x < qcB[1][0]; x += s) if (inside(x, y)) c.push([x, y, s]);
    if (c.length > FV.n_be) lo = s; else hi = s; if (c.length === FV.n_be) { qcells = c; break; } qcells = c; } }
qcells.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
const beW = beB[1][0] - beB[0][0], beH = beB[1][1] - beB[0][1];
const cellEls = qcells.map(([x, y, s]) => {
  const g = el('g', {transform: `translate(${x},${y})`, opacity: 0});
  el('rect', {x: -s / 2 + s * 0.04, y: -s / 2 + s * 0.04, width: s * 0.92, height: s * 0.92, rx: s * 0.1, fill: '#FF4F1F'}, g);
  const k = (s * 0.7) / Math.max(beW, beH);
  el('path', {d: beD, transform: `scale(${k}) translate(${-beC[0]},${-beC[1]})`, fill: '#F3EEE3'}, g);
  return g; });
// formes
const prov = el('path', {d: provD, fill: '#DDD5C7', stroke: '#F3EEE3', 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke', opacity: 0});
world.insertBefore(prov, world.firstChild);
const qcFill = el('path', {d: qcD, fill: '#FF4F1F', opacity: 0});
const qcLine = el('path', {d: qcD, fill: 'none', stroke: '#151515', 'stroke-width': 4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke'});
world.insertBefore(qcFill, qcLine);
const qcMid = [(qcB[0][0] + qcB[1][0]) / 2, (qcB[0][1] + qcB[1][1]) / 2];
// France posée dans la 1re bande, Belgique au centre, France sur le Canada (vraie échelle)
const frIn = el('path', {d: frD, transform: `translate(${qcMid[0] + 90 - frC[0]},${qcMid[1] + 60 - frC[1]})`, fill: '#FF4F1F', stroke: '#151515', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke'});
const beIn = el('path', {d: beD, transform: `translate(${qcMid[0] - beC[0]},${qcMid[1] - beC[1]})`, fill: '#FF4F1F', opacity: 0});
const canMid = [(canB[0][0] + canB[1][0]) / 2, (canB[0][1] + canB[1][1]) / 2 + 250];
const frCan = el('path', {d: frD, transform: `translate(${canMid[0] - frC[0]},${canMid[1] - frC[1]})`, fill: '#FF4F1F', stroke: '#151515', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke', opacity: 0});
// étiquettes écran (hors du groupe zoomé)
const lab = document.getElementById('labels');
const bandTxt = bands.map(b => { const g = el('g', {opacity: 0}, lab);
  el('text', {class: 'band-n', 'text-anchor': 'middle', 'font-size': 86}, g).textContent = String(b.k + 1);
  el('text', {class: 'band-l', 'text-anchor': 'middle', 'font-size': 26, dy: 40}, g).textContent = 'FRANCE';
  return g; });
const fh = el('text', {id: 'fhand', 'text-anchor': 'start'}, lab);
const fitQ = (() => { const w = qcB[1][0] - qcB[0][0], h = qcB[1][1] - qcB[0][1]; return {z: 0.96 * Math.min(BOX.w / w, BOX.h / h), x: qcMid[0], y: qcMid[1]}; })();
const fitC = (() => { const w = canB[1][0] - canB[0][0], h = canB[1][1] - canB[0][1]; return {z: 0.98 * Math.min(1000 / w, BOX.h / h), x: (canB[0][0] + canB[1][0]) / 2, y: (canB[0][1] + canB[1][1]) / 2}; })();
const inout = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
function fillSeek(t) {
  // caméra : léger recul continu sur le Québec, puis zoom arrière vers le Canada
  const [zt, zd] = T.zoom;
  const zA = fitQ.z * (1.07 - 0.07 * clamp(t / zt));
  const p = inout((t - zt) / zd);
  const zB = fitC.z * (1 - 0.03 * clamp((t - zt - zd) / 6));
  const z = Math.exp(Math.log(zA) + (Math.log(zB) - Math.log(zA)) * p);
  const X = fitQ.x + (fitC.x - fitQ.x) * p, Y = fitQ.y + (fitC.y - fitQ.y) * p;
  const tx = BOX.x - z * X, ty = BOX.y - z * Y;
  world.setAttribute('transform', `translate(${tx},${ty}) scale(${z})`);
  const S = (x, y) => [tx + z * x, ty + z * y];
  // fond de points
  const L = Math.log2(z * 40), f = L - Math.floor(L), sp = 40 * Math.pow(2, f);
  [['pd0', sp, 1 - f], ['pd1', sp * 2, f]].forEach(([id, spc, o], i) => { const pt = document.getElementById(id);
    pt.setAttribute('width', spc); pt.setAttribute('height', spc); pt.setAttribute('x', ((tx % spc) + spc) % spc); pt.setAttribute('y', ((ty % spc) + spc) % spc);
    document.getElementById('bg' + i).setAttribute('opacity', (0.9 * o).toFixed(3)); });
  // 1) France dans le Québec : 3 bandes de même surface que la France
  const [b0, bstep] = T.bands, bOut = clamp((t - T.bel[0]) / 0.4);
  frIn.style.opacity = (1 - clamp((t - b0) / 0.5)) * 1;
  bands.forEach((b, k) => { const q = inout((t - b0 - k * bstep) / 0.7);
    b.r.setAttribute('height', (b.y1 - b.y0) * q); b.r.style.opacity = 1 - bOut; b.ln.setAttribute('opacity', (q >= 1 ? 1 : 0) * (1 - bOut));
    const [sx, sy] = S(b.x, (b.y0 + b.y1) / 2); bandTxt[k].setAttribute('transform', `translate(${sx},${sy + 10})`);
    bandTxt[k].style.opacity = clamp((t - b0 - k * bstep - 0.4) / 0.3) * (1 - bOut); });
  // 2) Belgique : la vraie Belgique, puis N carrés de même surface
  const [be0, c0, c1] = T.bel;
  const beO = clamp((t - be0) / 0.3) * (1 - clamp((t - c0) / 0.4));
  beIn.style.opacity = beO;
  const [bx, by] = S(qcMid[0] + (beB[1][0] - beB[0][0]) / 2, qcMid[1]);
  const shown = (t - c0) / (c1 - c0) * cellEls.length, cOut = clamp((t - zt) / 0.5);
  cellEls.forEach((g, k) => { const o = clamp(shown - k); g.style.opacity = o * (1 - cOut); });
  // 3) zoom arrière : le Québec en orange parmi les provinces
  prov.style.opacity = clamp((t - zt) / 0.6);
  qcFill.style.opacity = clamp((t - zt - 0.2) / 0.5) * (1 - 0.65 * clamp((t - T.can) / 0.4));
  qcLine.style.opacity = 1 - clamp((t - zt - zd) / 0.4) * 0.6;
  // 4) la France à la vraie échelle sur le Canada
  frCan.style.opacity = clamp((t - T.can - 0.2) / 0.4);
  // annotation manuscrite (une seule à la fois)
  let ht = '', hx = 0, hy = 0;
  if (beO > 0.05) { ht = '← 1 Belgique'; [hx, hy] = [bx + 16, by + 14]; fh.style.opacity = beO; }
  else if (t >= c0 && t < zt) { ht = '1 carré = 1 Belgique'; [hx, hy] = [BOX.x - 330, 1652]; fh.style.opacity = clamp((t - c0) / 0.3) * (1 - cOut); }
  else if (t >= T.can) { const [fx, fy] = S(canMid[0] + (frB[1][0] - frB[0][0]) / 2, canMid[1]); ht = '← la France'; [hx, hy] = [fx + 12, fy + 14]; fh.style.opacity = clamp((t - T.can - 0.4) / 0.3); }
  else fh.style.opacity = 0;
  fh.textContent = ht; fh.setAttribute('x', hx); fh.setAttribute('y', hy);
  document.getElementById('vis').style.opacity = 1 - 0.85 * clamp((t - ctaT) / 0.4);
}
"""


FIT_JS = r"""
// Visuel « fit » (série « Combien de France ? ») : un territoire à plat (projection équivalente), la vraie France
// posée dessus dès l'image 0, puis N carrés « 1 France » et N carrés « 1 Belgique » (surface).
const FV = D.visual, T = FV.times, NS = 'http://www.w3.org/2000/svg';
const BOX = {x: 540, y: FV.cy || 1190, w: 940, h: FV.h || 820};
const R = 6371.0088, HS = SHAPES[FV.host], hc = FV.center || d3.geoCentroid(HS);
const gH = d3.geoPath(d3.geoAzimuthalEqualArea().rotate([-hc[0], -hc[1]]).scale(R).translate([0, 0]));
const own = f => { const c = d3.geoCentroid(f); return d3.geoPath(d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).scale(R).translate([0, 0])); };
const hD = gH(HS), hB = gH.bounds(HS), hC = gH.centroid(HS);
const frP = own(SHAPES.fra), frD = frP(SHAPES.fra), frC = frP.centroid(SHAPES.fra), frB = frP.bounds(SHAPES.fra);
const beP = own(SHAPES.bel), beD = beP(SHAPES.bel), beC = beP.centroid(SHAPES.bel), beB = beP.bounds(SHAPES.bel);
const world = document.getElementById('world'), lab = document.getElementById('labels');
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || world).appendChild(e); return e; };
const hw = hB[1][0] - hB[0][0], hh = hB[1][1] - hB[0][1];
const RES = Math.max(2, Math.max(hw, hh) / 2500);
const W0 = Math.ceil(hw / RES), H0 = Math.ceil(hh / RES);
const cv = document.createElement('canvas'); cv.width = W0; cv.height = H0;
const cx = cv.getContext('2d'); cx.setTransform(1 / RES, 0, 0, 1 / RES, -hB[0][0] / RES, -hB[0][1] / RES);
cx.fill(new Path2D(hD)); const px = cx.getImageData(0, 0, W0, H0).data;
const inside = (x, y) => { const i = Math.floor((y - hB[0][1]) / RES), j = Math.floor((x - hB[0][0]) / RES);
  return i >= 0 && j >= 0 && i < H0 && j < W0 && px[(i * W0 + j) * 4 + 3] > 127; };
// N carrés dont le centre tombe dans le territoire (taille trouvée par dichotomie ; s'il y en a trop, on garde les plus centraux)
function gridN(N) {
  const at = s => { const c = []; for (let y = hB[0][1] + s / 2; y < hB[1][1]; y += s) for (let x = hB[0][0] + s / 2; x < hB[1][0]; x += s) if (inside(x, y)) c.push([x, y, s]); return c; };
  let lo = RES, hi = Math.max(hw, hh), best = at(lo);
  for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2, c = at(m); if (c.length >= N) { lo = m; best = c; } else hi = m; }
  best.sort((a, b) => Math.hypot(a[0] - hC[0], a[1] - hC[1]) - Math.hypot(b[0] - hC[0], b[1] - hC[1]));
  return best.slice(0, N).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
// carré de la vraie surface (1 France, 1 Belgique), réduit seulement s'il chevaucherait son voisin
const mini = (cells, d, c, b, area) => cells.map(([x, y, s]) => {
  const q = Math.min(Math.sqrt(area), s * 0.92);
  const g = el('g', {transform: `translate(${x},${y})`, opacity: 0});
  el('rect', {x: -q / 2, y: -q / 2, width: q, height: q, rx: q * 0.1, fill: '#FF4F1F'}, g);
  const k = (q * 0.74) / Math.max(b[1][0] - b[0][0], b[1][1] - b[0][1]);
  el('path', {d, transform: `scale(${k}) translate(${-c[0]},${-c[1]})`, fill: '#F3EEE3'}, g);
  return g; });
el('path', {d: hD, fill: '#DDD5C7'});
const frCells = mini(gridN(FV.n_fr), frD, frC, frB, frP.area(SHAPES.fra)), beCells = mini(gridN(FV.n_be), beD, beC, beB, beP.area(SHAPES.bel));
el('path', {d: hD, fill: 'none', stroke: '#151515', 'stroke-width': 4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke'});
const frIn = el('path', {d: frD, fill: '#FF4F1F', stroke: '#151515', 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke'});
const fh = el('text', {id: 'fhand', 'text-anchor': 'start'}, lab);
const fit = {z: Math.min(BOX.w / hw, BOX.h / hh), x: hB[0][0] + hw / 2, y: hB[0][1] + hh / 2};
const bg = document.getElementById('bg0'); bg.setAttribute('opacity', 0.9); document.getElementById('bg1').setAttribute('opacity', 0);
function fitSeek(t) {
  const z = fit.z * (1 + 0.04 * clamp(t / D.duration));
  const tx = BOX.x - z * fit.x, ty = BOX.y - z * fit.y;
  world.setAttribute('transform', `translate(${tx},${ty}) scale(${z})`);
  // la vraie France, posée au centre dès l'image 0 (légère pulsation pour donner du mouvement)
  const [f0, fstep] = T.fr, [b0, c0, c1] = T.be;
  const pul = 1 + 0.05 * Math.sin(t * 5) * (1 - clamp((t - f0) / 0.3));
  frIn.setAttribute('transform', `translate(${hC[0]},${hC[1]}) scale(${pul}) translate(${-frC[0]},${-frC[1]})`);
  frIn.style.opacity = 1 - clamp((t - f0) / 0.4);
  const fOut = clamp((t - b0) / 0.4);
  frCells.forEach((g, k) => { g.style.opacity = clamp((t - f0 - k * fstep) / 0.25) * (1 - fOut); });
  const shown = (t - c0) / (c1 - c0) * beCells.length;
  beCells.forEach((g, k) => { g.style.opacity = clamp(shown - k); });
  // une seule annotation manuscrite à la fois
  let ht = '', hx = 0, hy = 0, ho = 0;
  if (t < f0) { const sx = tx + z * (hC[0] + (frB[1][0] - frB[0][0]) / 2 * pul), sy = ty + z * hC[1];
    ht = '← la France'; hx = sx + 14; hy = sy + 14; ho = 1; }
  else if (t < b0) { ht = '1 carré = 1 France'; hx = 150; hy = 1690; ho = clamp((t - f0) / 0.3) * (1 - fOut); }
  else { ht = '1 carré = 1 Belgique'; hx = 150; hy = 1690; ho = clamp((t - c0) / 0.3); }
  fh.textContent = ht; fh.setAttribute('x', hx); fh.setAttribute('y', hy); fh.style.opacity = ho;
}
"""

RACE_CSS = """
body.z h1{font-size:76px}
body.z .cap{top:352px}
body.z .counter,body.z .legend{display:none}
body.z #vis{left:0;top:0;width:1080px;height:1920px}
#race{position:absolute;inset:0}
#planet{position:absolute;left:290px;top:600px;width:500px;height:500px}
#planet img{width:500px;height:500px;display:block}
#rarr{position:absolute;left:-50px;top:-50px;width:600px;height:600px;overflow:visible}
#sky{position:absolute;left:120px;top:600px;width:780px;height:500px;opacity:0;overflow:hidden}
#sky .hz{position:absolute;left:0;right:0;top:400px;height:100px;background:#151515}
#sky .sun{position:absolute;left:60px;width:150px;height:150px;border-radius:50%;background:#FF4F1F}
#sky span{position:absolute;top:420px;font-family:Grotesk;font-weight:700;font-size:34px;letter-spacing:.08em;color:#F3EEE3}
#sky .ow{left:30px} #sky .oe{right:30px}
#bars{position:absolute;left:120px;width:780px;top:1150px;display:flex;flex-direction:column;gap:46px}
.rh{display:flex;justify-content:space-between;align-items:baseline;gap:16px}
.rl{font-family:Grotesk;font-weight:700;font-size:34px}
.rv{font-family:Archivo;font-weight:900;font-size:46px;letter-spacing:-.02em;white-space:nowrap}
.rv b{font-weight:900;font-variant-numeric:tabular-nums}
.rt{position:relative;height:70px;margin-top:12px;box-shadow:inset 0 0 0 4px #151515}
.rf{position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(-45deg,#151515 0 5px,transparent 5px 15px)}
.rrow.acc .rf{background:#FF4F1F}
.rrow.acc .rv{color:#FF4F1F}
.rv .ok{font-style:normal;opacity:0;font-family:Inter;font-weight:600;font-size:40px}
#gap{position:absolute;left:120px;width:780px;top:1470px;font-family:Archivo;font-weight:900;font-size:96px;letter-spacing:-.04em;color:#FF4F1F;text-align:right;opacity:0}
"""

RACE_JS = r"""
// Visuel « race » : deux barres qui avancent avec le même compteur de jours ; chacune se remplit
// quand son tour est fini (ex. Vénus : 1 an = 225 jours, 1 jour = 243 jours).
const RV = D.visual, RT = RV.times;
const rows = RV.rows.map((r, i) => Object.assign({el: document.getElementById('rr' + i)}, r));
const maxV = Math.max(...rows.map(r => r.value)), minV = Math.min(...rows.map(r => r.value));
// compteur : linéaire jusqu'au 1er arrivé, puis plus lent jusqu'au 2e (même horloge pour les deux barres)
function days(t) {
  const [t0, t1, t2] = RT.run;
  if (t <= t0) return 0;
  if (t <= t1) return minV * (t - t0) / (t1 - t0);
  return minV + (maxV - minV) * ease((t - t1) / (t2 - t1));
}
function raceSeek(t) {
  const d = days(t);
  rows.forEach(r => {
    const p = Math.min(1, d / r.value);
    r.el.querySelector('.rf').style.width = (p * 100).toFixed(2) + '%';
    r.el.querySelector('.rn').textContent = fmt(Math.min(d, r.value));
    r.el.querySelector('.ok').style.opacity = p >= 1 ? 1 : 0;
    r.el.classList.toggle('acc', p >= 1 && r.value === maxV);
  });
  const gap = document.getElementById('gap'), tw0 = RT.twist;
  gap.textContent = (maxV - minV) + ' jours de plus';
  gap.style.opacity = clamp((t - RT.run[2] - 0.1) / 0.3) * (1 - 0.75 * clamp((t - tw0 - 0.9) / 0.4));
  gap.style.transform = `scale(${1 + 0.08 * Math.sin(Math.PI * clamp((t - RT.run[2] - 0.1) / 0.4))})`;
  // planète : rotation lente, puis à l'envers (le sens est montré par la flèche)
  const tw = RT.twist, rev = clamp((t - tw) / 0.5);
  const ang = (t < tw ? -14 * t : -14 * tw + 18 * (t - tw));
  const pl = document.getElementById('planet');
  pl.querySelector('img').style.transform = `rotate(${ang}deg)`;
  document.getElementById('rarr').style.transform = `scaleX(${1 - 2 * rev})`;
  pl.style.opacity = 1 - clamp((t - tw - 0.9) / 0.4);
  const sky = document.getElementById('sky');
  sky.style.opacity = clamp((t - tw - 0.9) / 0.4);
  const sp = ease((t - tw - 1.1) / 1.2);
  sky.querySelector('.sun').style.top = (400 - 260 * sp) + 'px';
  document.getElementById('bars').style.opacity = 1 - 0.75 * clamp((t - tw - 0.9) / 0.4);
}
"""


def words(text: str) -> list[str]:
    """Découpe en mots HTML ; *x* → orange ; garde « 2 586 », « ? », « : » collés au mot précédent."""
    out, em = [], False
    for tok in (text or "").split():
        if tok == "|":           # « | » = retour à la ligne voulu
            out.append("<br>")
            continue
        tokens = []
        while tok:
            if tok.startswith("*"):
                em = not em
                tok = tok[1:]
                continue
            i = tok.find("*")
            part, rest = (tok, "") if i < 0 else (tok[:i], tok[i:])
            if part:
                tokens.append((part, em))
            tok = rest
        if not tokens:
            continue
        piece = "".join(f'<em>{html.escape(p)}</em>' if e else html.escape(p) for p, e in tokens)
        raw = "".join(p for p, _ in tokens)
        if out and out[-1] != "<br>" and (re.fullmatch(r"[?!:;»%]+", raw) or (re.fullmatch(r"\d+[\d,.]*", raw) and re.search(r"\d</?\w*>?$|\d$", out[-1]))):
            out[-1] += " " + piece
        else:
            out.append(piece)
    return out


def caption_html(i: int, cap: dict) -> str:
    ws = "".join(w if w == "<br>" else f'<span class="w">{w}</span> ' for w in words(cap["text"])).replace("{n}", '<span class="cnt">1</span>')
    sub = f'<p class="sub">{html.escape(cap["sub"])}</p>' if cap.get("sub") else ""
    return f'<div class="cap" id="cap{i}"><h1>{ws}</h1>{sub}</div>'


def build_html(post: dict) -> str:
    a = post["anim"]
    v = a.get("visual", {})
    f = (ROOT / "assets/fonts").as_uri()
    caps = "".join(caption_html(i, c) for i, c in enumerate(a["captions"]))
    cta = a.get("cta")
    cta_words = "".join(f'<span class="w">{w}</span> ' for w in words(cta.get("text") or ("Envoie ça à quelqu'un " + cta["target"]))) if cta else ""
    devise = "La preuve en un <em>graphique</em>."
    # Sources courtes (la légende garde les liens) : champ anim.sources, sinon début de chaque label
    srcs = a.get("sources") or " · ".join(x["label"].split(",")[0].split(" (")[0] for x in post.get("sources", []))
    dots = "".join(f'<i style="background:{C["accent"] if k == 4 else C["ink"]}"></i>' for k in range(5))
    visual = ""
    if v.get("type") == "grid":
        n, cols = v["n"], v.get("cols", 36)
        cell = (SAFE["x1"] - SAFE["x0"]) // cols
        sq = cell - 3
        cells = "".join(f'<i style="left:{(k % cols) * cell}px;top:{(k // cols) * cell}px;width:{sq}px;height:{sq}px"></i>' for k in range(n))
        rows = -(-n // cols)
        if v.get("ghost"):   # carrés vides en fond (ex. « sur 100 ») : l'unité de comparaison reste visible
            cells = "".join(f'<i class="g" style="left:{(k % cols) * cell}px;top:{(k // cols) * cell}px;width:{sq}px;height:{sq}px"></i>' for k in range(n)) + cells
        visual = f'<div id="grid" style="width:{cols * cell}px;height:{rows * cell}px">{cells}</div>'
    if v.get("type") == "race":
        img = (ROOT / v.get("image", "assets/images/anim/venus-disc.png")).as_uri()
        bars = "".join(
            f'<div class="rrow" id="rr{i}"><div class="rh"><span class="rl">{html.escape(r["label"])}</span>'
            f'<span class="rv"><b class="rn">0</b> jours<i class="ok"> ✓</i></span></div><div class="rt"><div class="rf"></div>'
            f'</div></div>' for i, r in enumerate(v["rows"]))
        visual = (f'<div id="race"><div id="planet"><img src="{img}"><svg id="rarr" viewBox="-300 -300 600 600">'
                  '<path d="M -170 -205 A 266 266 0 0 1 170 -205" fill="none" stroke="#FF4F1F" stroke-width="10" stroke-linecap="round"/>'
                  '<path id="ahead" d="M 150 -232 L 196 -196 L 140 -176 Z" fill="#FF4F1F"/></svg></div>'
                  '<div id="sky"><div class="sun"></div><div class="hz"></div><span class="ow">OUEST</span><span class="oe">EST</span></div>'
                  f'<div id="bars">{bars}</div><div id="gap"></div></div>')
    if v.get("type") == "timeline":
        tw = SAFE["x1"] - SAFE["x0"]
        r0, r1 = v["range"]
        X = lambda yr: round((yr - r0) / (r1 - r0) * tw)
        ay = v.get("axis_y", 354)
        parts = [f'<div class="ax" style="top:{ay}px"></div>']
        for tk in v.get("ticks", []):
            x = X(tk["year"])
            pos = "left:0" if x < 90 else ("right:0" if x > tw - 90 else "left:0;transform:translateX(-50%)")
            parts.append(f'<div class="tk" style="left:{x - 1}px;top:{ay}px"><span style="{pos}">{html.escape(tk["text"])}</span></div>')
        for b in v.get("bands", []):
            x0, x1 = X(b["from"]), X(b["to"])
            y = ay - 96 - b.get("row", 0) * 158
            acc = " acc" if b.get("accent") else ""
            parts.append(f'<div class="bd{acc}{" open" if b.get("open") else ""}" data-w="{x1 - x0}" style="left:{x0}px;top:{y}px"></div>')
            lx = b.get("label_x", x0)
            parts.append(f'<div class="bl{acc}" style="left:{lx}px;bottom:{490 - y + 12}px"><b>{html.escape(b["label"])}</b>'
                         f'<span>{html.escape(b.get("years", ""))}</span></div>')
        for g in v.get("gaps", []):
            x0, x1 = X(g["from"]), X(g["to"])
            parts.append(f'<div class="gp" style="left:{x0}px;width:{x1 - x0}px;top:{ay + 66}px"></div>')
            parts.append(f'<div class="gt" style="left:{x1 + 18}px;top:{ay + 52}px">{html.escape(g["text"])}</div>')
        visual = f'<div id="tl">{"".join(parts)}</div>'
    if v.get("type") == "lat":
        visual = '<svg id="lat" width="1080" height="560"></svg>'
    if v.get("type") == "zeros":
        # échiquier (image 0 pleine) puis « 1 » suivi de N zéros écrits en entier
        back, pawn = "♜♞♝♛♚♝♞♜", "♟"
        rows = [back, pawn * 8, "", "", "", "", "♙" * 8, "♖♘♗♕♔♗♘♖"]
        sq = (SAFE["x1"] - SAFE["x0"]) // 8
        cells = []
        for r in range(8):
            for c in range(8):
                pc = rows[r][c] + "\ufe0e" if rows[r] else ""
                cells.append(f'<i class="{"dk" if (r + c) % 2 else "lt"}" style="left:{c * sq}px;top:{r * sq}px;width:{sq}px;height:{sq}px">{pc}</i>')
        cols = v.get("cols", 16)
        zw = (SAFE["x1"] - SAFE["x0"]) // cols
        ch = [("1", "")] + [("0", "")] * v["a"] + [("0", " acc")] * (v["b"] - v["a"])
        digs = "".join(f'<b class="zd{k2}" style="left:{(k % cols) * zw}px;top:{(k // cols) * 66}px;width:{zw}px">{d}</b>' for k, (d, k2) in enumerate(ch))
        visual = f'<div id="board" style="height:{8 * sq}px">{"".join(cells)}</div><div id="zz">{digs}</div>'
    zoom = v.get("type") in ("zoom", "fill", "fit")
    if zoom:
        visual = '<svg id="map" width="1080" height="1920"><defs>' + "".join(
            f'<pattern id="pd{k}" patternUnits="userSpaceOnUse" width="40" height="40"><circle cx="3" cy="3" r="2.8" fill="{C["line"]}"/></pattern>'
            for k in (0, 1)) + '<linearGradient id="fadeg" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">' \
            '<stop offset="0.30" stop-color="#000"/><stop offset="0.345" stop-color="#fff"/></linearGradient>' \
            '<mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="url(#fadeg)"/></mask>' \
            '</defs><rect id="bg0" width="1080" height="1920" fill="url(#pd0)"/><rect id="bg1" width="1080" height="1920" fill="url(#pd1)"/>' \
            '<g mask="url(#fade)"><g id="world"></g><g id="labels"></g></g><g id="mark"><circle r="20" fill="none" stroke-width="3"/><circle r="9"/></g>' \
            '<text id="hand" font-family="Hand" font-size="46" font-weight="700"></text></svg>'
    legend = html.escape(v.get("legend", ""))
    sp = a.get("share_pop") or []
    sp = [[x, 2.5] if isinstance(x, (int, float)) else [x["t"], x.get("dur", 2.5)] for x in sp]
    sp_html = ('<div id="sp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'
               '<path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9z"/></svg>partage</div>') if sp else ""
    data = json.dumps({"sp": sp, "captions": a["captions"], "cta": cta, "visual": v, "duration": a["duration"],
                       "step": a.get("word_step", WORD_STEP)}, ensure_ascii=False)
    js = (ROOT / "assets/js").as_uri()
    libs = (f'<script src="{js}/d3-array.min.js"></script><script src="{js}/d3-geo.min.js"></script>'
            f'<script src="{(ROOT / "assets/map/zoom-shapes.js").as_uri()}"></script>') if zoom else (
            f'<script src="{js}/d3-array.min.js"></script><script src="{js}/d3-geo.min.js"></script>'
            f'<script src="{js}/topojson-client.min.js"></script><script src="{(ROOT / "assets/map/countries-50m.js").as_uri()}"></script>'
            if v.get("type") == "lat" else "")
    zcss = ZOOM_CSS if zoom else ""
    if v.get("top"):   # position verticale du visuel (grid/count), si les titres sont longs
        zcss += f"#vis{{top:{int(v['top'])}px}}"
    if v.get("type") in ("fill", "fit"):
        zcss += FILL_CSS
    if v.get("type") == "race":
        zcss = RACE_CSS
    if v.get("type") == "timeline":
        zcss += TL_CSS
    if v.get("type") == "lat":
        zcss += LAT_CSS
    zlabel = "" if v.get("type") in ("fill", "fit") else ('<div id="zl"><p class="k" id="zk"></p><p class="v"><span class="n" id="zn"></span>'
              f'<span class="u">{html.escape(v.get("unit", ""))}</span></p><p class="nt" id="znt"></p></div>') if zoom else ""
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Archivo;src:url({f}/archivo-latin-900-normal.woff2);font-weight:900}}
@font-face{{font-family:Grotesk;src:url({f}/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:Inter;src:url({f}/inter-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:Inter;src:url({f}/inter-latin-600-normal.woff2);font-weight:600}}
@font-face{{font-family:Hand;src:url({f}/caveat-latin-700-normal.woff2);font-weight:700}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{background:{C['paper']};color:{C['ink']};font-family:Inter,sans-serif;position:relative;-webkit-font-smoothing:antialiased}}
em{{font-style:normal;color:{C['accent']}}}
.grain{{position:absolute;inset:0;opacity:.08;mix-blend-mode:multiply;pointer-events:none;z-index:9}}
.top{{position:absolute;left:{SAFE['x0']}px;width:{SAFE['x1'] - SAFE['x0'] + 60}px;top:{SAFE['y0'] + 12}px;display:flex;justify-content:space-between;align-items:center;font-family:Grotesk;font-weight:700}}
.sig{{font-size:30px;letter-spacing:-.02em;display:flex;gap:12px;align-items:center}}
.sig b{{display:inline-flex;gap:6px}} .sig b i{{width:10px;height:10px;border-radius:50%;background:{C['ink']};display:block}} .sig b i:last-child{{background:{C['accent']}}}
.ok{{font-size:20px;letter-spacing:.14em;color:{C['muted']}}}
.cap{{position:absolute;left:{SAFE['x0']}px;width:{SAFE['x1'] - SAFE['x0']}px;top:{SAFE['y0'] + 90}px;opacity:0}}
h1{{font-family:Archivo;font-weight:900;font-size:78px;line-height:1.04;letter-spacing:-.03em}}
.w{{opacity:0;display:inline-block}}
.sub{{margin-top:22px;font-size:34px;line-height:1.3;color:{C['muted']};font-weight:600}}
#vis{{position:absolute;left:{SAFE['x0']}px;top:680px;width:{SAFE['x1'] - SAFE['x0']}px;transform-origin:50% 50%}}
#grid{{position:relative}} #grid i{{position:absolute;background:{C['accent']};border-radius:3px;opacity:0;transform:scale(.2)}} #grid i.g{{background:{C['line']};opacity:.55;transform:none}}
.legend{{position:absolute;left:{SAFE['x0']}px;top:1074px;font-size:24px;color:{C['muted']};font-weight:600}}
.counter{{position:absolute;left:{SAFE['x0']}px;top:1128px;display:flex;align-items:baseline;gap:18px}}
.counter .n{{font-family:Archivo;font-weight:900;font-size:104px;line-height:1;color:{C['accent']};letter-spacing:-.03em;font-variant-numeric:tabular-nums}}
.counter .u{{font-family:Archivo;font-weight:900;font-size:46px}}
#cta{{position:absolute;left:{SAFE['x0']}px;width:{SAFE['x1'] - SAFE['x0']}px;top:{SAFE['y0'] + 110}px;opacity:0}}
#cta h1{{font-size:74px}}
#sp{{position:absolute;right:{1080 - SAFE['x1']}px;top:{SAFE['y1'] - 96}px;display:flex;align-items:center;gap:14px;padding:16px 28px 16px 22px;border-radius:60px;background:{C['ink']};color:{C['paper']};font-family:Grotesk;font-weight:700;font-size:34px;letter-spacing:.01em;opacity:0;box-shadow:0 6px 18px rgba(0,0,0,.18)}}
#sp svg{{width:40px;height:40px}}
#board{{position:relative}} #board i{{position:absolute;display:flex;align-items:center;justify-content:center;font-family:'DejaVu Sans';font-style:normal;font-size:72px;color:{C['ink']};line-height:1}}
#board i.dk{{background:{C['line']}}} #board i.lt{{background:{C['paper']}}}
#zz{{position:absolute;left:0;top:0;width:100%}} #zz b{{position:absolute;font-family:Archivo;font-weight:900;font-size:62px;line-height:66px;text-align:center;color:{C['ink']};opacity:0}} #zz b.acc{{color:{C['accent']}}}
#cta .dev{{margin-top:70px;padding-top:34px;border-top:4px solid {C['ink']};font-family:Archivo;font-weight:900;font-size:64px;line-height:1.05;letter-spacing:-.03em}}
#cta .fol{{margin-top:40px;display:flex;align-items:center;gap:26px}}
.av{{width:124px;height:124px;flex:none;border-radius:50%;background:{C['paper']};box-shadow:inset 0 0 0 3px {C['line']};display:flex;align-items:center;justify-content:center}}
.av div{{font-family:Grotesk;font-weight:700;font-size:25px;line-height:.92;letter-spacing:-.03em}}
.av .d{{display:flex;gap:4px;margin-top:6px}} .av .d i{{width:7px;height:7px;border-radius:50%;display:block}}
.fol .t{{font-family:Archivo;font-weight:900;font-size:40px;line-height:1.1;letter-spacing:-.02em}}
.fol .t span{{display:block;font-family:Grotesk;font-weight:700;font-size:24px;color:{C['muted']};margin-top:6px;letter-spacing:0}}
#cta .srcl{{margin-top:30px;font-size:23px;line-height:1.35;color:{C['muted']};font-weight:600}}
#cta .srcl b{{color:{C['ink']};font-weight:600}}
{zcss}</style>{libs}</head><body class="{'z' if zoom or v.get('type') == 'race' else ''}">
<svg class="grain" width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
<div class="top"><div class="sig">le saviez graph <b><i></i><i></i><i></i><i></i><i></i></b></div><div class="ok">✓ FAIT VÉRIFIÉ</div></div>
{caps}
<div id="vis">{visual}</div><p class="legend" id="legend">{legend}</p>{zlabel}
<div class="counter" id="counter"><span class="n" id="cn">0</span><span class="u">{html.escape(v.get('counter_suffix', ''))}</span></div>
<div id="cta"><h1>{cta_words}</h1><p class="dev">{devise}</p><div class="fol"><div class="av"><div>le<br>saviez<br>graph<div class="d">{dots}</div></div></div><div class="t">Suis @{BRAND.get('handle', 'lesaviezgraph').lstrip('@')}<span>Un fait vérifié par jour</span></div></div>
<p class="srcl">{'<b>✓ Sources :</b> ' + html.escape(srcs) if srcs else ''}</p></div>
{sp_html}
<script>
const D = {data};
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const fmt = n => String(Math.round(n)).replace(/\\B(?=(\\d{{3}})+(?!\\d))/g, '\\u202f');
const caps = [...document.querySelectorAll('.cap')], cells = [...document.querySelectorAll('#grid i:not(.g)')];
const ctaT = D.cta ? D.cta.t : 1e9;
function reveal(el, t0, t, instant, step) {{
  step = step || D.step;
  el.querySelectorAll('.w').forEach((w, k) => {{
    const o = instant ? 1 : ease((t - t0 - k * step) / 0.18);
    w.style.opacity = o; w.style.transform = `translateY(${{(1 - o) * 14}}px)`;
  }});
  const sub = el.querySelector('.sub');
  if (sub) sub.style.opacity = instant ? 1 : ease((t - t0 - el.querySelectorAll('.w').length * step) / 0.25);
}}
{(FILL_JS if v.get("type") == "fill" else FIT_JS if v.get("type") == "fit" else ZOOM_JS) if zoom else (RACE_JS if v.get("type") == "race" else TL_JS if v.get("type") == "timeline" else LAT_JS if v.get("type") == "lat" else '')}
window.seek = function (t) {{
  // légendes : chacune visible de son t jusqu'au t de la suivante (fondu de 0,2 s)
  caps.forEach((el, i) => {{
    const t0 = D.captions[i].t, t1 = i + 1 < caps.length ? D.captions[i + 1].t : ctaT;
    // l'ancien texte disparaît AVANT le nouveau (jamais deux textes superposés)
    const vis = t >= t0 && t < t1;
    el.style.opacity = vis ? Math.min(1, (t1 - t) / 0.18) : 0;
    if (vis) reveal(el, t0, t, i === 0);
  }});
  // visuel
  const v = D.visual || {{}}, out = clamp((t - ctaT) / 0.3);
  const vis = document.getElementById('vis'), ctr = document.getElementById('counter');
  vis.style.opacity = 1 - out; ctr.style.opacity = 1 - out;
  if (v.type !== 'zoom') vis.style.transform = `scale(${{1 + 0.02 * clamp(t / D.duration)}})`;
  document.getElementById('legend').style.opacity = 1 - out;
  if (v.type === 'zoom') {{ zoomSeek(t); const zl = document.getElementById('zl'); zl.style.opacity = 1 - out; }}
  if (v.type === 'fill') fillSeek(t);
  if (v.type === 'fit') fitSeek(t);
  if (v.type === 'race') raceSeek(t);
  if (v.type === 'timeline') tlSeek(t);
  if (v.type === 'lat') latSeek(t);
  if (v.type === 'zeros') {{
    const bd = document.getElementById('board'), zs = [...document.querySelectorAll('#zz b')];
    document.getElementById('counter').style.opacity = 0;
    bd.style.opacity = 1 - clamp((t - v.t_a + 0.1) / 0.4);
    zs.forEach((z, k) => {{
      const tk = k <= v.a ? v.t_a + (v.d_a || 2.4) * k / v.a : v.t_b + (v.d_b || 2.0) * (k - v.a - 1) / (v.b - v.a);
      const o = ease((t - tk) / 0.12); z.style.opacity = o; z.style.transform = `scale(${{1.6 - 0.6 * o}})`;
    }});
    if (v.t_pulse) zs.slice(v.a + 1).forEach(z => {{ const p = clamp((t - v.t_pulse) / 0.5); z.style.transform += ` translateY(${{-10 * Math.sin(p * Math.PI)}}px)`; }});
  }}
  if (v.counter_t !== undefined) {{ const cq = clamp((t - v.counter_t) / 0.3) * (1 - out);
    ctr.style.opacity = cq; document.getElementById('legend').style.opacity = cq; }}
  // compteurs dans les titres (« {{n}} »)
  caps.forEach((el, i) => {{ const c = D.captions[i].count, n = el.querySelector('.cnt'); if (!c || !n) return;
    let val = c.step ? Math.min(c.to, c.from + Math.floor(Math.max(0, t - c.t0) / c.step))
                     : c.from + (c.to - c.from) * ease((t - c.t0) / (c.t1 - c.t0));
    n.textContent = fmt(Math.max(c.from, val)); }});
  if (v.type === 'grid') {{
    let shown;
    if (v.path) {{ // [[t, carrés], …] : remplissage par étapes (ex. 006 : 1 an, puis 42 ans)
      const P = v.path; shown = P[P.length - 1][1];
      for (let k = 1; k < P.length; k++) if (t < P[k][0]) {{
        shown = P[k - 1][1] + (P[k][1] - P[k - 1][1]) * clamp((t - P[k - 1][0]) / (P[k][0] - P[k - 1][0])); break; }}
    }} else {{ const [f0, f1] = v.fill, p = clamp((t - f0) / (f1 - f0)); shown = Math.max(1, p * v.n); }}
    cells.forEach((c, k) => {{
      const o = clamp(shown - k, 0, 1);
      c.style.opacity = o; c.style.transform = `scale(${{0.2 + 0.8 * o}})`;
    }});
    document.getElementById('cn').textContent = v.counter_mult ? fmt(Math.min(v.n, shown) * v.counter_mult) : fmt(Math.min(v.n, Math.ceil(shown)));
  }} else if (v.type === 'count') {{
    const [f0, f1] = v.fill, p = ease((t - f0) / (f1 - f0));
    document.getElementById('cn').textContent = fmt(v.n * p);
  }}
  // appel à l'envoi
  const cta = document.getElementById('cta');
  if (D.cta) {{ cta.style.opacity = clamp((t - ctaT) / 0.25); const cs = D.cta.step || D.step; reveal(cta, ctaT, t, false, cs);
    cta.querySelector('.dev').style.opacity = ease((t - ctaT - cta.querySelectorAll('.w').length * cs) / 0.3);
    cta.querySelector('.fol').style.opacity = ease((t - ctaT - cta.querySelectorAll('.w').length * cs - 0.3) / 0.3);
    cta.querySelector('.srcl').style.opacity = ease((t - ctaT - cta.querySelectorAll('.w').length * cs - 0.5) / 0.3); }}
  const sp = document.getElementById('sp');
  if (sp) {{ let o = 0, x = 40;
    for (const [t0, d] of (D.sp || [])) {{ if (t >= t0 && t < t0 + d) {{ const a = ease((t - t0) / 0.3), b = ease((t0 + d - t) / 0.3); o = Math.min(a, b); x = 40 * (1 - a); }} }}
    sp.style.opacity = o; sp.style.transform = `translateX(${{x}}px)`; }}
}};
seek(0);
</script></body></html>"""


def render(pid: str, out: Path | None = None) -> Path:
    from playwright.sync_api import sync_playwright
    posts = json.loads(POSTS.read_text(encoding="utf-8"))
    post = next(p for p in (posts["posts"] if isinstance(posts, dict) else posts) if p["id"] == pid)
    if not post.get("anim"):
        raise SystemExit(f"post {pid} : pas de champ « anim »")
    out = out or OUT / pid / "tiktok.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    build = ROOT / "build" / f"anim-{pid}.html"
    build.parent.mkdir(exist_ok=True)
    build.write_text(build_html(post), encoding="utf-8")
    n = int(round(post["anim"]["duration"] * FPS))
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                           "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.goto(build.as_uri())
        page.evaluate("document.fonts.ready")
        for i in range(n):
            page.evaluate(f"seek({i / FPS})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=92))
        browser.close()
    ff.stdin.close()
    if ff.wait() != 0:
        raise SystemExit("ffmpeg a échoué")
    print(f"✓ {pid} → {out.relative_to(ROOT)} ({n / FPS:.1f} s)")
    return out


if __name__ == "__main__":
    for pid in sys.argv[1:]:
        render(pid)
