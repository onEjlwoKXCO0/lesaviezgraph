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
Types de visuel : "grid" (1 carré = 1 unité, se remplit), "count" (un grand compteur seul),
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


def words(text: str) -> list[str]:
    """Découpe en mots HTML ; *x* → orange ; garde « 2 586 », « ? », « : » collés au mot précédent."""
    out, em = [], False
    for tok in (text or "").split():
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
        if out and (re.fullmatch(r"[?!:;»%]+", raw) or (re.fullmatch(r"\d+[\d,.]*", raw) and re.search(r"\d</?\w*>?$|\d$", out[-1]))):
            out[-1] += " " + piece
        else:
            out.append(piece)
    return out


def caption_html(i: int, cap: dict) -> str:
    ws = "".join(f'<span class="w">{w}</span> ' for w in words(cap["text"]))
    sub = f'<p class="sub">{html.escape(cap["sub"])}</p>' if cap.get("sub") else ""
    return f'<div class="cap" id="cap{i}"><h1>{ws}</h1>{sub}</div>'


def build_html(post: dict) -> str:
    a = post["anim"]
    v = a.get("visual", {})
    f = (ROOT / "assets/fonts").as_uri()
    caps = "".join(caption_html(i, c) for i, c in enumerate(a["captions"]))
    cta = a.get("cta")
    cta_words = "".join(f'<span class="w">{w}</span> ' for w in words("Envoie ça à quelqu'un " + cta["target"])) if cta else ""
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
        visual = f'<div id="grid" style="width:{cols * cell}px;height:{rows * cell}px">{cells}</div>'
    zoom = v.get("type") == "zoom"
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
    data = json.dumps({"captions": a["captions"], "cta": cta, "visual": v, "duration": a["duration"],
                       "step": WORD_STEP}, ensure_ascii=False)
    js = (ROOT / "assets/js").as_uri()
    libs = (f'<script src="{js}/d3-array.min.js"></script><script src="{js}/d3-geo.min.js"></script>'
            f'<script src="{(ROOT / "assets/map/zoom-shapes.js").as_uri()}"></script>') if zoom else ""
    zcss = ZOOM_CSS if zoom else ""
    zlabel = ('<div id="zl"><p class="k" id="zk"></p><p class="v"><span class="n" id="zn"></span>'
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
#grid{{position:relative}} #grid i{{position:absolute;background:{C['accent']};border-radius:3px;opacity:0;transform:scale(.2)}}
.legend{{position:absolute;left:{SAFE['x0']}px;top:1074px;font-size:24px;color:{C['muted']};font-weight:600}}
.counter{{position:absolute;left:{SAFE['x0']}px;top:1128px;display:flex;align-items:baseline;gap:18px}}
.counter .n{{font-family:Archivo;font-weight:900;font-size:104px;line-height:1;color:{C['accent']};letter-spacing:-.03em;font-variant-numeric:tabular-nums}}
.counter .u{{font-family:Archivo;font-weight:900;font-size:46px}}
#cta{{position:absolute;left:{SAFE['x0']}px;width:{SAFE['x1'] - SAFE['x0']}px;top:{SAFE['y0'] + 110}px;opacity:0}}
#cta h1{{font-size:74px}}
#cta .dev{{margin-top:70px;padding-top:34px;border-top:4px solid {C['ink']};font-family:Archivo;font-weight:900;font-size:64px;line-height:1.05;letter-spacing:-.03em}}
#cta .fol{{margin-top:40px;display:flex;align-items:center;gap:26px}}
.av{{width:124px;height:124px;flex:none;border-radius:50%;background:{C['paper']};box-shadow:inset 0 0 0 3px {C['line']};display:flex;align-items:center;justify-content:center}}
.av div{{font-family:Grotesk;font-weight:700;font-size:25px;line-height:.92;letter-spacing:-.03em}}
.av .d{{display:flex;gap:4px;margin-top:6px}} .av .d i{{width:7px;height:7px;border-radius:50%;display:block}}
.fol .t{{font-family:Archivo;font-weight:900;font-size:40px;line-height:1.1;letter-spacing:-.02em}}
.fol .t span{{display:block;font-family:Grotesk;font-weight:700;font-size:24px;color:{C['muted']};margin-top:6px;letter-spacing:0}}
#cta .srcl{{margin-top:30px;font-size:23px;line-height:1.35;color:{C['muted']};font-weight:600}}
#cta .srcl b{{color:{C['ink']};font-weight:600}}
{zcss}</style>{libs}</head><body class="{'z' if zoom else ''}">
<svg class="grain" width="100%" height="100%"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>
<div class="top"><div class="sig">le saviez graph <b><i></i><i></i><i></i><i></i><i></i></b></div><div class="ok">✓ FAIT VÉRIFIÉ</div></div>
{caps}
<div id="vis">{visual}</div><p class="legend" id="legend">{legend}</p>{zlabel}
<div class="counter" id="counter"><span class="n" id="cn">0</span><span class="u">{html.escape(v.get('counter_suffix', ''))}</span></div>
<div id="cta"><h1>{cta_words}</h1><p class="dev">{devise}</p><div class="fol"><div class="av"><div>le<br>saviez<br>graph<div class="d">{dots}</div></div></div><div class="t">Suis @{BRAND.get('handle', 'lesaviezgraph').lstrip('@')}<span>Un fait vérifié par jour</span></div></div>
<p class="srcl">{'<b>✓ Sources :</b> ' + html.escape(srcs) if srcs else ''}</p></div>
<script>
const D = {data};
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const fmt = n => String(Math.round(n)).replace(/\\B(?=(\\d{{3}})+(?!\\d))/g, '\\u202f');
const caps = [...document.querySelectorAll('.cap')], cells = [...document.querySelectorAll('#grid i')];
const ctaT = D.cta ? D.cta.t : 1e9;
function reveal(el, t0, t, instant) {{
  el.querySelectorAll('.w').forEach((w, k) => {{
    const o = instant ? 1 : ease((t - t0 - k * D.step) / 0.18);
    w.style.opacity = o; w.style.transform = `translateY(${{(1 - o) * 14}}px)`;
  }});
  const sub = el.querySelector('.sub');
  if (sub) sub.style.opacity = instant ? 1 : ease((t - t0 - el.querySelectorAll('.w').length * D.step) / 0.25);
}}
{ZOOM_JS if zoom else ''}
window.seek = function (t) {{
  // légendes : chacune visible de son t jusqu'au t de la suivante (fondu de 0,2 s)
  caps.forEach((el, i) => {{
    const t0 = D.captions[i].t, t1 = i + 1 < caps.length ? D.captions[i + 1].t : ctaT;
    const vis = t >= t0 && t < t1 + 0.2;
    el.style.opacity = vis ? (t < t1 ? 1 : 1 - (t - t1) / 0.2) : 0;
    if (vis) reveal(el, t0, t, i === 0);
  }});
  // visuel
  const v = D.visual || {{}}, out = clamp((t - ctaT) / 0.3);
  const vis = document.getElementById('vis'), ctr = document.getElementById('counter');
  vis.style.opacity = 1 - out; ctr.style.opacity = 1 - out;
  if (v.type !== 'zoom') vis.style.transform = `scale(${{1 + 0.02 * clamp(t / D.duration)}})`;
  document.getElementById('legend').style.opacity = 1 - out;
  if (v.type === 'zoom') {{ zoomSeek(t); const zl = document.getElementById('zl'); zl.style.opacity = 1 - out; }}
  if (v.type === 'grid') {{
    const [f0, f1] = v.fill, p = clamp((t - f0) / (f1 - f0));
    const shown = Math.max(1, p * v.n);
    cells.forEach((c, k) => {{
      const o = clamp(shown - k, 0, 1);
      c.style.opacity = o; c.style.transform = `scale(${{0.2 + 0.8 * o}})`;
    }});
    document.getElementById('cn').textContent = fmt(Math.min(v.n, Math.ceil(shown)));
  }} else if (v.type === 'count') {{
    const [f0, f1] = v.fill, p = ease((t - f0) / (f1 - f0));
    document.getElementById('cn').textContent = fmt(v.n * p);
  }}
  // appel à l'envoi
  const cta = document.getElementById('cta');
  if (D.cta) {{ cta.style.opacity = clamp((t - ctaT) / 0.25); reveal(cta, ctaT, t, false);
    cta.querySelector('.dev').style.opacity = ease((t - ctaT - cta.querySelectorAll('.w').length * D.step) / 0.3);
    cta.querySelector('.fol').style.opacity = ease((t - ctaT - cta.querySelectorAll('.w').length * D.step - 0.3) / 0.3);
    cta.querySelector('.srcl').style.opacity = ease((t - ctaT - cta.querySelectorAll('.w').length * D.step - 0.5) / 0.3); }}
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
