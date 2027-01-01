"""Noms français courts des pays → nombre de lettres (02/01/2027, vidéo 062 « la taille de son nom »).
Base : noms français ISO 3166 (pycountry, traductions Debian iso-codes), formes longues remplacées par la forme courte
de la Commission nationale de toponymie (« Pays, territoires et villes du monde », 12/02/2025) et de l'ONU (UNGEGN).
Lettres comptées sans espaces, traits d'union ni apostrophes."""
import json, gettext, pycountry
fr = gettext.translation('iso3166-1', pycountry.LOCALES_DIR, languages=['fr'])
COURT = {'BOL': 'Bolivie', 'FSM': 'Micronésie', 'IRN': 'Iran', 'KOR': 'Corée du Sud', 'PRK': 'Corée du Nord', 'LAO': 'Laos', 'MDA': 'Moldavie',
         'PSE': 'Palestine', 'RUS': 'Russie', 'SLB': 'Îles Salomon', 'SYR': 'Syrie', 'TWN': 'Taïwan', 'TZA': 'Tanzanie', 'VAT': 'Vatican',
         'VEN': 'Venezuela', 'FLK': 'Malouines', 'ALA': 'Åland', 'CCK': 'Îles Cocos', 'CXR': 'Île Christmas', 'REU': 'La Réunion',
         'MAF': 'Saint-Martin', 'SXM': 'Saint-Martin', 'VIR': 'Îles Vierges', 'SHN': 'Sainte-Hélène', 'BES': 'Bonaire'}
# territoires non souverains : pas de valeur (ils s'effacent) ; on garde les 193 membres de l'ONU + Vatican + Palestine
DEP = set('ABW AIA ALA ASM ATA ATF BES BLM BMU BVT CCK COK CUW CXR CYM ESH FLK FRO GGY GIB GLP GRL GUF GUM HKG HMD IMN IOT JEY MAC MAF MNP MSR MTQ MYT NCL NFK NIU PCN PRI PYF REU SGS SHN SJM SPM SXM TCA TKL TWN UMI VGB VIR WLF'.split())
out = {}
for c in pycountry.countries:
    if c.alpha_3 in DEP: continue
    n = COURT.get(c.alpha_3) or fr.gettext(c.name)
    out[c.numeric] = [n, sum(ch.isalpha() for ch in n)]
json.dump(out, open('data/noms-fr.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'pays')
print('max', sorted(out.values(), key=lambda x: -x[1])[:8])
