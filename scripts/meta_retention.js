// Relevé Meta Business Suite (navigateur intégré) — à coller avec javascript_tool sur
// https://business.facebook.com/latest/insights/content?asset_id=1515894931597773&business_id=1824266095487282
// Étape 1 : await window.__collect()  → tableau de tous les contenus (FB + IG) des 28 derniers jours.
// Étape 2 : await window.__curves(liste) → courbe de rétention de chaque reel FB (liste = [[clé, début du titre, "30 décembre"], ...]).
// Les scripts dépassent 45 s : laisser finir avec computer{action:"wait"} puis relancer `1` pour récupérer le résultat.
window.__sleep = ms => new Promise(r => setTimeout(r, ms));
window.__box = () => { let el = [...document.querySelectorAll('[role=row]')][1]; while (el) { if (el.scrollHeight > el.clientHeight + 20 && getComputedStyle(el).overflowY != 'visible') return el; el = el.parentElement; } };
window.__collect = async () => {
  for (let k = 0; k < 20 && document.querySelectorAll('[role=row]').length < 3; k++) await __sleep(500);
  const box = __box(), seen = {};
  const grab = () => { for (const r of document.querySelectorAll('[role=row]')) { const c = [...r.querySelectorAll('[role=cell],[role=gridcell]')].map(x => x.innerText.replace(/\s+/g, ' ').trim()); if (c.length > 3) seen[c.slice(0, 2).join('|')] = c; } };
  box.scrollTop = 0; for (let i = 0; i < 40; i++) { grab(); box.scrollTop += 300; await __sleep(500); } grab();
  // colonnes : Titre, Date, Vues, Couverture, Spectateurs, Interactions, Réactions, Commentaires, Partages, Enregistrements, Clics, Réponses, Followers, Durée totale, Durée moyenne, Vues de 3 s, Revenus
  window.__table = Object.values(seen).map(c => ({ plat: / Reel lesaviezgraph /.test(c[0]) ? 'IG' : 'FB', date: c[1], titre: c[0].split(' Reel ')[0].slice(0, 90), vues: c[2], spectateurs: c[4], interactions: c[5], commentaires: c[7], partages: c[8], enregistrements: c[9], duree_moy: c[14], vues3s: c[15] }));
  return window.__table.length;
};
window.__parse = () => {
  const T = document.body.innerText, o = { content_id: location.href.match(/content_id=(\d+)/)?.[1] };
  const seg = T.slice(T.indexOf('Rétention de l’audience'), T.indexOf('Rétention de l’audience') + 3000);
  const m = seg.match(/Primary\t([^\n]+)/); o.ret = m ? m[1].split('\t').map(x => +(+x).toFixed(1)) : null;
  const reco = T.match(/Recommandations\s*\n\s*([\d,]+) %/); o.reco = reco ? +reco[1].replace(',', '.') : null;
  const g = T.match(/Hommes\s*\n\s*([\d,]+) %/); o.hommes = g ? +g[1].replace(',', '.') : null;
  const a = T.match(/Hommes\t([^\n]+)/), f = T.match(/Femmes\t([^\n]+)/);
  if (a && f) { const H = a[1].split('\t').map(Number), F = f[1].split('\t').map(Number); o.age45 = Math.round(H.slice(3).reduce((s, x) => s + x, 0) + F.slice(3).reduce((s, x) => s + x, 0)); }
  const i = T.indexOf('Principaux pays'); o.pays = T.slice(i + 16, i + 140).split('\n').filter(Boolean).slice(0, 10).join(' ');
  return o;
};
window.__open = async (prefix, date) => {
  for (let k = 0; k < 20 && document.querySelectorAll('[role=row]').length < 3; k++) await __sleep(500);
  const box = __box(); box.scrollTop = 0; await __sleep(600);
  for (let i = 0; i < 60; i++) {
    for (const r of document.querySelectorAll('[role=row]')) { const t = r.innerText; if (t.includes(prefix) && t.includes(date) && t.includes('Le Saviez-Graph')) { const tg = [...r.querySelectorAll('div,span')].find(d => d.innerText && d.innerText.startsWith(prefix.slice(0, 15)) && d.children.length < 3) || r; tg.click(); return true; } }
    box.scrollTop += 250; await __sleep(400);
  }
  return false;
};
window.__curves = async (L) => {
  window.__ret = window.__ret || {}; const log = [];
  for (const [k, p, d] of L) {
    if (window.__ret[k]) continue;
    if (/object_insights/.test(location.href)) { history.back(); await __sleep(4000); }
    if (!(await __open(p, d))) { log.push(k + ':introuvable'); continue; }
    for (let j = 0; j < 20; j++) { await __sleep(700); if (/object_insights/.test(location.href) && document.body.innerText.includes('Rétention de l’audience')) break; }
    await __sleep(1500); window.__ret[k] = __parse(); log.push(k + ':' + (window.__ret[k].ret ? window.__ret[k].ret.length : 'sans courbe'));
  }
  return log;
};
'ok';
