# Régénère sw.js (liste des fichiers mis en cache et numéro de version) à partir d'index.html.
# À lancer après chaque changement de version : python3 scripts/maj-sw.py
import re, pathlib
racine = pathlib.Path(__file__).resolve().parent.parent
s = (racine / 'index.html').read_text()
v = re.search(r'\?v=(\d+)', s).group(1)
fichiers = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'] + re.findall(r'(?:src|href)="((?:js|css)/[^"?]+)', s) + sorted('fonts/' + f.name for f in (racine / 'fonts').glob('*.woff2')) + sorted('img/' + f.name for f in (racine / 'img').glob('*.jpg'))
sw = (racine / 'sw.js').read_text()
sw = re.sub(r"const CACHE = '[^']+';", f"const CACHE = 'hangar51-v{v}';", sw)
sw = re.sub(r"const FICHIERS = \[.*?\];", f"const FICHIERS = {fichiers!r};", sw, flags=re.S)
(racine / 'sw.js').write_text(sw)
print(f'sw.js : version {v}, {len(fichiers)} fichiers')
