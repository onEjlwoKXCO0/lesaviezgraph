#!/usr/bin/env python3
"""Rend les carrousels (JPEG 1080x1350) à partir de content/posts.json, à l'identité Le Saviez-Graph.

Usage :
    python scripts/render.py            # rend tous les posts
    python scripts/render.py 001 003    # rend seulement ces ids

Dépendances (gratuites) : pip install playwright && playwright install chromium
Mini-markup dans les textes : *mot* -> mot en orange (la donnée clé). \n -> retour à la ligne.

Gabarits disponibles (champ "type" de chaque slide) :
  hook      accroche (slide 1)            headline, sub
  bignum    fait chiffré                  kicker, number, label, note
  versus    X contre Y                    title, a{label,value,unit}, b{...}, winner "a"|"b", ratio, note
  compare   barres hachurées              title, bars[{label,value,display,accent}], ratio, note
  map       carte en points               title, stat, highlight[noms anglais|ids ISO], view "world"|"fit"|[lon0,lat0,lon1,lat1], markers[{lon,lat,label,side}], legend, note
  scale     échelle en cercles            title, mode "area"|"length", items[{label,value,display,accent}], hand, note
  dots      grille de points              title, legend, groups[{label,value,count,extra,accent}], note
  waffle    grilles de 100                title, waffles[{value,label,display,accent}], note
  timeline  frise à l'échelle             title, events[{year,label,prefix}], note
  text      explication                   title, body[], glyph
  mytho_q   « Mytho ou pas ? » question   statement, hint
  mytho_a   « Mytho ou pas ? » réponse    verdict "mytho"|"vrai", statement, title, body[]
  cta       « Envoie ça à quelqu'un… »    target   (avant-dernière slide)
  sources   sources détaillées            verified (date), (lit post.sources)   (dernière slide)

Ordre recommandé : accroche › développement › révélation › cta (partage + devise) › sources.
"""
from __future__ import annotations

import html
import json
import os
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from halftone import make_halftone  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
BRAND = json.loads((ROOT / "design/brand.json").read_text(encoding="utf-8"))
POSTS = Path(os.environ.get("POSTS_FILE") or ROOT / "content/posts.json")
BUILD = ROOT / "build"
OUT = ROOT / "output"
REEL = os.environ.get("RENDER_MODE") == "reel"   # variante vidéo : sans « glisse → » ni « slide suivante »
W, H = BRAND["canvas"]["width"], BRAND["canvas"]["height"]
C = BRAND["colors"]
DARK_TYPES = {"mytho_q"}
# Pictogrammes (Tabler Icons, MIT)
TREE = "M15 19v1a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-1zm-10 -1c-.89 0 -1.337 -1.077 -.707 -1.707l2.855 -2.857l-1.464 -.487a1 1 0 0 1 -.472 -1.565l.08 -.091l3.019 -3.02l-.758 -.379a1 1 0 0 1 -.343 -1.507l.083 -.094l4 -4a1 1 0 0 1 1.414 0l4 4a1 1 0 0 1 -.26 1.601l-.759 .379l3.02 3.02a1 1 0 0 1 -.279 1.61l-.113 .046l-1.465 .487l2.856 2.857c.603 .602 .22 1.614 -.593 1.701l-.114 .006z"
STAR = "M8.243 7.34l-6.38 .925l-.113 .023a1 1 0 0 0 -.44 1.684l4.622 4.499l-1.09 6.355l-.013 .11a1 1 0 0 0 1.464 .944l5.706 -3l5.693 3l.1 .046a1 1 0 0 0 1.352 -1.1l-1.091 -6.355l4.624 -4.5l.078 -.085a1 1 0 0 0 -.633 -1.62l-6.38 -.926l-2.852 -5.78a1 1 0 0 0 -1.794 0l-2.853 5.78z"
ICONS = {"tree": TREE, "star": STAR}


# ---------------------------------------------------------------- helpers
def md(text: str) -> str:
    """Échappe le HTML, typo française, *x* -> <em>x</em> (orange), \n -> <br>."""
    t = html.escape(text or "")
    t = re.sub(r"(\d) (?=\d)", "\\1<span class=\"ths\">\u00a0</span>", t)   # 2 500 -> espace insécable (la fine U+202F est quasi invisible en Archivo)
    t = re.sub(r" ([%?!:;»])", "\u202f\\1", t)           # espace fine avant ponctuation haute
    t = re.sub(r"\*(.+?)\*", r"<em>\1</em>", t)
    return t.replace("\n", "<br>")


def fmt_int(n: float) -> str:
    return f"{int(round(n)):,}".replace(",", "\u202f")


def fmt_year(y: int) -> str:
    return f"{abs(y)} av. J.-C." if y < 0 else str(y)


def years_between(a: int, b: int) -> int:
    """Écart en années (il n'y a pas d'an 0)."""
    return b - a - 1 if a < 0 < b else b - a


# ---------------------------------------------------------------- CSS
def base_css(pillar_color: str) -> str:
    f = (ROOT / "assets/fonts").as_uri()
    return f"""
@font-face{{font-family:Archivo;src:url({f}/archivo-latin-800-normal.woff2);font-weight:800}}
@font-face{{font-family:Archivo;src:url({f}/archivo-latin-900-normal.woff2);font-weight:900}}
@font-face{{font-family:Grotesk;src:url({f}/space-grotesk-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:Grotesk;src:url({f}/space-grotesk-latin-700-normal.woff2);font-weight:700}}
@font-face{{font-family:Inter;src:url({f}/inter-latin-400-normal.woff2);font-weight:400}}
@font-face{{font-family:Inter;src:url({f}/inter-latin-600-normal.woff2);font-weight:600}}
@font-face{{font-family:Hand;src:url({f}/caveat-latin-700-normal.woff2);font-weight:700}}
:root{{--bg:{C['paper']};--bg2:{C['paper_dark']};--ink:{C['ink']};--fg:{C['ink']};--muted:{C['muted']};--line:{C['line']};--acc:{C['accent']};--pil:{pillar_color}}}
body.dark{{--bg:{C['ink']};--bg2:#24221F;--fg:{C['paper']};--muted:#A8A29A;--line:#3A3733}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:{W}px;height:{H}px}}
body{{background:var(--bg);color:var(--fg);font-family:Inter,sans-serif;position:relative;overflow:hidden;-webkit-font-smoothing:antialiased}}
em{{font-style:normal;color:var(--acc)}}
.ths{{letter-spacing:0;word-spacing:-.08em}}
.frame{{position:absolute;inset:0;padding:60px 72px 56px;display:flex;flex-direction:column}}
.grain{{position:absolute;inset:0;pointer-events:none;z-index:40;opacity:.09;mix-blend-mode:multiply}}
body.dark .grain{{opacity:.10;mix-blend-mode:screen}}
.hero{{position:absolute;left:0;right:0;display:block;z-index:1}}
.hand{{position:absolute;z-index:30;font-family:Hand;font-weight:700;color:var(--acc);line-height:1.02;letter-spacing:.005em}}
.hand.halo{{text-shadow:0 0 6px {C['ink']},0 0 14px {C['ink']},0 0 24px {C['ink']}}}
#handsvg{{position:absolute;inset:0;z-index:29;pointer-events:none}}
#handsvg path{{fill:none}}
.top{{display:flex;justify-content:space-between;align-items:center}}
.sig{{display:flex;align-items:center;gap:14px;font-family:Grotesk;font-weight:700;font-size:28px;letter-spacing:-.02em}}
.sig .d{{display:flex;gap:7px}}
.meta{{font-family:Grotesk;font-weight:500;font-size:22px;color:var(--muted);letter-spacing:.02em}}
.tag{{margin-top:40px;display:flex;align-items:center;gap:14px;font-family:Grotesk;font-weight:700;font-size:21px;letter-spacing:.16em}}
.tag i{{width:14px;height:14px;border-radius:50%;background:var(--pil);display:inline-block;flex:none}}
.tag span{{flex:1;height:2px;background:var(--fg);opacity:.85}}
.main{{flex:1;display:flex;flex-direction:column;min-height:0;position:relative;z-index:2}}
.bottom{{display:flex;align-items:center;gap:22px;margin-top:26px}}
.prog{{flex:1;display:flex;gap:8px}}
.prog span{{flex:1;height:6px;border-radius:3px;background:var(--line)}}
.prog span.on{{background:var(--fg)}}
.bottom .h{{font-family:Grotesk;font-weight:500;font-size:22px}}
.title{{font-family:Archivo;font-weight:900;font-size:68px;line-height:1.02;letter-spacing:-.03em;margin-top:44px}}
.note{{font-size:30px;line-height:1.35;color:var(--muted);margin-top:auto;padding-top:24px;max-width:920px}}
.k{{font-family:Grotesk;font-weight:700;font-size:24px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}}
.pill{{display:inline-flex;align-items:center;gap:12px;border-radius:6px;font-family:Grotesk;font-weight:700;letter-spacing:.06em}}
"""


GRAIN_SVG = """<svg class="grain" width="100%" height="100%" aria-hidden="true"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>"""

FIT_JS = """
function drawHand(){
  const svg=document.getElementById('handsvg'); if(!svg||!window.rough) return;
  const rc=rough.svg(svg); const D=JSON.parse(svg.dataset.d||'[]'); const col=svg.dataset.c;
  D.forEach((h,i)=>{const o={stroke:col,strokeWidth:h.sw||5,roughness:h.r||1.6,bowing:1.4,seed:i+3};
    if(h.arrow){const [x1,y1,x2,y2]=h.arrow; const b=(h.bend===undefined?40:h.bend);
      const mx=(x1+x2)/2+b, my=(y1+y2)/2-b;
      svg.appendChild(rc.path(`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,o));
      const a=Math.atan2(y2-my,x2-mx), L=30;
      svg.appendChild(rc.line(x2,y2,x2-L*Math.cos(a-0.45),y2-L*Math.sin(a-0.45),o));
      svg.appendChild(rc.line(x2,y2,x2-L*Math.cos(a+0.45),y2-L*Math.sin(a+0.45),o));}
    if(h.circle){const [cx,cy,w,hh]=h.circle; svg.appendChild(rc.ellipse(cx,cy,w,hh,Object.assign({},o,{roughness:1.3})));}
    if(h.underline){const [x1,y1,x2,y2]=h.underline; svg.appendChild(rc.line(x1,y1,x2,y2,o));}
  });
}
function drawMap(){
  const el=document.getElementById('map'); if(!el||!window.WORLD) return;
  const cfg=JSON.parse(el.dataset.cfg); const W=el.clientWidth, H=el.clientHeight;
  const all=topojson.feature(WORLD,WORLD.objects.countries).features.filter(f=>f.id!=='010');
  const hl=new Set(cfg.highlight.map(String));
  const isH=f=>hl.has(String(f.id))||hl.has(f.properties.name);
  const proj=d3.geoEqualEarth();
  const box=(a,b,c,d)=>{const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push([a+(c-a)*t,b],[a+(c-a)*t,d],[a,b+(d-b)*t],[c,b+(d-b)*t]);}return {type:'MultiPoint',coordinates:pts};};
  const main=f=>{if(f.geometry.type!=='MultiPolygon') return f;
    let best=null,ba=-1; f.geometry.coordinates.forEach(c=>{const g={type:'Polygon',coordinates:c};const a=d3.geoArea(g);if(a>ba){ba=a;best=g;}});
    return {type:'Feature',geometry:best};};
  let target;
  if(cfg.view==='world') target=box(-128,-47,172,72);
  else if(Array.isArray(cfg.view)) target=box(...cfg.view);
  else target={type:'FeatureCollection',features:all.filter(isH).map(main)};
  proj.fitExtent([[cfg.pad,cfg.pad],[W-cfg.pad,H-cfg.pad]],target);
  const path=d3.geoPath(proj); const B=all.map(f=>path.bounds(f));
  const cs=getComputedStyle(document.body); const acc=cs.getPropertyValue('--acc'), oth=cs.getPropertyValue('--line'), fg=cs.getPropertyValue('--fg');
  const step=cfg.cell, r=step*0.36; let out=''; const hit=new Set();
  for(let y=step/2;y<H;y+=step){for(let x=step/2;x<W;x+=step){
    const p=proj.invert([x,y]); if(!p||isNaN(p[0])) continue;
    for(let i=0;i<all.length;i++){const b=B[i]; if(x<b[0][0]||x>b[1][0]||y<b[0][1]||y>b[1][1]) continue;
      if(d3.geoContains(all[i],p)){const h=isH(all[i]); if(h) hit.add(i); out+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${h?acc:oth}"/>`; break;}}
  }}
  all.forEach((f,i)=>{if(isH(f)&&!hit.has(i)){const c=proj(d3.geoCentroid(f)); if(c) out+=`<circle cx="${c[0]}" cy="${c[1]}" r="${r*1.5}" fill="${acc}"/>`;}});
  (cfg.markers||[]).forEach(m=>{const c=proj([m.lon,m.lat]); if(!c) return;
    out+=`<circle cx="${c[0]}" cy="${c[1]}" r="${r*2.6}" fill="none" stroke="${fg}" stroke-width="4"/>`;
    if(m.label) out+=`<text class="mk" x="${m.side==='left'?c[0]-r*4:c[0]+r*4}" text-anchor="${m.side==='left'?'end':'start'}" y="${c[1]+9}" fill="${fg}" stroke="${cs.getPropertyValue('--bg')}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${m.label}</text>`;});
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${out}</svg>`;
}
async function go(){
  await document.fonts.ready;
  drawHand();
  drawMap();
  document.querySelectorAll('[data-fit]').forEach(el=>{
    const max=parseFloat(el.dataset.fit)||1e9;
    let s=parseFloat(getComputedStyle(el).fontSize);
    while((el.offsetHeight>max||el.scrollWidth>el.clientWidth+4)&&s>28){s-=2;el.style.fontSize=s+'px';}
  });
  document.body.dataset.ready='1';
}
go();
"""


def sig_dots(on: str) -> str:
    return "".join(f'<i style="width:11px;height:11px;border-radius:50%;display:block;background:{C["accent"] if i == 4 else on}"></i>' for i in range(5))


# ---------------------------------------------------------------- slide bodies
def s_hook(s, ctx):
    return f"""
<style>
.hk{{flex:1;display:flex;flex-direction:column;padding-top:44px}}
.hk.img{{padding-top:{s.get('_imgpad',0)}px}}
.hk h1{{font-family:Archivo;font-weight:900;font-size:124px;line-height:1;letter-spacing:-.035em}}
.hk p{{font-size:38px;line-height:1.3;color:var(--muted);margin-top:38px;max-width:760px}}
.hkb{{margin-top:auto;display:flex;justify-content:space-between;align-items:center}}
.hkb .v{{font-family:Grotesk;font-weight:700;font-size:21px;letter-spacing:.12em;color:var(--muted)}}
.glisse{{font-family:Hand;font-weight:700;font-size:64px;color:var(--acc);transform:rotate(-4deg)}}
</style>
<div class="hk{' img' if s.get('image') else ''}"><h1 data-fit="{s.get('_fit',640)}">{md(s['headline'])}</h1><p>{md(s.get('sub',''))}</p>
<div class="hkb"><div class="v">✓ FAIT VÉRIFIÉ · SOURCES {'EN LÉGENDE' if REEL else 'À LA FIN'}</div>
<div class="glisse">{'' if REEL else 'glisse →'}</div></div></div>
"""


def s_text(s, ctx):
    paras = "".join(f"<p>{md(p)}</p>" for p in s.get("body", []))
    big = f'<div class="glyph">{md(s["glyph"])}</div>' if s.get("glyph") else ""
    return f"""
<style>
.tx h2{{font-family:Archivo;font-weight:900;font-size:90px;line-height:1.02;letter-spacing:-.03em;margin-top:56px}}
.tx p{{font-size:44px;line-height:1.35;margin-top:36px;max-width:920px}}
.tx .rule{{width:120px;height:10px;border-radius:5px;background:var(--acc);margin-top:46px}}
.glyph{{font-family:Archivo;font-weight:900;font-size:300px;line-height:.8;color:var(--acc);position:absolute;right:0;bottom:30px;letter-spacing:-.05em}}
</style>
<div class="tx" style="display:flex;flex-direction:column;height:100%"><h2 data-fit="420">{md(s['title'])}</h2><div class="rule"></div>{paras}</div>{big}
"""


def s_bignum(s, ctx):
    return f"""
<style>
.bn{{flex:1;display:flex;flex-direction:column;justify-content:center}}
.bn .n{{font-family:Archivo;font-weight:900;font-size:400px;line-height:.86;letter-spacing:-.06em;color:var(--acc);margin:24px 0 18px -10px;white-space:nowrap;overflow:hidden;width:100%}}
.bn .l{{font-family:Archivo;font-weight:800;font-size:62px;line-height:1.06;letter-spacing:-.02em;max-width:900px}}
</style>
<div class="bn"><div class="k">{md(s.get('kicker',''))}</div><div class="n" data-fit="380">{md(s['number'])}</div><div class="l">{md(s['label'])}</div>
<div class="note" style="margin-top:56px">{md(s.get('note',''))}</div></div>
"""


def s_versus(s, ctx):
    win = s.get("winner")
    def card(side, d):
        w = side == win
        return f"""<div class="vc{' w' if w else ''}"><div class="vl">{md(d['label'])}</div>
<div class="vv" data-fit="170">{md(d['value'])}</div><div class="vu">{md(d.get('unit',''))}</div></div>"""
    ratio = f'<div class="vr">{md(s["ratio"])}</div>' if s.get("ratio") else ""
    return f"""
<style>
.vs{{display:flex;align-items:stretch;gap:0;margin-top:60px;position:relative}}
.vc{{flex:1;min-width:0;overflow:hidden;border:4px solid var(--fg);border-radius:8px;padding:36px 34px 40px;display:flex;flex-direction:column;gap:12px;min-height:430px}}
.vc.w{{background:var(--fg);color:var(--bg)}}
.vc .vl{{font-family:Grotesk;font-weight:700;font-size:32px;letter-spacing:-.01em}}
.vc .vv{{font-family:Archivo;font-weight:900;font-size:150px;line-height:.95;letter-spacing:-.05em;margin-top:auto;white-space:nowrap}}
.vc.w .vv{{color:var(--acc)}}
.vc .vu{{font-family:Grotesk;font-weight:500;font-size:30px;opacity:.8}}
.vsx{{width:110px;flex:none;display:flex;align-items:center;justify-content:center}}
.vsx span{{width:96px;height:96px;border-radius:50%;background:var(--acc);color:{C['ink']};font-family:Archivo;font-weight:900;font-size:34px;display:flex;align-items:center;justify-content:center}}
.vr{{font-family:Archivo;font-weight:900;font-size:76px;line-height:1.02;letter-spacing:-.03em;margin-top:52px}}
</style>
<div class="title" data-fit="220">{md(s['title'])}</div>
<div class="vs">{card('a', s['a'])}<div class="vsx"><span>VS</span></div>{card('b', s['b'])}</div>
{ratio}<div class="note">{md(s.get('note',''))}</div>
"""


def s_compare(s, ctx):
    bars = s["bars"]
    mx = max(b["value"] for b in bars)
    rows = ""
    for b in bars:
        pct = max(b["value"] / mx * 100, 0.6)
        acc = b.get("accent", False)
        rows += f"""<div class="row"><div class="rh"><span class="rl">{md(b['label'])}</span>
        <span class="rv" style="color:{'var(--acc)' if acc else 'var(--fg)'}">{md(b.get('display', fmt_int(b['value'])))}</span></div>
        <div class="bar{' acc' if acc else ''}" style="width:{pct:.2f}%"></div></div>"""
    ratio = f'<div class="ratio">{md(s["ratio"])}</div>' if s.get("ratio") else ""
    return f"""
<style>
.cmp{{margin-top:70px;display:flex;flex-direction:column;gap:56px;border-left:4px solid var(--fg);padding-left:26px}}
.rh{{display:flex;justify-content:space-between;align-items:baseline;gap:20px}}
.row .rl{{font-family:Grotesk;font-weight:700;font-size:32px}}
.row .rv{{font-family:Archivo;font-weight:900;font-size:50px;letter-spacing:-.03em;white-space:nowrap}}
.bar{{height:72px;margin-top:12px;background:repeating-linear-gradient(-45deg,var(--fg) 0 4px,transparent 4px 13px);box-shadow:inset 0 0 0 3px var(--fg)}}
.bar.acc{{background:var(--acc);box-shadow:none}}
.ratio{{font-family:Archivo;font-weight:900;color:var(--acc);font-size:200px;line-height:.8;letter-spacing:-.05em;position:absolute;right:0;top:20px}}
</style>
{ratio}<div class="title" style="max-width:600px">{md(s['title'])}</div><div class="cmp">{rows}</div><div class="note">{md(s.get('note',''))}</div>
"""


def s_map(s, ctx):
    cfg = {"highlight": s.get("highlight", []), "view": s.get("view", "fit"), "cell": s.get("cell", 12),
           "markers": s.get("markers", []), "pad": s.get("pad", 30)}
    stat = f'<div class="mstat">{md(s["stat"])}</div>' if s.get("stat") else ""
    leg = s.get("legend", "")
    legend = (f'<div class="mleg"><i style="background:var(--acc)"></i>{md(leg)}'
              f'<i style="background:var(--line);margin-left:26px"></i>{md(s.get("legend_other", "les autres"))}</div>') if leg else ""
    return f"""
<style>
.mstat{{font-family:Archivo;font-weight:900;font-size:64px;line-height:1.02;letter-spacing:-.03em;margin-top:18px}}
#map{{position:relative;flex:1;min-height:0;margin-top:30px}}
#map.bleed{{margin-left:-72px;margin-right:-72px}}
#map svg{{position:absolute;inset:0;width:100%;height:100%;overflow:visible}}
.mleg{{display:flex;align-items:center;gap:12px;font-family:Grotesk;font-weight:700;font-size:26px;margin-top:18px}}
.mleg i{{width:20px;height:20px;border-radius:50%;display:inline-block}}
.mk{{font-family:Grotesk;font-weight:700;font-size:26px}}
</style>
<div class="title" data-fit="220">{md(s['title'])}</div>{stat}
<div id="map" class="{'bleed' if s.get('bleed', s.get('view') == 'world' or isinstance(s.get('view'), list)) else ''}" data-cfg='{html.escape(json.dumps(cfg))}'></div>{legend}<div class="note" style="padding-top:12px">{md(s.get('note',''))}</div>
"""


def s_scale(s, ctx):
    its = sorted(s["items"], key=lambda i: i["value"])
    mode = s.get("mode", "area")
    vmax = its[-1]["value"]
    dmax = s.get("max", 720)
    box_h = s.get("box", 700)
    out, x = "", 0
    for k, it in enumerate(its):
        r = (it["value"] / vmax) ** (0.5 if mode == "area" else 1)
        d = max(dmax * r, 10)
        last = k == len(its) - 1
        acc = it.get("accent", False)
        col = "var(--acc)" if acc else "var(--fg)"
        left = x if not last else max(x, 936 - d * 0.82)
        top = box_h - d
        out += f'<div class="sc" style="left:{left:.1f}px;top:{top:.1f}px;width:{d:.1f}px;height:{d:.1f}px;background:{col}"></div>'
        vx, vy = left + d / 2, max(top, 0) + (min(d, box_h) / 2 if last else 0)
        if last:
            lx = max(left, 0) + 40
            ly = max(top, 0) + 60
            out += f'<div class="sl in" style="left:{lx:.0f}px;top:{ly:.0f}px;max-width:{min(936 - lx, d) - 60:.0f}px"><b>{md(it.get("display", fmt_int(it["value"])))}</b><span>{md(it["label"])}</span></div>'
        else:
            out += f'<div class="sl" style="left:{left:.0f}px;bottom:{d + 18:.0f}px;max-width:260px"><b style="color:{col}">{md(it.get("display", fmt_int(it["value"])))}</b><span>{md(it["label"])}</span></div>'
        x = left + d + 70
    return f"""
<style>
.scb{{position:relative;height:{box_h}px;margin-top:auto;overflow:hidden;border-bottom:4px solid var(--fg)}}
.sc{{position:absolute;border-radius:50%}}
.sl{{position:absolute;display:flex;flex-direction:column;gap:4px}}
.sl b{{font-family:Archivo;font-weight:900;font-size:56px;letter-spacing:-.03em;line-height:1;white-space:nowrap}}
.sl span{{font-family:Grotesk;font-weight:700;font-size:28px;line-height:1.15}}
.sl.in b,.sl.in span{{color:var(--bg)}}
</style>
<div class="title" data-fit="260">{md(s['title'])}</div>
<div class="scb">{out}</div><div class="note" style="padding-top:20px;margin-top:0">{md(s.get('note',''))}</div>
"""


def waffle(value: float, accent: bool) -> str:
    cells = []
    for i in range(100):
        r, c = divmod(i, 10)
        on = i < value
        fill = "var(--acc)" if (on and accent) else ("var(--fg)" if on else "none")
        stroke = "none" if on else "var(--line)"
        cells.append(f'<circle cx="{c*40+17}" cy="{(9-r)*40+17}" r="16" fill="{fill}" stroke="{stroke}" stroke-width="2.5"/>')
    return f'<svg width="394" height="394" viewBox="-1 -1 396 396">{"".join(cells)}</svg>'


def s_waffle(s, ctx):
    cols = ""
    for w in s["waffles"]:
        acc = w.get("accent", False)
        cols += f"""<div class="wc"><div class="wn" style="color:{'var(--acc)' if acc else 'var(--fg)'}">{md(w.get('display', f"{w['value']} %"))}</div>
        {waffle(w['value'], acc)}<div class="wl">{md(w['label'])}</div></div>"""
    return f"""
<style>
.wf{{display:flex;gap:76px;margin-top:60px}}
.wc{{width:394px}}
.wn{{font-family:Archivo;font-weight:900;font-size:130px;letter-spacing:-.05em;line-height:1;margin-bottom:22px}}
.wl{{font-family:Grotesk;font-weight:700;font-size:32px;line-height:1.2;margin-top:22px}}
</style>
<div class="title">{md(s['title'])}</div><div class="wf">{cols}</div><div class="note">{md(s.get('note',''))}</div>
"""


def _legicon(s):
    ic = next((g["icon"] for g in s["groups"] if g.get("icon") in ICONS), None)
    if not ic:
        return "<i></i>"
    return f'<svg viewBox="0 0 24 24" width="28" height="28"><path fill="var(--fg)" d="{ICONS[ic]}"/></svg>'


def s_dots(s, ctx):
    groups = ""
    for g in s["groups"]:
        acc = g.get("accent", False)
        col = "var(--acc)" if acc else "var(--fg)"
        if g.get("icon") in ICONS:
            sz = s.get("icon_size", 26)
            ic = ICONS[g["icon"]]
            dots = f'<svg viewBox="0 0 24 24" width="{sz}" height="{sz}"><path fill="{col}" d="{ic}"/></svg>' * g["count"]
            dots += f'<svg viewBox="0 0 24 24" width="{sz}" height="{sz}"><path fill="none" stroke="var(--muted)" stroke-width="1.4" stroke-linejoin="round" d="{ic}"/></svg>' * g.get("extra", 0)
        else:
            dots = "".join(f'<i style="background:{col}"></i>' for _ in range(g["count"]))
            dots += "".join('<i class="ghost"></i>' for _ in range(g.get("extra", 0)))
        groups += f"""<div class="dg"><div class="dh"><span class="dlab">{md(g['label'])}</span><span class="dval" style="color:{col}">{md(g['value'])}</span></div>
        <div class="dd">{dots}</div></div>"""
    return f"""
<style>
.dg{{margin-top:42px}}
.dh{{display:flex;justify-content:space-between;align-items:baseline;border-bottom:3px solid var(--fg);padding-bottom:10px;margin-bottom:18px}}
.dlab{{font-family:Grotesk;font-weight:700;font-size:34px}}
.dval{{font-family:Grotesk;font-weight:700;font-size:28px}}
.dd{{display:flex;flex-wrap:wrap;gap:8px}}
.dd i{{width:26px;height:26px;border-radius:50%;display:block}}
.dd i.ghost{{border:2.5px solid var(--muted);background:transparent}}
.dd svg{{flex:none;display:block}}
.legend{{font-family:Grotesk;font-weight:500;font-size:24px;margin-top:22px;display:flex;align-items:center;gap:12px}}
.legend i{{width:22px;height:22px;border-radius:50%;background:var(--fg);display:inline-block}}
</style>
<div class="title">{md(s['title'])}</div>
<div class="legend">{_legicon(s)}{md(s['legend'])}</div>
{groups}<div class="note">{md(s.get('note',''))}</div>
"""


def s_timeline(s, ctx):
    ev = sorted(s["events"], key=lambda e: e["year"])
    y0, y1 = ev[0]["year"], ev[-1]["year"]
    span = years_between(y0, y1)
    top, height = 40, 760
    pos = [top + years_between(y0, e["year"]) / span * height for e in ev]
    segs, labels, gaps = "", "", ""
    for i in range(len(ev) - 1):
        a, b = pos[i], pos[i + 1]
        acc = i == len(ev) - 2
        segs += f'<div class="seg" style="top:{a}px;height:{b-a}px;background:{"var(--acc)" if acc else "var(--fg)"}"></div>'
        g_r = int(round(years_between(ev[i]["year"], ev[i + 1]["year"]), -1))
        gaps += f'<div class="gap" style="top:{(a+b)/2}px;color:{"var(--acc)" if acc else "var(--fg)"}">≈ {fmt_int(g_r)} ans</div>'
    for e, p in zip(ev, pos):
        labels += f"""<div class="ev" style="top:{p}px"><div class="yr">{html.escape(e.get('prefix',''))}{fmt_year(e['year'])}</div><div class="dot"></div>
        <div class="lb">{md(e['label'])}</div></div>"""
    return f"""
<style>
.tl{{position:relative;flex:1;margin-top:30px}}
.seg{{position:absolute;left:340px;width:14px;transform:translateX(-7px)}}
.ev{{position:absolute;left:0;right:0;transform:translateY(-50%);display:flex;align-items:center}}
.yr{{width:300px;text-align:right;font-family:Grotesk;font-weight:700;font-size:28px;white-space:nowrap}}
.dot{{width:44px;height:44px;border-radius:50%;background:var(--bg);border:8px solid var(--fg);margin:0 18px;flex:none;position:relative;z-index:2}}
.lb{{font-family:Grotesk;font-weight:700;font-size:34px;line-height:1.12;max-width:520px}}
.gap{{position:absolute;left:392px;transform:translateY(-50%);font-family:Archivo;font-weight:900;font-size:70px;line-height:1;letter-spacing:-.03em}}
</style>
<div class="title">{md(s['title'])}</div>
<div class="tl">{segs}{gaps}{labels}</div>
<div class="note" style="padding-top:0">{md(s.get('note',''))}</div>
"""


def s_mytho_q(s, ctx):
    return f"""
<style>
.mq{{flex:1;display:flex;flex-direction:column;padding-top:46px}}
.mq .badge{{align-self:flex-start;background:var(--acc);color:{C['ink']};font-size:30px;padding:14px 26px;transform:rotate(-2deg)}}
.mq.img{{padding-top:{s.get('_imgpad',0)}px}}
.mq h1{{font-family:Archivo;font-weight:900;font-size:104px;line-height:1.02;letter-spacing:-.03em;margin-top:56px}}
.choices{{display:flex;gap:22px;margin-top:auto}}
.choices .pill{{font-size:34px;padding:22px 40px;border:4px solid var(--fg)}}
.choices .pill.m{{border-color:var(--acc);color:var(--acc)}}
.mq .hint{{font-size:32px;line-height:1.35;color:var(--muted);margin-top:30px}}
</style>
<div class="mq{' img' if s.get('image') else ''}"><div class="pill badge">MYTHO OU PAS ?</div>
<h1 data-fit="{s.get('_fit',600)}">{md(s['statement'])}</h1>
<div class="choices"><div class="pill">✓ VRAI</div><div class="pill m">✗ MYTHO</div></div>
<div class="hint">{md(s.get('hint', 'Réponds en commentaire avant de glisser. La réponse est slide suivante.'))}</div></div>
"""


def s_mytho_a(s, ctx):
    is_m = s.get("verdict", "mytho") == "mytho"
    word, mark, col = ("MYTHO", "✗", "var(--acc)") if is_m else ("VRAI", "✓", "var(--fg)")
    paras = "".join(f"<p>{md(p)}</p>" for p in s.get("body", []))
    return f"""
<style>
.ma{{flex:1;display:flex;flex-direction:column;padding-top:40px}}
.ma .st{{font-size:32px;line-height:1.3;color:var(--muted);max-width:700px;{'text-decoration:line-through;text-decoration-thickness:3px;' if is_m else ''}}}
.stamp{{align-self:flex-start;margin-top:34px;transform:rotate(-4deg);border:10px solid {col};color:{col};border-radius:28px;padding:10px 38px 16px;
  font-family:Archivo;font-weight:900;font-size:180px;line-height:1;letter-spacing:-.03em}}
.ma h2{{font-family:Archivo;font-weight:900;font-size:64px;line-height:1.05;letter-spacing:-.025em;margin-top:52px}}
.ma p{{font-size:38px;line-height:1.38;margin-top:26px;max-width:930px}}
</style>
<div class="ma"><div class="st">« {md(s['statement'])} »</div>
<div class="stamp">{mark} {word}</div>
<h2 data-fit="230">{md(s.get('title',''))}</h2>{paras}</div>
"""


def s_sources(s, ctx):
    items = ""
    for i, src in enumerate(ctx.get("sources", []), 1):
        url = re.sub(r"^https?://(www\.)?", "", src.get("url", "")).split("/")[0]
        items += f"""<li><span class="n">{i}</span><div><div class="sl">{html.escape(src['label'])}</div><div class="su">{html.escape(url)}</div></div></li>"""
    ver = s.get("verified") or ctx.get("verified", "")
    return f"""
<style>
.so{{flex:1;display:flex;flex-direction:column}}
.so ul{{list-style:none;margin-top:52px;display:flex;flex-direction:column;gap:34px}}
.so li{{display:flex;gap:26px;align-items:flex-start;border-top:3px solid var(--fg);padding-top:26px}}
.so .n{{width:64px;height:64px;flex:none;border-radius:50%;background:var(--acc);color:{C['ink']};font-family:Archivo;font-weight:900;font-size:32px;display:flex;align-items:center;justify-content:center}}
.so .sl{{font-family:Inter;font-weight:600;font-size:34px;line-height:1.3}}
.so .su{{font-family:Grotesk;font-weight:500;font-size:26px;color:var(--muted);margin-top:8px}}
.so .rule{{margin-top:auto;display:flex;gap:16px;align-items:center;font-family:Grotesk;font-weight:700;font-size:24px;letter-spacing:.06em}}
.so .nudge{{font-family:Hand;font-weight:700;font-size:46px;color:var(--acc);margin-top:34px;transform:rotate(-1.5deg)}}
.so .nudge b{{font-weight:700;text-decoration:underline;text-underline-offset:6px}}
.so .rule b{{border:4px solid var(--acc);color:var(--acc);border-radius:6px;padding:8px 16px;transform:rotate(-3deg);display:inline-block}}
</style>
<div class="so"><div class="title">Nos sources</div><ul>{items}</ul>
<div class="rule"><b>✓ VÉRIFIÉ{(' LE ' + html.escape(ver)) if ver else ''}</b><span style="color:var(--muted)">2 SOURCES FIABLES MINIMUM PAR FAIT</span></div>
<div class="nudge">Tu as tout vérifié jusqu'ici ? Tu es des nôtres → <b>+ suivre</b></div></div>
"""


def s_cta(s, ctx):
    types = [x["type"] for x in ctx["slides"]]
    has_src_slide = "sources" in types
    src_next = has_src_slide and types.index("sources") > types.index("cta")
    srcs = "" if has_src_slide else (
        '<div class="src"><div class="k">Sources</div><ul>' +
        "".join(f"<li><span>{i}</span>{html.escape(src['label'])}</li>" for i, src in enumerate(ctx.get("sources", []), 1)) +
        "</ul></div>")
    motto = BRAND.get("motto", BRAND["tagline"])
    mw = motto.rstrip(".").split(" ")
    motto_html = html.escape(" ".join(mw[:-1])) + f' <em>{html.escape(mw[-1])}</em>' + ("." if motto.endswith(".") else "")
    nxt = '<div class="nxt">sources → slide suivante</div>' if (src_next and not REEL) else ""
    return f"""
<style>
.cta{{display:flex;flex-direction:column;height:100%}}
.cta h2{{font-family:Archivo;font-weight:900;font-size:92px;line-height:1;letter-spacing:-.035em;margin-top:56px}}
.acts{{display:flex;gap:18px;margin-top:40px;flex-wrap:wrap}}
.act{{border:4px solid var(--fg);font-size:26px;padding:16px 26px}}
.act.p{{background:var(--fg);color:var(--bg)}}
.follow{{margin-top:auto;display:flex;align-items:center;gap:28px}}
.av{{width:132px;height:132px;flex:none;border-radius:50%;background:{C['paper']};box-shadow:inset 0 0 0 3px {C['line']};display:flex;align-items:center;justify-content:center}}
.av div{{font-family:Grotesk;font-weight:700;font-size:27px;line-height:.92;letter-spacing:-.03em;color:{C['ink']}}}
.av .d{{display:flex;gap:4px;margin-top:6px}}
.follow .t{{font-family:Archivo;font-weight:800;font-size:40px;line-height:1.1;letter-spacing:-.02em}}
.follow .t span{{display:block;font-family:Grotesk;font-weight:500;font-size:25px;color:var(--muted);margin-top:6px;letter-spacing:0}}
.motto{{margin-top:34px;border-top:4px solid var(--fg);padding-top:26px;font-family:Archivo;font-weight:900;font-size:76px;line-height:1;letter-spacing:-.035em}}
.nxt{{font-family:Hand;font-weight:700;font-size:48px;color:var(--acc);align-self:flex-end;margin-top:18px;transform:rotate(-3deg)}}
.src{{margin-top:24px}}
.src ul{{list-style:none;margin-top:10px}}
.src li{{font-size:24px;line-height:1.35;display:flex;gap:12px}}
.src li span{{font-family:Grotesk;font-weight:700;color:var(--acc)}}
</style>
<div class="cta">
<h2 data-fit="340">Envoie ça à quelqu'un {md(s['target'])}</h2>
<div class="acts"><div class="pill act p">➤ ENVOYER</div><div class="pill act">ENREGISTRER</div><div class="pill act">+ SUIVRE</div></div>
<div class="follow"><div class="av"><div>le<br>saviez<br>graph<div class="d">{''.join(f'<i style="width:8px;height:8px;border-radius:50%;display:block;background:{C["accent"] if i == 4 else C["ink"]}"></i>' for i in range(5))}</div></div></div>
<div class="t">Suis {html.escape(BRAND['handle'])}<span>{html.escape(s.get('rhythm', 'Un fait vérifié, 5 fois par semaine'))}</span></div></div>
<div class="motto">{motto_html}</div>{nxt}
{srcs}</div>
"""


SLIDES = {"hook": s_hook, "text": s_text, "bignum": s_bignum, "versus": s_versus, "compare": s_compare,
          "waffle": s_waffle, "dots": s_dots, "timeline": s_timeline, "mytho_q": s_mytho_q,
          "mytho_a": s_mytho_a, "sources": s_sources, "cta": s_cta, "map": s_map, "scale": s_scale}


# ---------------------------------------------------------------- page
def page_html(post: dict, idx: int, slide: dict) -> str:
    pillar = BRAND["pillars"][post["pillar"]]
    n = len(post["slides"])
    dark = slide["type"] in DARK_TYPES
    fg = C["paper"] if dark else C["ink"]
    prog = "".join(f'<span class="{"on" if i <= idx else ""}"></span>' for i in range(n))
    tag = f'<div class="tag"><i></i>{html.escape(pillar["label"])}<span></span></div>' if slide["type"] == "hook" and not slide.get("image") else ""
    hero = ""
    if slide.get("image"):
        im = slide["image"]
        top, hh = im.get("top", 130), im.get("height", 560)
        src = im["src"] if im["src"].startswith("http") else str(ROOT / im["src"])
        out = BUILD / post["id"] / f"img-{idx+1:02d}.png"
        hfg, hbg = (C["paper"], C["ink"]) if (dark or im.get("dark", True)) else (C["ink"], C["paper"])
        make_halftone(src, out, W, hh, hfg, hbg, im.get("cell", 6), gamma=im.get("gamma", 1.0),
                      invert=(dark or im.get("dark", True)), channel=im.get("channel", "L"),
                      style=im.get("style", BRAND.get("image_style", "dither")), focus=im.get("focus", [0.5, 0.5]), zoom=im.get("zoom", 1.0))
        hero = f'<img class="hero" src="{out.as_uri()}" style="top:{top}px;height:{hh}px" alt="">'
        slide = dict(slide, _imgpad=top + hh - 54, _fit=im.get("fit", 420))
    hands = slide.get("hand", [])
    hand_txt = "".join(
        f'<div class="hand{' halo' if h.get('halo') else ''}" style="left:{h["x"]}px;top:{h["y"]}px;width:{h.get("w", 420)}px;font-size:{h.get("size", 54)}px;'
        f'transform:rotate({h.get("rot", -4)}deg);{"color:" + h["color"] + ";" if h.get("color") else ""}">{md(h["text"])}</div>'
        for h in hands if h.get("text"))
    hand_svg = (f'<svg id="handsvg" width="{W}" height="{H}" data-c="{C["accent"]}" data-d=\'{html.escape(json.dumps(hands))}\'></svg>'
                if hands else "")
    rough_js = f'<script src="{(ROOT / "assets/js/rough.js").as_uri()}"></script>' if hands else ""
    if slide["type"] == "map":
        rough_js += "".join(f'<script src="{(ROOT / f).as_uri()}"></script>' for f in
                            ("assets/js/d3-array.min.js", "assets/js/d3-geo.min.js", "assets/js/topojson-client.min.js", "assets/map/countries-50m.js"))
    body = SLIDES[slide["type"]](slide, post)
    return f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>{base_css(pillar['accent'])}</style>{rough_js}</head>
<body class="{'dark' if dark else ''}">{hero}{GRAIN_SVG}{hand_svg}{hand_txt}<div class="frame">
<div class="top"><div class="sig">{html.escape(BRAND['signature'])}<span class="d">{sig_dots(fg)}</span></div><div class="meta">Nº{html.escape(post.get('label', post['id']))} · {idx+1}/{n}</div></div>
{tag}<div class="main">{body}</div>
<div class="bottom"><div class="prog">{prog}</div><div class="h">{html.escape(BRAND['handle'])}</div></div>
</div><script>{FIT_JS}</script></body></html>"""


def render(ids: list[str] | None = None) -> None:
    posts = json.loads(POSTS.read_text(encoding="utf-8"))["posts"]
    if ids:
        posts = [p for p in posts if p["id"] in ids]
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        for post in posts:
            if len(post["slides"]) > 10:
                print(f"⚠ {post['id']} : {len(post['slides'])} slides, l'API Instagram en accepte 10 maximum")
            (BUILD / post["id"]).mkdir(parents=True, exist_ok=True)
            dest = OUT / post["id"] / ("reel-frames" if REEL else "")
            dest.mkdir(parents=True, exist_ok=True)
            for old in dest.glob("slide-*.jpg"):
                old.unlink()
            for i, slide in enumerate(post["slides"]):
                f = BUILD / post["id"] / f"slide-{i+1:02d}.html"
                f.write_text(page_html(post, i, slide), encoding="utf-8")
                page.goto(f.as_uri())
                page.wait_for_selector("body[data-ready='1']", timeout=60000)
                page.screenshot(path=str(dest / f"slide-{i+1:02d}.jpg"), type="jpeg", quality=92)
            print(f"✓ {post['id']} – {len(post['slides'])} slides → output/{post['id']}/")
        browser.close()


if __name__ == "__main__":
    render(sys.argv[1:] or None)
