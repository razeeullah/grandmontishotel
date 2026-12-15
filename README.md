# Grand Montis Hotel — Website Source

Complete source code of the Grand Montis homepage concept demo.

## Structure
- `index.html` — page markup (all sections)
- `css/style.css` — all styling
- `js/script-1.js` … `js/script-6.js` — page scripts, loaded in order
  (booking/owner console, 3D tour + snow, scroll film, gallery, pitch mode)
- `assets/` — photos, hotel film (`hotel-film.mp4`), Three.js library

## Run it
Open `index.html` in a browser, or serve the folder:
`python3 -m http.server 8000` then visit http://localhost:8000
(Serving is recommended so the scroll film and 3D tour load smoothly.)

Fonts load from Google Fonts; everything else is local.
