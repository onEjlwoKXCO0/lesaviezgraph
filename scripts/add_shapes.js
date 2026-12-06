// Ajoute des pays (Natural Earth via world-atlas, domaine public) à assets/map/zoom-shapes.js
// Usage : node scripts/add_shapes.js gre=Greenland aus=Australia rus=Russia
const fs=require('fs'), vm=require('vm');
const R=require('path').resolve(__dirname,'..')+'/';
const ctx={window:{},self:{},globalThis:{}}; ctx.globalThis=ctx; vm.createContext(ctx);
for (const f of ['assets/js/d3-array.min.js','assets/js/d3-geo.min.js','assets/js/topojson-client.min.js','assets/map/countries-50m.js','assets/map/zoom-shapes.js'])
  vm.runInContext(fs.readFileSync(R+f,'utf8'),ctx);
const d3=ctx.d3, topo=ctx.topojson, W=ctx.window.WORLD, S=ctx.window.SHAPES;
const fc=topo.feature(W,W.objects.countries);
const round=g=>JSON.parse(JSON.stringify(g,(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v));
for (const a of process.argv.slice(2)) { const [k,name]=a.split('=');
  const f=fc.features.find(x=>x.properties.name===name); if(!f) throw new Error('introuvable : '+name);
  S[k]={type:'Feature',properties:{},geometry:round(f.geometry)};
  console.log(k, name, Math.round(d3.geoArea(S[k])*6371.0088**2), 'km² (dessin)', 'centre', d3.geoCentroid(S[k]).map(v=>v.toFixed(1)).join(','));
  if (k==='rus') console.log('Crimée incluse dans la forme ?', d3.geoContains(S[k],[34.1,44.95])); }
fs.writeFileSync(R+'assets/map/zoom-shapes.js','window.SHAPES='+JSON.stringify(S)+';\n');
