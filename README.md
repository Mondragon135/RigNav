
RigNav v1 - Preview package
---------------------------
This package contains a Leaflet-based preview map centered on Oconomowoc, WI.
Drop the contents into the root of a GitHub repository and enable GitHub Pages (branch: main, folder: root)
or run locally using a simple static server (recommended to avoid CORS issues).

Files:
 - index.html      : main map page
 - style.css       : presentation
 - main.js         : app logic (loads GeoJSON from /data)
 - /data/*.geojson : GeoJSON layers (bridges, frost_zones, permit_zones, weighstations, roads)
 - /data/*.png     : small icons used for markers

Notes:
 - This preview uses sample GeoJSON features. As you expand, replace files in /data with
   your clipped WisDOT/OSM GeoJSON exports.
 - If viewing locally, it's recommended to run a small static server:
     python3 -m http.server 8000
   then open http://localhost:8000 in your browser.
