"""Découpe l'Antarctique en secteurs (autour du pôle) de même surface que chaque pays, pour la vidéo 050.
Surfaces : Antarctique 14 200 000 km² (CIA World Factbook) ; Inde 3 287 263, Argentine 2 780 400, Kazakhstan 2 724 900,
Algérie 2 381 741, Mexique 1 964 375, France métropolitaine 543 940 (Insee). Reste ≈ 517 000 km².
Sortie : data/antarctique-parts.json (bornes en longitude des secteurs, centre de chaque secteur).
Usage : python moteur/data/prep_antarctique.py"""
import json, os, math
import numpy as np
from shapely.geometry import shape, Point
from shapely.prepared import prep
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__))
topo = json.load(open(os.path.join(HERE, '..', 'node_modules', 'world-atlas', 'countries-50m.json')))
# décodage TopoJSON minimal (arcs quantifiés, delta)
tr = topo['transform']; sx, sy = tr['scale']; tx, ty = tr['translate']
arcs = []
for a in topo['arcs']:
    x = y = 0; pts = []
    for dx, dy in a: x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
    arcs.append(pts)
def ring(idx):
    out = []
    for i in idx:
        p = arcs[i] if i >= 0 else arcs[~i][::-1]
        out.extend(p if not out else p[1:])
    return out
g = next(o for o in topo['objects']['countries']['geometries'] if o.get('id') == '010')
polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
geo = {'type': 'MultiPolygon', 'coordinates': [[ring(r) for r in p] for p in polys]}
from shapely.geometry import Polygon
# projection azimutale centrée sur le pôle Sud : le continent (dont le contour longe l'antiméridien jusqu'au pôle) devient une forme fermée
def pol(lo, la): r = 90 + la; return (r * math.sin(math.radians(lo)), -r * math.cos(math.radians(lo)))
ant_geom = unary_union([Polygon([pol(lo, la) for lo, la in p[0]]).buffer(0) for p in geo['coordinates']])
print('surface (projection polaire, deg²) :', round(ant_geom.area, 1))
ant = prep(ant_geom)
# grille 0,25° pondérée par cos(lat) : surface relative de chaque bande de longitude
step = 0.25; lons = np.arange(-180, 180, step) + step / 2; lats = np.arange(-90, -60, step) + step / 2
col = np.zeros(len(lons)); cx = np.zeros(len(lons)); cy = np.zeros(len(lons)); cz = np.zeros(len(lons))
for i, lo in enumerate(lons):
    for la in lats:
        if ant.contains(Point(*pol(lo, la))):
            w = math.cos(math.radians(la)); col[i] += w
            cx[i] += w * math.cos(math.radians(la)) * math.cos(math.radians(lo)); cy[i] += w * math.cos(math.radians(la)) * math.sin(math.radians(lo)); cz[i] += w * math.sin(math.radians(la))
TOT = 14_200_000
PARTS = [('in', 'Inde', 3_287_263), ('ar', 'Argentine', 2_780_400), ('kz', 'Kazakhstan', 2_724_900), ('dz', 'Algérie', 2_381_741), ('mx', 'Mexique', 1_964_375), ('fr', 'France', 543_940)]
LON0 = 20.0  # premier secteur à partir de 20° E, dans le sens des longitudes croissantes
order = np.argsort((lons - LON0) % 360); c = col[order]; cum = np.cumsum(c) / c.sum()
out, acc, start = [], 0.0, 0
for code, name, km2 in PARTS:
    acc += km2 / TOT; end = int(np.searchsorted(cum, acc)); sl = order[start:end + 1]
    X, Y, Z = cx[sl].sum(), cy[sl].sum(), cz[sl].sum(); r = math.hypot(X, Y)
    out.append({'code': code, 'name': name, 'km2': km2, 'lon0': float((lons[order[start]] - step / 2 + 180) % 360 - 180), 'lon1': float((lons[order[end]] + step / 2 + 180) % 360 - 180),
                'centre': [math.degrees(math.atan2(Y, X)), math.degrees(math.atan2(Z, r))]})
    start = end + 1
rest = order[start:]; out.append({'code': 'reste', 'name': 'reste', 'km2': TOT - sum(p[2] for p in PARTS), 'lon0': float((lons[rest[0]] - step / 2 + 180) % 360 - 180), 'lon1': float((lons[rest[-1]] + step / 2 + 180) % 360 - 180)})
json.dump({'source': 'world-atlas 50m (Natural Earth), grille 0,25°', 'total_km2': TOT, 'parts': out}, open(os.path.join(HERE, 'antarctique-parts.json'), 'w'), ensure_ascii=False, indent=1)
for p in out: print(p)
