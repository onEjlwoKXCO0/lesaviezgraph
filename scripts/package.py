#!/usr/bin/env python3
"""Prépare le dossier « à publier » de chaque post (mode mixte : le robot prépare, l'humain publie
depuis son téléphone en ajoutant un son tendance).

    python scripts/package.py            # tous les posts verified/ready dont le contenu a changé
    python scripts/package.py 006 007    # seulement ces posts (forcé)
    python scripts/package.py --hosted   # output/index.html : page des posts prêts, sans .zip
                                         # (à héberger : artefact Claude ou GitHub Pages)

Pour chaque post :
    output/<id>/a-publier/               01.jpg … (carrousel), reel-boucle.mp4, reel-revelation.mp4,
                                         legende.txt, alt.txt, A-FAIRE.txt (checklist)
    output/<id>/<id>-a-publier.zip       le tout en un fichier, à télécharger sur le téléphone
et une page récapitulative pour le téléphone : output/a-publier.html (servie par GitHub Pages),
avec un bouton « copier la légende » par post.
"""
from __future__ import annotations

import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from reel import make_reels  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content/posts.json"
OUT = ROOT / "output"
BRAND = json.loads((ROOT / "design/brand.json").read_text(encoding="utf-8"))
FB_AUTO = os.environ.get("FB_AUTO") == "1"   # variable GitHub : 1 quand facebook.py publie sur la Page
FB_LINE = ("NE PAS cocher « Partager sur Facebook » : le robot publie la version Facebook native le lendemain matin"
           if FB_AUTO else "Cocher « Partager aussi sur Facebook » (tant que la publication Facebook automatique n'est pas branchée)")
JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]


def when(p: dict) -> str:
    if not p.get("publish_at"):
        return "date à fixer"
    d = datetime.fromisoformat(p["publish_at"])
    return f"{JOURS[d.weekday()]} {d:%d/%m/%Y à %H:%M} (heure de Paris)"


def fingerprint(p: dict) -> str:
    # les champs de texte de publication ne changent pas les images : les modifier ne relance pas le rendu
    TEXT_ONLY = {"caption", "caption_tiktok", "yt_title", "comment_q", "pinned_comment", "hook_options", "hook_decision", "share_trigger",
                 "publish_at", "status", "reminded_at", "published_at", "fb_post_id", "alt_text", "verified",
                 "caption_facebook", "caption_facebook_b", "caption_facebook_c", "caption_facebook_d", "yt_description"}
    core = {k: v for k, v in p.items() if k not in TEXT_ONLY}
    blob = json.dumps({"post": core, "brand": BRAND}, sort_keys=True, ensure_ascii=False)
    for f in ("scripts/render.py", "scripts/halftone.py", "scripts/reel.py", "scripts/anim.py"):
        blob += (ROOT / f).read_text(encoding="utf-8")
    return hashlib.sha256(blob.encode()).hexdigest()[:16]


def checklist(p: dict, n: int) -> str:
    return f"""À PUBLIER — post {p['id']} · {when(p)}

INSTAGRAM (2 min)
[ ] + › Publication › sélectionner les {n} images dans l'ordre (01 → {n:02d})
[ ] Icône musique › onglet « Tendances » › un son calme/instrumental (on lit pendant qu'il joue)
[ ] Coller la légende (legende.txt)
[ ] Paramètres avancés › Texte alternatif › coller alt.txt sur la 1re image
[ ] {FB_LINE}
[ ] Publier, puis répondre aux commentaires pendant la 1re heure

TIKTOK (30 s)
[ ] Ouvrir la notification TikTok (brouillon envoyé par le robot) › son tendance › coller la légende › Publier
    (sans brouillon : bouton « TikTok » de la page, qui partage la vidéo)

REEL (vendredi et samedi 21 h, si ce post a le meilleur ratio envois/portée)
[ ] Notification le jour même vers midi : choisis le son (1, 2 ou 3), le robot publie à 21 h.
    (Tant que Meta n'est pas branché, la notification te demande de le publier à la main.)

STORY
[ ] Repartager le carrousel en Story (quiz « vrai ou faux ? » le mercredi)

Rien d'autre : Reels et stats sont automatiques{', Facebook aussi' if FB_AUTO else ''}.
"""


def package(p: dict, force: bool = False) -> bool:
    pid = p["id"]
    dest = OUT / pid / "a-publier"
    fp = fingerprint(p)
    stamp = dest / ".empreinte"
    if not force and stamp.exists() and stamp.read_text() == fp:
        return False
    subprocess.run([sys.executable, str(ROOT / "scripts/render.py"), pid], check=True, stdout=subprocess.DEVNULL)
    make_reels(pid, ["boucle", "revelation"])
    if p.get("anim"):   # format TikTok animé (recherche du 03/12) : output/<id>/tiktok.mp4
        subprocess.run([sys.executable, str(ROOT / "scripts/anim.py"), pid], check=True)
    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True)
    slides = sorted((OUT / pid).glob("slide-*.jpg"))
    for i, s in enumerate(slides, 1):
        shutil.copy(s, dest / f"{i:02d}.jpg")
    for r in ("reel-boucle.mp4", "reel-revelation.mp4", "tiktok.mp4"):
        if (OUT / pid / r).exists():
            shutil.copy(OUT / pid / r, dest / r)
    (dest / "legende.txt").write_text(p.get("caption", ""), encoding="utf-8")
    (dest / "alt.txt").write_text(p.get("alt_text", ""), encoding="utf-8")
    (dest / "A-FAIRE.txt").write_text(checklist(p, len(slides)), encoding="utf-8")
    z = OUT / pid / f"{pid}-a-publier.zip"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(dest.iterdir()):
            if not f.name.startswith("."):
                zf.write(f, f"{pid}/{f.name}")
    stamp.write_text(fp)
    print(f"✓ {pid} → output/{pid}/a-publier/ + {z.name}")
    return True


def index_page(posts: list[dict], hosted: bool = False) -> Path:
    """hosted=True : version pour une page hébergée sans .zip (seulement les posts prêts)."""
    states = ("ready",) if hosted else ("draft", "verified", "ready")
    todo = sorted([p for p in posts if p.get("status") in states
                   and (OUT / p["id"] / "a-publier").exists()], key=lambda p: p.get("publish_at") or "9")
    cards = ""
    for p in todo:
        pid = p["id"]
        imgs = "".join(f'<img src="{pid}/a-publier/{f.name}" loading="lazy" alt="">'
                       for f in sorted((OUT / pid / "a-publier").glob("*.jpg")))
        badge = {"ready": "prêt", "verified": "à valider"}.get(p["status"], "brouillon")
        jpgs = [f"{pid}/a-publier/{f.name}" for f in sorted((OUT / pid / "a-publier").glob("*.jpg"))]
        vid = f"{pid}/a-publier/" + ("tiktok.mp4" if (OUT / pid / "a-publier" / "tiktok.mp4").exists() else "reel-revelation.mp4")
        # vidéo avec voix off montée à part : output/voix/<id>.mp4 ou une version renommée output/voix/<id>-<nom>.mp4 (la plus récente gagne ;
        # un nouveau nom de fichier évite que le téléphone garde l'ancienne copie, demande du 02/01/2027)
        vx = sorted([f for f in (OUT / "voix").glob(f"{pid}*.mp4") if f.stem == pid or f.stem.startswith(pid + "-")], key=lambda f: f.stat().st_mtime)
        voiced = bool(vx)
        if voiced:
            vid = f"voix/{vx[-1].name}?v={vx[-1].stat().st_size}"   # adresse unique par version : le téléphone ne montre jamais une copie périmée
        ttcap = html.escape(p.get("caption_tiktok", ""), quote=True)
        # commentaire à épingler (sources + question), titre et description YouTube, légende Facebook (sans hashtags)
        # sources du commentaire = la ligne « Sources : » de la légende (déjà rédigée, sans doublon), sinon générée et dédoublonnée
        cap_src = re.search(r"^Sources? ?: ?(.+)$", p.get("caption") or "", re.M)
        if cap_src:
            src_txt = cap_src.group(1).strip()
        else:
            names = [(s.get("label", "").split(" «")[0] if " «" in s.get("label", "") else s.get("label", "").split(",")[0]).strip(" ,") for s in p.get("sources", [])]
            src_txt = " · ".join(dict.fromkeys(n for n in names if n))
        pin = p.get("pinned_comment") or ("✓ Sources : " + src_txt)
        if p.get("comment_q") and p["comment_q"] not in pin:
            pin += "\n" + p["comment_q"]
        ytt = p.get("yt_title") or re.sub(r"[*{}]|\bn\b", "", ((p.get("anim") or {}).get("captions") or [{}])[0].get("text", "")).strip()
        fbcap = p.get("caption", "")  # A = légende Instagram avec hashtags (comme pour nos records FB, décision du 26/12)
        fbb = (p.get("caption_facebook_b") or "").strip()   # légende B du test A/B Facebook (bouton affiché seulement si elle existe)
        # variantes C et D du test Facebook (jusqu'à 4 légendes par test), même logique : bouton seulement si la légende existe
        fbx = [(k, (p.get(f"caption_facebook_{k.lower()}") or "").strip()) for k in ("C", "D")]
        fbx_btn = "".join(f'<button class="btn" onclick="cp(&#39;{k.lower()}x{pid}&#39;,this)">📘 Légende Facebook {k}</button>' for k, v in fbx if v)
        fbx_ta = "".join(f'<textarea id="{k.lower()}x{pid}" readonly class="alt">{html.escape(v)}</textarea>' for k, v in fbx if v)
        ytd = p.get("yt_description") or p.get("caption_tiktok", "")
        cards += f"""<section id="p{pid}" data-imgs='{json.dumps(jpgs)}' data-vid="{vid}" data-igvid="{'1' if voiced else ''}" data-when="{p.get('publish_at') or ''}" data-ttcap="{ttcap}"><h2>Nº{pid} · {html.escape(when(p))} <span class="b {p['status']}">{badge}</span></h2>
<div class="strip">{imgs}</div>
<div class="act share"><button class="btn big" data-share="ig">📲 Instagram</button><button class="btn big ghost" data-share="tt">🎵 TikTok</button></div>
<div class="act"><button class="btn ghost" data-done>✓ Publié partout : masquer</button></div>
<div class="act">{'' if hosted else f'<a class="btn ghost" href="{pid}/{pid}-a-publier.zip" download>.zip</a>'}
<button class="btn" onclick="cp('c{pid}',this)">Copier la légende</button>
<button class="btn" onclick="cp('a{pid}',this)">Copier le texte alt</button>
<a class="btn ghost" href="{pid}/a-publier/reel-boucle.mp4">Reel boucle</a>
<a class="btn ghost" href="{vid}">⬇️ Vidéo{' avec voix' if voiced else ''} (Facebook, YouTube)</a></div>
<div class="act"><button class="btn" onclick="cp('m{pid}',this)">💬 Commentaire à épingler</button>
<button class="btn" onclick="cp('f{pid}',this)">📘 Légende Facebook{' A' if fbb else ''}</button>{f'<button class="btn" onclick="cp(&#39;g{pid}&#39;,this)">📘 Légende Facebook B</button>' if fbb else ''}{fbx_btn}
<button class="btn" onclick="cp('y{pid}',this)">▶️ Titre YouTube</button>
<button class="btn" onclick="cp('d{pid}',this)">▶️ Description YouTube</button></div>
<p class="st" aria-live="polite"></p>
<textarea id="c{pid}" readonly>{html.escape(p.get('caption', ''))}</textarea>
<textarea id="a{pid}" readonly class="alt">{html.escape(alt_of(p))}</textarea>
<textarea id="m{pid}" readonly class="alt">{html.escape(pin)}</textarea>
<textarea id="f{pid}" readonly class="alt">{html.escape(fbcap)}</textarea>{f'<textarea id="g{pid}" readonly class="alt">{html.escape(fbb)}</textarea>' if fbb else ''}{fbx_ta}
<textarea id="y{pid}" readonly class="alt">{html.escape(ytt)}</textarea>
<textarea id="d{pid}" readonly class="alt">{html.escape(ytd)}</textarea>
<details class="src" open><summary>Sources à vérifier ({len(p.get('sources', []))})</summary><ol>{src_list(p)}</ol></details></section>"""
    page = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>À publier · {html.escape(BRAND['name'])}</title><style>
body{{margin:0;background:{BRAND['colors']['paper']};color:{BRAND['colors']['ink']};font:16px/1.4 system-ui,sans-serif}}
header{{padding:20px 16px 4px}} h1{{font-size:22px;margin:0}} header p{{margin:6px 0 0;color:{BRAND['colors']['muted']}}}
section{{border-top:2px solid {BRAND['colors']['ink']};margin:18px 16px 0;padding-top:14px}}
h2{{font-size:17px;margin:0 0 10px}} .b{{font-size:12px;padding:2px 8px;border-radius:4px;background:{BRAND['colors']['line']}}}
.b.ready{{background:{BRAND['colors']['accent']};color:#fff}}
.strip{{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}} .strip img{{height:220px;border-radius:4px}}
.act{{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}}
.btn{{border:2px solid {BRAND['colors']['ink']};background:{BRAND['colors']['ink']};color:{BRAND['colors']['paper']};padding:9px 12px;border-radius:6px;font:600 14px system-ui;text-decoration:none}}
.btn.ghost{{background:none;color:{BRAND['colors']['ink']}}}
textarea.alt{{height:60px;margin-top:6px}} .btn.big{{font-size:17px;padding:14px 18px;min-height:48px}} .share{{display:none}} .can .share{{display:flex}} .st{{margin:4px 0;color:{BRAND['colors']['muted']};font-size:14px;min-height:1em}} ol{{margin:8px 0 0;padding-left:20px;color:{BRAND['colors']['muted']}}}
details.src{{margin:10px 0 0}} details.src summary{{font-weight:600;cursor:pointer}} details.src a{{color:{BRAND['colors']['ink']};word-break:break-word}}
textarea{{width:100%;box-sizing:border-box;height:120px;font:13px/1.4 system-ui;border:1px solid {BRAND['colors']['line']};border-radius:6px;padding:8px}}
[hidden]{{display:none!important}} .tog{{margin:10px 0 0}}
</style></head><body><header><h1>À publier</h1>
<button class="btn ghost tog" id="tog"></button>
<p class="how-share">Ouvre cette page depuis l'icône de ton écran d'accueil (dans Chrome). Touche <b>📲 Instagram</b> ou <b>🎵 TikTok</b> : la légende est copiée et la vidéo se télécharge (pourcentage affiché), puis touche encore le bouton pour l'envoyer dans l'appli. Une fois publiée partout, touche « ✓ Publié partout » pour la masquer. Ajoute un son, colle la légende, publie.</p>
<p class="how-hold">Appuie longuement sur chaque image pour l'enregistrer{'' if hosted else ", ou télécharge le .zip"}, puis publie depuis Instagram.</p>
<ol><li><b>Ratio › 4:5</b> (Instagram propose du carré 1:1, qui coupe le haut et le bas des images).</li>
<li>Ajoute un son tendance, colle la légende, et le texte alt (Paramètres avancés).</li>
<li>{html.escape(FB_LINE)}.</li>
<li>Après publication : « Ajouter à ta story ». Les Reels du vendredi et du samedi partent tout seuls.</li></ol></header>
{cards or '<section><p>Rien à publier pour le moment.</p></section>'}
<script>
{{
const can = {'false' if hosted else '!!(navigator.canShare && window.File)'};
document.body.classList.toggle('can', can);
document.querySelectorAll(can ? '.how-hold' : '.how-share').forEach(e => e.remove());
// Masquer ce qui est déjà publié : bouton « ✓ Publié » (mémorisé sur ce téléphone) ou créneau passé depuis plus de 24 h
let done = new Set(), showAll = false;
try {{ done = new Set(JSON.parse(localStorage.getItem('lsg-done') || '[]')); }} catch (e) {{}}
const save = () => {{ try {{ localStorage.setItem('lsg-done', JSON.stringify([...done])); }} catch (e) {{}} }};
const key = s => s.id + '|' + (s.dataset.vid || '');   // masquage lié à la version : une vidéo refaite revient dans la liste
const isOld = s => s.dataset.when && Date.now() - Date.parse(s.dataset.when) > 24 * 3600e3;
function refresh() {{
  let n = 0;
  document.querySelectorAll('section[data-imgs]').forEach(s => {{
    const off = done.has(key(s)) || isOld(s);
    if (off) n++;
    s.hidden = off && !showAll;
    const b = s.querySelector('[data-done]');
    if (b) b.textContent = done.has(key(s)) ? '↩︎ Remettre dans la liste' : '✓ Publié partout : masquer';
  }});
  const t = document.getElementById('tog');
  t.textContent = showAll ? 'Masquer les vidéos déjà publiées' : 'Voir les vidéos déjà publiées (' + n + ')';
  t.hidden = n === 0;
}}
document.getElementById('tog').onclick = () => {{ showAll = !showAll; refresh(); }};
document.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {{
  const id = key(b.closest('section')); done.has(id) ? done.delete(id) : done.add(id); save(); refresh();
}});
refresh();
// Téléchargement avec progression (les vidéos font 20-60 Mo). XHR en « blob » : Chrome garde le fichier sur le disque
// au lieu de le copier 3 fois en mémoire (morceaux + Blob + File), ce qui faisait planter Chrome Android (29/12/2026).
function grab(u, onp) {{
  return new Promise((ok, ko) => {{
    const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'blob';
    x.onprogress = (e) => {{ if (onp) onp(e.loaded, e.lengthComputable ? e.total : 0); }};
    x.onload = () => x.status === 200 ? ok(x.response) : ko(new Error('erreur ' + x.status));
    x.onerror = () => ko(new Error('réseau')); x.send();
  }});
}}
const cache = new Map();
let curVid = null;
async function files(sec, kind, onp) {{
  const key = sec.id + kind;
  const isVid = !(kind === 'ig' && !sec.dataset.igvid);
  if (isVid && curVid && curVid !== key) {{ cache.delete(curVid); ready.delete(curVid); }}  // une seule vidéo en mémoire
  if (isVid) curVid = key;
  if (!cache.has(key)) {{
    const urls = isVid ? [sec.dataset.vid] : JSON.parse(sec.dataset.imgs);
    const pr = Promise.all(urls.map(async (u, i) => {{
      const b = await grab(u, urls.length === 1 ? onp : null);
      const nm = u.split('/').pop().split('?')[0];   // sans « ?v=… » : sinon Android ne reconnaît pas la vidéo et ne propose que « Copier »
      return new File([b], nm, {{type: nm.endsWith('.mp4') ? 'video/mp4' : (b.type || 'image/jpeg')}});
    }}));
    pr.then(() => ready.add(key), () => cache.delete(key));
    cache.set(key, pr);
  }}
  return cache.get(key);
}}
const ready = new Set();
if (can) {{
  const io = new IntersectionObserver(es => es.forEach(e => {{ if (e.isIntersecting) {{ files(e.target, 'ig'); io.unobserve(e.target); }} }}), {{rootMargin: '400px'}});
  document.querySelectorAll('section[data-imgs]').forEach(s => {{ if (!s.dataset.igvid && !s.hidden) io.observe(s); }});
  document.querySelectorAll('[data-share]').forEach(btn => btn.addEventListener('click', async () => {{
    const sec = btn.closest('section'), st = sec.querySelector('.st'), kind = btn.dataset.share;
    const cap = (kind === 'tt' && sec.dataset.ttcap) ? sec.dataset.ttcap : sec.querySelector('textarea').value;
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    if (!ready.has(sec.id + kind)) {{
      // Android n'ouvre le partage que juste après un appui : si les fichiers ne sont pas encore
      // téléchargés, on les charge puis on demande un 2e appui (instantané).
      try {{ await navigator.clipboard.writeText(cap); }} catch (e) {{}}
      btn.textContent = '⏳ Chargement…'; st.textContent = 'Légende copiée ✓. Téléchargement des fichiers…';
      const onp = (got, n) => {{ btn.textContent = '⏳ ' + (n ? Math.round(100 * got / n) + ' %' : Math.round(got / 1e6) + ' Mo'); }};
      try {{ await files(sec, kind, onp); }} catch (e) {{ btn.textContent = btn.dataset.label; st.textContent = 'Téléchargement impossible (' + e.message + '). Réessaie.'; return; }}
      btn.textContent = '👉 Touche encore'; st.textContent = 'Prêt : touche encore le bouton pour envoyer.';
      return;
    }}
    try {{ await navigator.clipboard.writeText(cap); }} catch (e) {{}}
    try {{
      const fs = await files(sec, kind);
      btn.textContent = btn.dataset.label;
      if (!navigator.canShare({{files: fs}})) throw new Error('partage de fichiers non pris en charge ici');
      await navigator.share({{files: fs}});
      st.textContent = 'Légende copiée ✓ : colle-la dans ' + (kind === 'ig' ? 'Instagram' : 'TikTok') + '.';
    }} catch (e) {{
      if (e.name !== 'AbortError') st.textContent = 'Partage impossible (' + e.message + '). Ouvre cette page dans Chrome, ou enregistre les images à la main.';
    }}
  }}));
}}
}}
function cp(id,b){{const t=document.getElementById(id),o=b.textContent,ok=()=>{{b.textContent='Copié ✓';setTimeout(()=>b.textContent=o,1500)}};navigator.clipboard.writeText(t.value).then(ok,()=>{{t.select();document.execCommand('copy');ok()}})}}</script>
</body></html>"""
    out = OUT / ("index.html" if hosted else "a-publier.html")
    out.write_text(page, encoding="utf-8")
    print(f"✓ {out.relative_to(ROOT)} ({len(todo)} posts)")
    return out


def src_list(p: dict) -> str:
    out = ""
    for x in p.get("sources", []) + (p.get("anim") or {}).get("source_links", []):
        if isinstance(x, str):
            x = {"label": x, "url": x if x.startswith("http") else ""}
        label = html.escape(x.get("label") or x.get("title") or x.get("url", ""))
        url = x.get("url", "")
        out += (f'<li><a href="{html.escape(url)}" target="_blank" rel="noopener">{label}</a></li>' if url
                else f"<li>{label}</li>")
    return out or "<li>Aucune source renseignée : ne pas publier.</li>"


def alt_of(p: dict) -> str:
    alt = p.get("alt_text", "")
    if isinstance(alt, list):
        return "\n".join(f"{i}. {a}" for i, a in enumerate(alt, 1))
    if isinstance(alt, dict):
        return "\n".join(f"{k}. {v}" for k, v in alt.items())
    return str(alt)


def main() -> None:
    posts = json.loads(POSTS.read_text(encoding="utf-8"))["posts"]
    if "--hosted" in sys.argv:          # page sans .zip pour un hébergement (artefact, Pages…)
        index_page(posts, hosted=True)
        return
    ids = sys.argv[1:]
    for p in posts:
        if ids and p["id"] not in ids:
            continue
        if not ids and p.get("status") not in ("verified", "ready", "draft"):
            continue
        package(p, force=bool(ids))
    index_page(posts)


if __name__ == "__main__":
    main()
