#!/usr/bin/env python3
"""Génère preview.html : page de revue des designs (grille du profil recadrée 3:4,
carrousels à faire défiler, légendes tronquées comme dans l'appli, checklist + retours à copier).

    python scripts/preview.py          # après render.py ; ouvre preview.html dans un navigateur
Sur GitHub Pages : https://<user>.github.io/<repo>/preview.html
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BRAND = json.loads((ROOT / "design/brand.json").read_text(encoding="utf-8"))
POSTS = json.loads((ROOT / "content/posts.json").read_text(encoding="utf-8"))["posts"]

CHECKS = [
    "Le hook se lit en 1 seconde sur la miniature",
    "Le mot en couleur est le bon",
    "L'infographie se comprend sans lire la note",
    "Les chiffres sont identiques aux sources",
    "Rien d'important n'est coupé dans la grille 3:4",
    "La dernière slide donne envie d'envoyer",
    "Les 125 premiers caractères de la légende accrochent",
]


def data() -> list[dict]:
    out = []
    for p in POSTS:
        slides = sorted((ROOT / "output" / p["id"]).glob("slide-*.jpg"))
        if not slides:
            continue
        pil = BRAND["pillars"][p["pillar"]]
        out.append({
            "id": p["id"], "pillar": pil["label"], "accent": pil["accent"], "status": p.get("status", ""),
            "when": p.get("publish_at") or "", "caption": p.get("caption", ""), "alt": p.get("alt_text", ""),
            "slides": [f"output/{p['id']}/{s.name}" for s in slides],
        })
    return out


PAGE = r"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Revue des designs</title>
<style>
/* VOICE: outil de revue calme, l'image est la vedette
   IDEA: une planche de contrôle d'imprimeur posée à côté d'un téléphone
   PICTURE: la grille du profil et les carrousels en taille téléphone
   COLOUR and TYPE: neutre clair/sombre, accent = couleur du pilier ; Inter
   LAYOUT: grille en haut, puis un post par bande : téléphone à gauche, checklist à droite */
:root{color-scheme:light dark;--bg:light-dark(#f4f4f2,#121212);--card:light-dark(#fff,#1d1d1d);--ink:light-dark(#141414,#f0f0f0);
--mut:light-dark(#6b6b6b,#a3a3a3);--line:light-dark(#e2e2df,#2e2e2e)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,-apple-system,Segoe UI,sans-serif;overflow-x:clip}
header,.band{padding:clamp(20px,4vw,48px) max(5vw,16px);max-width:1240px;margin:0 auto}
h1{font-size:clamp(30px,5vw,44px);line-height:1.05;margin:0 0 8px;text-wrap:balance}
h2{font-size:22px;margin:0 0 14px}
.sub{color:var(--mut);margin:0;max-width:62ch}
.bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:18px 0 0}
button{font:inherit;font-size:15px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
button:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #2B50FF;outline-offset:2px}
.prof{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:16px;max-width:430px}
.ph{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.av{width:56px;height:56px;border-radius:50%;background:conic-gradient(#FF4F1F,#E09A00,#12A06B,#2B50FF,#9B51E0,#FF4F1F);padding:3px;flex:none}
.av span{display:block;width:100%;height:100%;border-radius:50%;background:var(--card)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}
.grid a{display:block;position:relative;aspect-ratio:3/4;overflow:hidden;background:var(--line)}
.grid.full a{aspect-ratio:4/5}
.grid img{width:100%;height:100%;object-fit:cover;display:block}
.grid b{position:absolute;left:6px;bottom:6px;font-size:11px;background:rgba(0,0,0,.65);color:#fff;padding:2px 6px;border-radius:4px;font-weight:600}
.post{display:grid;grid-template-columns:minmax(0,400px) minmax(0,1fr);gap:clamp(20px,4vw,48px);align-items:start;border-top:1px solid var(--line)}
.phone{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.top{display:flex;align-items:center;gap:10px;padding:10px 12px;font-size:14px;font-weight:600}
.top i{width:30px;height:30px;border-radius:50%;flex:none}
.top small{margin-left:auto;color:var(--mut);font-weight:400}
.wrap{position:relative}
.track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.track::-webkit-scrollbar{display:none}
.track img{flex:0 0 100%;width:100%;aspect-ratio:4/5;scroll-snap-align:start;display:block;object-fit:cover}
.nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:0;border-radius:50%;background:rgba(255,255,255,.88);color:#141414;border:0;font-size:20px}
.nav.p{left:8px}.nav.n{right:8px}
.dots{display:flex;justify-content:center;gap:5px;padding:10px 0 4px}
.dots span{width:6px;height:6px;border-radius:50%;background:var(--line)}
.dots span.on{background:#2B50FF}
.cap{padding:4px 12px 14px;font-size:14px;white-space:pre-line}
.cap b{font-weight:600}
.more{border:0;background:none;color:var(--mut);padding:0;min-height:0;font-size:14px}
.meta{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.chip{font-size:13px;padding:4px 10px;border-radius:99px;border:1px solid var(--line)}
.chip.c{color:#fff;border:0}
.checks{list-style:none;padding:0;margin:0 0 14px}
.checks label{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line);cursor:pointer}
.checks input{width:22px;height:22px;margin:1px 0 0;flex:none;accent-color:#12A06B}
textarea{width:100%;min-height:96px;font:inherit;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);resize:vertical}
.alt{font-size:13px;color:var(--mut);margin-top:12px}
.foot{position:sticky;bottom:0;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-top:1px solid var(--line)}
.foot .band{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding-block:12px}
#out{display:none;width:100%;margin-top:8px}
.note{font-size:13px;color:var(--mut)}
@media(max-width:760px){.post{grid-template-columns:minmax(0,1fr)}.prof{max-width:none}}
@media(prefers-reduced-motion:reduce){.track{scroll-behavior:auto}}
</style></head><body>
<header>
<h1>Revue des designs</h1>
<p class="sub">Les posts comme ils apparaîtront : la grille du profil recadrée en 3:4, puis chaque carrousel en taille téléphone. Coche ce qui est bon, note le reste, puis copie tes retours et colle-les à Claude.</p>
</header>
<section class="band" aria-label="Grille du profil">
<h2>Grille du profil</h2>
<div class="prof"><div class="ph"><div class="av"><span></span></div><div><strong id="handle"></strong><div class="note">Le plus récent en haut à gauche, comme sur le profil</div></div></div>
<div class="grid" id="grid"></div></div>
<div class="bar"><button id="g34" aria-pressed="true">Recadrage grille 3:4</button><button id="g45" aria-pressed="false">Image entière 4:5</button></div>
</section>
<div id="posts"></div>
<div class="foot"><div class="band"><button id="copy" aria-pressed="false">Copier mes retours</button><span class="note" id="msg">Tes coches et notes restent dans ce navigateur.</span><textarea id="out" readonly aria-label="Retours à copier"></textarea></div></div>
<script>
{
const POSTS = __DATA__;
const CHECKS = __CHECKS__;
const HANDLE = __HANDLE__;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = id => { try { return JSON.parse(localStorage.getItem('revue-' + id)) || {c: [], n: ''}; } catch (e) { return {c: [], n: ''}; } };
const save = (id, v) => { try { localStorage.setItem('revue-' + id, JSON.stringify(v)); } catch (e) {} };
const fmt = w => { if (!w) return 'non planifié'; const d = new Date(w); return d.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}) + ' · ' + d.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'}); };
$('#handle').textContent = HANDLE;

const byNewest = [...POSTS].sort((a, b) => (b.when || '').localeCompare(a.when || ''));
$('#grid').innerHTML = byNewest.map(p => `<a href="#p${esc(p.id)}"><img src="${esc(p.slides[0])}" alt="Miniature du post ${esc(p.id)}" loading="lazy"><b>${esc(p.id)}</b></a>`).join('');
const setGrid = full => { $('#grid').classList.toggle('full', full); $('#g34').setAttribute('aria-pressed', !full); $('#g45').setAttribute('aria-pressed', full); };
$('#g34').addEventListener('click', () => setGrid(false));
$('#g45').addEventListener('click', () => setGrid(true));

const ordered = [...POSTS].sort((a, b) => (a.when || '').localeCompare(b.when || ''));
$('#posts').innerHTML = ordered.map(p => {
  const st = load(p.id);
  const short = p.caption.length > 125;
  return `<section class="band post" id="p${esc(p.id)}">
  <div class="phone">
    <div class="top"><i style="background:${esc(p.accent)}"></i>${esc(HANDLE.replace('@', ''))}<small>${esc(fmt(p.when))}</small></div>
    <div class="wrap"><div class="track" tabindex="0" aria-label="Carrousel du post ${esc(p.id)}">${p.slides.map((s, i) => `<img src="${esc(s)}" alt="Slide ${i + 1} du post ${esc(p.id)}" loading="lazy">`).join('')}</div>
      <button class="nav p" aria-label="Slide précédente">‹</button><button class="nav n" aria-label="Slide suivante">›</button>
      </div>
    <div class="dots">${p.slides.map((_, i) => `<span class="${i ? '' : 'on'}"></span>`).join('')}</div>
    <div class="cap"><b>${esc(HANDLE.replace('@', ''))}</b> <span class="txt">${esc(short ? p.caption.slice(0, 125) : p.caption)}</span>${short ? '<button class="more">… plus</button>' : ''}</div>
  </div>
  <div>
    <h2>Post ${esc(p.id)}</h2>
    <div class="meta"><span class="chip c" style="background:${esc(p.accent)}">${esc(p.pillar)}</span><span class="chip">${esc(p.status)}</span><span class="chip">${p.slides.length} slides</span></div>
    <ul class="checks">${CHECKS.map((c, i) => `<li><label><input type="checkbox" data-i="${i}" ${st.c.includes(i) ? 'checked' : ''}><span>${esc(c)}</span></label></li>`).join('')}</ul>
    <textarea placeholder="Ce que tu changerais (couleur, texte, slide en trop, chiffre…)" aria-label="Notes sur le post ${esc(p.id)}">${esc(st.n)}</textarea>
    <p class="alt"><strong>Texte alternatif :</strong> ${esc(p.alt || '—')}</p>
  </div></section>`;
}).join('');

document.querySelectorAll('.post').forEach((el, k) => {
  const p = ordered[k], track = $('.track', el), dots = el.querySelectorAll('.dots span');
  const idx = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = d => track.scrollTo({left: (idx() + d) * track.clientWidth, behavior: 'smooth'});
  $('.nav.p', el).addEventListener('click', () => go(-1));
  $('.nav.n', el).addEventListener('click', () => go(1));
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  track.addEventListener('scroll', () => { const i = idx(); dots.forEach((d, j) => d.classList.toggle('on', j === i)); }, {passive: true});
  const more = $('.more', el);
  if (more) more.addEventListener('click', () => { $('.txt', el).textContent = p.caption; more.remove(); });
  const persist = () => save(p.id, {c: [...el.querySelectorAll('.checks input:checked')].map(i => +i.dataset.i), n: $('textarea', el).value});
  el.querySelectorAll('.checks input').forEach(i => i.addEventListener('change', persist));
  $('textarea', el).addEventListener('input', persist);
});

$('#copy').addEventListener('click', async () => {
  const lines = ['Retours sur les designs :'];
  ordered.forEach(p => {
    const st = load(p.id), ko = CHECKS.filter((_, i) => !st.c.includes(i));
    lines.push('', `Post ${p.id} :`);
    if (!ko.length && !st.n) lines.push('- OK, rien à changer');
    ko.forEach(c => lines.push(`- Pas encore validé : ${c}`));
    if (st.n) lines.push(`- Note : ${st.n}`);
  });
  const text = lines.join('\n'), out = $('#out');
  out.value = text;
  try { await navigator.clipboard.writeText(text); $('#msg').textContent = 'Copié. Colle-le dans la conversation avec Claude.'; out.style.display = 'none'; }
  catch (e) { out.style.display = 'block'; out.select(); $('#msg').textContent = 'Copie bloquée : sélectionne le texte ci-dessous et copie-le.'; }
});
}
</script></body></html>
"""


def main() -> None:
    html = (PAGE.replace("__DATA__", json.dumps(data(), ensure_ascii=False).replace("</", "<\\/"))
                .replace("__CHECKS__", json.dumps(CHECKS, ensure_ascii=False))
                .replace("__HANDLE__", json.dumps(BRAND["handle"], ensure_ascii=False)))
    (ROOT / "preview.html").write_text(html, encoding="utf-8")
    print("✓ preview.html")


if __name__ == "__main__":
    main()
