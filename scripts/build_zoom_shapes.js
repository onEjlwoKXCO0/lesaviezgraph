// Construit assets/map/zoom-shapes.js (formes du visuel "zoom" de anim.py).
// Usage : node scripts/build_zoom_shapes.js ne_50m_admin_1_states_provinces.geojson
// (Natural Earth, domaine public : github.com/nvkelso/natural-earth-vector, dossier geojson/)
const fs=require('fs'), vm=require('vm');
const R=require('path').resolve(__dirname,'..')+'/';
const ctx={window:{},self:{},globalThis:{}}; ctx.globalThis=ctx; vm.createContext(ctx);
for (const f of ['assets/js/d3-array.min.js','assets/js/d3-geo.min.js','assets/js/topojson-client.min.js','assets/map/countries-50m.js'])
  vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx);
const d3=ctx.d3, topo=ctx.topojson, W=ctx.window.WORLD;
const fc=topo.feature(W,W.objects.countries);
const get=n=>fc.features.find(f=>f.properties.name===n);
const adm=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const qc=adm.features.find(f=>f.properties.name==='Québec');
let fra=get('France');
// métropole + Corse seulement
const inMetro=poly=>{const [x,y]=d3.geoCentroid({type:'Polygon',coordinates:poly});return x>-6&&x<10&&y>41&&y<52;};
fra={type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:fra.geometry.coordinates.filter(inMetro)}};
const round=g=>JSON.parse(JSON.stringify(g,(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v));
const prov=adm.features.filter(f=>f.properties.admin==='Canada');
const canprov={type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:prov.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)}};
const out={lux:get('Luxembourg'),bel:get('Belgium'),che:get('Switzerland'),fra,qc:{type:'Feature',properties:{},geometry:qc.geometry},can:get('Canada'),canprov};
for (const k in out){ const f=out[k]; out[k]={type:'Feature',properties:{},geometry:round(f.geometry)};
  console.log(k, Math.round(d3.geoArea(out[k])*6371.0088**2), 'km² (dessin)', d3.geoCentroid(out[k]).map(v=>v.toFixed(2)).join(','));}
fs.writeFileSync(R+'assets/map/zoom-shapes.js','window.SHAPES='+JSON.stringify(out)+';\n');
console.log('bytes',fs.statSync(R+'assets/map/zoom-shapes.js').size);
