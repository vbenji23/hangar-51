# Hangar 51 — boîte à outils cyber avec assistant IA

Un hangar informatique à visiter dans le navigateur. Chaque salle est un atelier d'outils de cybersécurité, et **Atlas**, l'assistant IA du hangar, te suit de salle en salle : il lit le résultat que tu viens d'obtenir et t'explique quoi en faire.

Tout tourne côté navigateur (HTML/CSS/JavaScript, aucune dépendance) : les fichiers et textes analysés ne quittent pas ta machine.

## Les salles

| Salle | Outils |
|---|---|
| 01 · Salle des serveurs | Calculateur IPv4/CIDR et découpage en sous-réseaux, annuaire des ports, constructeur de commandes nmap |
| 02 · Labo de chimie | Chaîne de « réactifs » (Base64, Base32, hex, URL, binaire, Gzip, Morse, ROT, XOR, entités HTML…), réaction automatique qui détecte les couches d'encodage, recettes mémorisées |
| 03 · Rétro-ingénierie | Identification par magic bytes, MD5/SHA-1/SHA-256, entropie globale et par bloc, chaînes suspectes, hexdump |
| 04 · Salle crypto | Empreintes, identification de hash, César (force brute) et Vigenère, analyse de fréquences, résistance d'un mot de passe |
| 05 · Salle web | Décodeur JWT avec points d'attention, audit des en-têtes HTTP et des cookies, dissection d'URL |
| 06 · Salle OSINT | Dorks Google pour un domaine, pivots (crt.sh, Wayback, Shodan…), métadonnées EXIF et GPS, audit de son propre pseudo |
| 07 · Centre SOC | Analyse de journaux sshd et Apache/Nginx : force brute, connexion réussie après force brute, injections SQL, XSS, LFI, webshells, scanners ; alertes par gravité, IP les plus actives, activité par heure, commandes de blocage |
| 08 · Atelier DevSecOps | Détection de secrets dans le code (clés AWS, GitHub, Stripe, clés privées, mots de passe en dur, chaînes à forte entropie) avec valeurs masquées, audit de Dockerfile noté sur 100 |
| 09 · Salle courrier | Analyse d'en-têtes de mail (SPF, DKIM, DMARC, trajet Received, Reply-To, usurpation du nom affiché) avec verdict ; analyse de lien suspect sans le visiter (typosquatting, punycode, sous-domaines trompeurs, raccourcisseurs) |
| 10 · Salle Windows | Encyclopédie des Event ID (Security, System, Sysmon, PowerShell, Defender) et types de logon ; décodeur de PowerShell obfusqué (-EncodedCommand, FromBase64String, [char], concaténations) avec extraction d'IOC |
| 11 · Salle des vulnérabilités | Calculateur CVSS 3.1 (boutons, import de vecteur, exemples de failles typiques), OWASP Top 10 2021 avec exemples et parades, CWE courantes |
| 12 · Labo de détection | Testeur de règles YARA dans le navigateur (chaînes texte/hex/regex, modificateurs, conditions) sur un fichier ou du texte, avec échantillon fictif ; testeur de regex avec surlignage, groupes et bibliothèque de motifs (IP, hash, CVE, clés…) |
| 13 · Salle des certificats | Décodeur de certificats X.509 (PEM ou DER) : sujet, émetteur, SAN, dates, clé, extensions, empreintes, avec diagnostic (expiration, durée, auto-signé, algorithmes faibles, CN hors SAN, joker) ; analyse de suites de chiffrement TLS |
| 14 · Labo de stéganographie | Plans de bits par canal, extraction LSB, détection de données collées après la fin d'un PNG/JPEG, et outil pour cacher un message dans une image PNG ; image de démonstration avec deux secrets |

## Architecture

Le hangar est organisé en quatre ailes autour d'un Quartier général :

- **Aile Nord — Laboratoires d'analyse** : chimie, rétro-ingénierie, crypto, stéganographie
- **Aile Ouest — Infrastructure** : serveurs, certificats, Windows
- **Aile Est — Applications** : web, DevSecOps, vulnérabilités
- **Aile Sud — Renseignement et défense** : OSINT, courrier, SOC, détection
- **Quartier général** : le journal de bord et le poste d'Atlas

## Journal de bord

La mémoire des aventures du hangar, gardée dans le navigateur :

- **Récits d'aventure** : tes comptes rendus de session, avec étiquettes ; le bouton ✨ prépare un brouillon à partir de la chronologie.
- **Chronologie** automatique : salles visitées, résultats obtenus, questions à Atlas, succès, filtrable par type.
- **Résultats épinglés** avec tes notes.
- **Succès** à débloquer (extraire un message caché, démasquer un phishing, noter une faille critique…).
- Export complet en Markdown.

## Dans tout le hangar

- **Recherche rapide** : `Ctrl K` (ou `/`) pour aller directement à n'importe quel outil.
- **📌 Épingler** : garde un résultat dans le journal de bord.
- **Liens directs** : chaque outil a son adresse, par exemple `#web-jwt` ou `#crypto-pwd`.
- **Bouton Copier** sur chaque sortie.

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

Avec Ollama ou une API, la réponse s'affiche au fil de l'eau. Atlas connaît la salle où tu te trouves et, quand tu cliques sur « Demander à Atlas », le dernier résultat affiché.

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
