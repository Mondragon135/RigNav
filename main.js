// RigNav v1 - basic Leaflet app
const center = [43.1066, -88.4864]; // Oconomowoc, WI
const map = L.map('map').setView(center, 9);

// Basemap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Layer groups
const bridgesLayer = L.geoJSON(null, {
  pointToLayer: (f,latlng)=> L.marker(latlng,{icon: L.icon({iconUrl:'data/bridge-icon.png',iconSize:[24,24]})}),
  onEachFeature: (f,layer)=> {
    let p = f.properties || {};
    layer.bindPopup(`<b>Bridge:</b> ${p.name || 'Unknown'}<br>Clearance: ${p.clearance || 'N/A'} ft<br>MaxWeight: ${p.maxweight || 'N/A'}`);
  }
});

const frostLayer = L.geoJSON(null, {
  style: ()=>({color:'#ff9800',weight:2,fillOpacity:0.1}),
  onEachFeature:(f,layer)=> layer.bindPopup(`<b>Frost Zone:</b> ${f.properties.name||''}<br>${f.properties.notes||''}`)
});

const permitLayer = L.geoJSON(null, {
  style: ()=>({color:'#9c27b0',weight:2,dashArray:'6 4',fillOpacity:0.05}),
  onEachFeature:(f,layer)=> layer.bindPopup(`<b>Permit Zone:</b> ${f.properties.name||''}`)
});

const weighLayer = L.geoJSON(null, {
  pointToLayer: (f,latlng)=> L.marker(latlng,{icon: L.icon({iconUrl:'data/weigh-icon.png',iconSize:[26,26]})}),
  onEachFeature:(f,layer)=> layer.bindPopup(`<b>Weigh Station:</b> ${f.properties.name||'Weigh Station'}<br>Direction: ${f.properties.direction||'both'}`)
});

const roadsLayer = L.geoJSON(null, {
  style: feature => {
    const p = feature.properties || {};
    if (p.restricted) return {color:'#e53935',weight:3};
    if (p.narrow) return {color:'#ffb300',weight:2};
    return {color:'#388e3c',weight:2};
  },
  onEachFeature: (f,layer)=> {
    const p = f.properties || {};
    const html = `<b>Road:</b> ${p.name||'unnamed'}<br>Max Width: ${p.maxwidth||'N/A'}<br>Sharp Turn: ${p.sharp_turn||'no'}`;
    layer.bindPopup(html);
  }
});

// Add layers to map and control
const overlays = {
  "Bridges": bridgesLayer,
  "Seasonal/Frost Zones": frostLayer,
  "Permit Zones": permitLayer,
  "Weigh Stations": weighLayer,
  "Roads (flags)": roadsLayer
};
L.control.layers(null, overlays, {collapsed:false}).addTo(map);

bridgesLayer.addTo(map);
roadsLayer.addTo(map);
weighLayer.addTo(map);

// Load GeoJSON files
async function loadData(){
  const files = ['data/bridges.geojson','data/frost_zones.geojson','data/permit_zones.geojson','data/weighstations.geojson','data/roads.geojson'];
  const layers = [bridgesLayer,frostLayer,permitLayer,weighLayer,roadsLayer];
  for(let i=0;i<files.length;i++){
    try{
      const r = await fetch(files[i]);
      const geo = await r.json();
      layers[i].addData(geo);
    }catch(e){
      console.warn('Failed to load',files[i],e);
    }
  }
}
loadData();

// truck filter logic (simplified)
function filterForSetup(){
  const truck = document.getElementById('truckType').value;
  const trailer = document.getElementById('trailerType').value;
  roadsLayer.eachLayer(layer=>{
    const p = layer.feature && layer.feature.properties || {};
    let hide = false;
    // example rules: narrow roads hide for 48' tanker and quad
    if(p.narrow && (truck==='quad' || trailer==='48tanker' || truck==='daycab')) hide = true;
    // restricted roads hide for heavy trucks
    if(p.restricted && (truck==='quad' || truck==='tri' || truck==='daycab')) hide = true;
    if(hide) layer.setStyle({opacity:0,fillOpacity:0,interactive:false}).bringToBack();
    else layer.setStyle({opacity:1,fillOpacity:0.5,interactive:true});
  });
}

document.getElementById('truckType').addEventListener('change', filterForSetup);
document.getElementById('trailerType').addEventListener('change', filterForSetup);

document.getElementById('resetView').addEventListener('click', ()=> map.setView(center,9));

// initial filter
filterForSetup();
