"""Données des cartogrammes du 01/01/2027 → data/cartes-0101.json (clé = code ISO numérique, comme le globe).
Sources (relevées le 31/12/2026 dans le navigateur intégré, copiées dans data/sources/) :
- population 2025 et 2100 : ONU, World Population Prospects 2024, scénario moyen, via Our World in Data (milliers) ;
- ZEE : Wikipédia « Exclusive economic zone », tableau par pays (km²), d'après Sea Around Us / Flanders Marine Institute ;
- francophones : OIF, « Estimation du nombre de francophones 2022 » (Observatoire de la langue française), page CEFAN de l'Université Laval
  (Canada corrigé : 11 061 000, la page affiche « 1 106 100 » par coquille ; total OIF 2022 = 321 M)."""
import json, os, pycountry
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'sources')
num = lambda a3: pycountry.countries.get(alpha_3=a3).numeric
out = {'pop2025': {}, 'pop2100': {}, 'zee': {}, 'franco': {}}
for a3, v in json.load(open(f'{S}/owid-wpp2024-2025-2100.json')).items():
    c = pycountry.countries.get(alpha_3=a3)
    if c: out['pop2025'][c.numeric] = v['2025'] * 1000; out['pop2100'][c.numeric] = v['2100'] * 1000
EN = {'Russia': 'RUS', 'Micronesia': 'FSM', 'South Korea': 'KOR', 'North Korea': 'PRK', 'Vietnam': 'VNM', 'Iran': 'IRN', 'Syria': 'SYR', 'Taiwan': 'TWN',
      'Tanzania': 'TZA', 'The Bahamas': 'BHS', 'The Gambia': 'GMB', 'Ivory Coast': 'CIV', 'Cape Verde': 'CPV', 'São Tomé and Principe': 'STP', 'Brunei': 'BRN',
      'Republic of the Congo': 'COG', 'Democratic Republic of the Congo': 'COD', 'Palestine': 'PSE', 'Turkey': 'TUR', 'Timor-Leste': 'TLS', 'Bolivia': 'BOL'}
for it in open(f'{S}/wikipedia-zee-2026-12-31.txt').read().strip().split(';'):
    n, v = it.split('|'); a3 = EN.get(n) or pycountry.countries.lookup(n).alpha_3; out['zee'][num(a3)] = int(v)
FRN = {'Bénin': 'BEN', 'Burkina Faso': 'BFA', 'Burundi': 'BDI', 'Cap-Vert': 'CPV', 'Cameroun': 'CMR', 'Centrafrique': 'CAF', 'Comores': 'COM', 'Congo (Brazzaville)': 'COG',
  'Congo (Kinshasa)': 'COD', "Côte d'Ivoire": 'CIV', 'Djibouti': 'DJI', 'Gabon': 'GAB', 'Gambie': 'GMB', 'Ghana': 'GHA', 'Guinée': 'GIN', 'Guinée-Bissau': 'GNB',
  'Guinée équatoriale': 'GNQ', 'Madagascar': 'MDG', 'Mali': 'MLI', 'Maurice': 'MUS', 'Mauritanie': 'MRT', 'Mozambique': 'MOZ', 'Niger': 'NER', 'Rwanda': 'RWA',
  'Sao Tomé-et-Principe': 'STP', 'Sénégal': 'SEN', 'Seychelles': 'SYC', 'Tchad': 'TCD', 'Togo': 'TGO', 'Égypte': 'EGY', 'Émirats arabes unis': 'ARE', 'Liban': 'LBN',
  'Maroc': 'MAR', 'Qatar': 'QAT', 'Tunisie': 'TUN', 'Cambodge': 'KHM', 'Laos': 'LAO', 'Nouvelle-Calédonie (France)': 'NCL', 'Polynésie française (France)': 'PYF',
  'Thaïlande': 'THA', 'Vanuatu': 'VUT', 'Vietnam': 'VNM', 'Albanie': 'ALB', 'Arménie': 'ARM', 'Bosnie-Herzégovine': 'BIH', 'Bulgarie': 'BGR', 'Chypre': 'CYP',
  'Croatie': 'HRV', 'Géorgie': 'GEO', 'Hongrie': 'HUN', 'Kosovo': None, 'Macédoine du Nord': 'MKD', 'Moldavie': 'MDA', 'Monténégro': 'MNE', 'Pologne': 'POL',
  'République tchèque': 'CZE', 'Roumanie': 'ROU', 'Serbie': 'SRB', 'Slovaquie': 'SVK', 'Slovénie': 'SVN', 'Ukraine': 'UKR', 'Andorre': 'AND', 'Autriche': 'AUT',
  'Belgique': 'BEL', 'Estonie': 'EST', 'France (métropolitaine)': 'FRA', 'Grèce': 'GRC', 'Irlande': 'IRL', 'Lettonie': 'LVA', 'Lituanie': 'LTU', 'Luxembourg': 'LUX',
  'Malte': 'MLT', 'Monaco': 'MCO', 'Suisse': 'CHE', 'Costa Rica': 'CRI', 'Dominique': 'DMA', 'Haïti': 'HTI', 'Mexique': 'MEX', 'République dominicaine': 'DOM',
  'Sainte-Lucie': 'LCA', 'Uruguay': 'URY', 'Canada (total)': 'CAN', 'Algérie': 'DZA', 'Allemagne': 'DEU', 'Colombie': 'COL', 'Danemark': 'DNK', 'Espagne': 'ESP',
  'États-Unis': 'USA', 'Finlande': 'FIN', 'Israël': 'ISR', 'Italie': 'ITA', 'Norvège': 'NOR', 'Paraguay': 'PRY', 'Pays-Bas': 'NLD', 'Portugal': 'PRT',
  'Royaume-Uni': 'GBR', 'Russie': 'RUS', 'Suède': 'SWE'}
for it in open(f'{S}/oif-francophones-2022.txt').read().strip().split(';'):
    n, v = it.split('|'); a3 = FRN[n]
    if a3: out['franco'][num(a3)] = int(v)
json.dump(out, open(f'{D}/cartes-0101.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for k in out: print(k, len(out[k]))
z = out['zee']; print('ZEE FR/US/KIR/IND/CHN', z['250'], z['840'], z['296'], z['356'], z['156']); f = out['franco']; print('franco FR/COD/DZA/MAR/BEL/CAN/USA', f['250'], f['180'], f['012'], f['504'], f['056'], f['124'], f['840'])
