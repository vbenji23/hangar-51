# Hangar 51 — boîte à outils cyber avec assistant IA

Un hangar informatique à visiter dans le navigateur. Chaque salle est un atelier d'outils de cybersécurité, et **Atlas**, l'assistant IA du hangar, te suit de salle en salle : il lit le résultat que tu viens d'obtenir et t'explique quoi en faire.

Tout tourne côté navigateur (HTML/CSS/JavaScript, aucune dépendance) : les fichiers et textes analysés ne quittent pas ta machine.

## Les salles

| Salle | Outils |
|---|---|
| 01 · Salle des serveurs | Calculateur IPv4/CIDR et découpage en sous-réseaux, annuaire des ports, constructeur de commandes nmap |
| 02 · Labo de chimie | Chaîne de « réactifs » (Base64, hex, URL, binaire, ROT, XOR, entités HTML…) et réaction automatique qui détecte les couches d'encodage |
| 03 · Rétro-ingénierie | Identification par magic bytes, MD5/SHA-1/SHA-256, entropie globale et par bloc, chaînes suspectes, hexdump |
| 04 · Salle crypto | Empreintes, identification de hash, César (force brute) et Vigenère, analyse de fréquences, résistance d'un mot de passe |
| 05 · Salle web | Décodeur JWT avec points d'attention, audit des en-têtes HTTP et des cookies, dissection d'URL |
| 06 · Salle OSINT | Dorks Google pour un domaine, pivots (crt.sh, Wayback, Shodan…), métadonnées EXIF et GPS, audit de son propre pseudo |

## Atlas, l'assistant IA

Trois moteurs, à choisir avec le bouton ⚙ du panneau Atlas :

- **Hors ligne** (par défaut) : base de connaissances intégrée, sans réseau.
- **Ollama** (local) : un vrai modèle qui tourne sur ton PC.
  ```bash
  ollama pull llama3.1
  OLLAMA_ORIGINS=* ollama serve
  ```
  Puis URL `http://localhost:11434`, modèle `llama3.1`.
- **API compatible OpenAI** : URL, modèle et clé. La clé est stockée dans le `localStorage` de ton navigateur et n'est envoyée qu'à l'URL indiquée.

Atlas connaît la salle où tu te trouves et, quand tu cliques sur « Demander à Atlas », le dernier résultat affiché.

## Lancer

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

Ou en ligne via GitHub Pages (Settings → Pages → branche `main`, dossier `/`). site est en ligne sur https://vbenji23.github.io/hangar-51/

## Structure

```
index.html
css/style.css
js/core.js         utilitaires (encodages, entropie, onglets)
js/md5.js          MD5 (absent de WebCrypto)
js/rooms/*.js      une salle par fichier
js/atlas.js        assistant IA
js/app.js          plan du hangar et navigation
```

Ajouter une salle : créer `js/rooms/ma-salle.js` qui appelle `H.register('id', { num, name, tools, intro, render, kb })`, l'inclure dans `index.html` et l'ajouter au plan dans `js/app.js`.

## Cadre

Ces outils servent à apprendre et à auditer ce qui t'appartient, un labo, une plateforme d'entraînement ou un périmètre couvert par une autorisation écrite.

---
Benjamin Vincenti — Guardia Cyber School
