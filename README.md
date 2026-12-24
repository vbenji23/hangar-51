# Hangar 51 — boîte à outils cyber avec assistant IA

Un hangar informatique à visiter dans le navigateur. Chaque salle est un atelier d'outils de cybersécurité, et **Atlas**, l'assistant IA du hangar, te suit de salle en salle : il lit le résultat que tu viens d'obtenir et t'explique quoi en faire.

Tout tourne côté navigateur (HTML/CSS/JavaScript, aucune dépendance) : les fichiers et textes analysés ne quittent pas ta machine.

## Les salles

| Aile | Salle | Outils |
|---|---|---|
| Nord · Analyse | 02 · Labo de chimie | Encodages en chaîne (Base64, Base32, hex, URL, binaire, Gzip, Morse, ROT, XOR…), réaction automatique, recettes |
| | 03 · Rétro-ingénierie | Magic bytes, empreintes, entropie par bloc, chaînes suspectes, hexdump |
| | 04 · Salle crypto | Empreintes, identification de hash, César/Vigenère, fréquences, robustesse d'un mot de passe |
| | 14 · Labo de stéganographie | Plans de bits, extraction LSB, données après la fin du fichier, cacher un message |
| | 18 · Salle forensic | Frise chronologique multi-sources (syslog, Nginx, ISO, Unix…), événements suspects, dates de fichiers |
| | 19 · Labo du hasard | Générateur de mots et phrases de passe, tests d'aléa (inspirés du NIST SP 800-22) |
| Ouest · Infrastructure | 01 · Salle des serveurs | Sous-réseaux, ports, constructeur nmap |
| | 15 · Salle réseau | Lecture de captures PCAP/PCAPNG : protocoles, conversations, DNS, HTTP, SNI, identifiants en clair, scans |
| | 16 · Salle Linux | Audit de sshd_config, binaires SUID, sudoers, /etc/passwd, crontab |
| | 10 · Salle Windows | Event ID, types de logon, décodeur PowerShell |
| | 17 · Salle cloud | Audit de politiques IAM (utilisateur, bucket S3) et de Terraform |
| | 13 · Salle des certificats | Décodeur X.509 avec diagnostic, suites TLS |
| Est · Applications | 05 · Salle web | JWT, en-têtes HTTP, dissection d'URL |
| | 21 · Salle API | Audit de spécification OpenAPI/Swagger (YAML ou JSON) : routes publiques, IDOR, SSRF, affectation de masse, fuites |
| | 20 · Salle des dépendances | npm, PyPI, Composer, Go : vulnérabilités connues via OSV.dev |
| | 08 · Atelier DevSecOps | Secrets dans le code, audit de Dockerfile |
| | 11 · Salle des vulnérabilités | CVSS 3.1, OWASP Top 10, CWE |
| Sud · Renseignement et défense | 06 · Salle OSINT | Dorks, pivots, EXIF, audit de son propre pseudo |
| | 09 · Salle courrier | En-têtes de mail (SPF/DKIM/DMARC), liens suspects |
| | 22 · Salle vie privée | Empreinte du navigateur, fuite WebRTC, conseils |
| | 07 · Centre SOC | Analyse de journaux SSH et web |
| | 12 · Labo de détection | Règles YARA, testeur de regex |
| | 23 · Salle de crise | Exercices de réponse à incident minutés avec retour d'expérience |
| Formation | 24 · Salle de cours | Quiz par thème, parcours guidés qui se cochent tout seuls |

## Extérieur

En haut du hall, l'extérieur du hangar vit : un avion atterrit sur la piste, un camion passe la barrière du poste de garde et s'arrête devant les portes, une voiture se gare sur le parking, le radar de la tour de contrôle tourne. Le ciel suit l'heure réelle (aube, jour, crépuscule, nuit, avec le soleil ou la lune qui se déplace) et la météo change chaque jour (dégagé, nuageux, pluie, brouillard, neige en hiver). La tour de contrôle ouvre Atlas, les portes mènent au plan, le poste de garde à la Régie, et la station météo fait changer le temps.

## Ambiance

- **Haut-parleur** : annonces dans le hall (accueil selon l'heure et la météo, notes de service, livraisons, pauses), précédées d'un carillon.
- **Événements** : une alerte fait clignoter une salle et le gardien accourt, une livraison arrive au quai, la pause café est annoncée.
- **Horloge murale** à l'heure réelle au plafond du hangar.
- **Sons d'ambiance** générés dans le navigateur (ventilation, bips des serveurs, pluie, vent, carillon, alarme), coupés par défaut : bouton 🔈 en haut de page.
- **La nuit**, des projecteurs balaient le ciel ; des avions atterrissent et décollent.
- **Décorations de saison** : guirlandes, sapin et bannière pendant les fêtes de fin d'année, citrouilles à Halloween, feu d'artifice le 14 juillet au soir.

Tout se règle dans la Régie (sons, volume, annonces, vie du hangar).

## Vie du hangar

Le hall est habité : des techniciens circulent dans les couloirs entre les ailes, avec un chariot élévateur, un robot de nettoyage et un drone ; la nuit, un gardien fait sa ronde avec sa lampe torche. Ils s'arrêtent parfois devant une salle et lancent une réplique. Chaque salle a son intérieur animé (baies de serveurs, paillasses, mur d'écrans, tableau d'enquête, gyrophare, tapis roulant…) avec quelqu'un au travail. La vie du hangar se coupe dans la Régie et s'arrête d'elle-même si le système demande moins d'animations.

## Quartier général

- **Journal de bord** : récits d'aventure, chronologie automatique, résultats épinglés, export Markdown.
- **Missions** : quatre affaires fictives qui font traverser plusieurs salles ; chaque réponse se trouve avec les outils et leurs exemples.
- **Salle des trophées** : 26 succès à débloquer et un grade.
- **Régie** : sauvegarde et restauration de toutes les données du hangar (fichier JSON), thème jour/nuit, remise à zéro.

## Architecture

Cinq ailes autour d'un Quartier général : Nord (analyse), Ouest (infrastructure), Est (applications), Sud (renseignement et défense) et Formation. Chaque aile a sa couleur, chaque salle son icône et sa bannière d'ambiance ; la façade du hangar passe en version jour ou nuit.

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

## Quai de chargement et Foyer

- **Quai de chargement** : toutes les 30 minutes (à l'heure pile et à la demie), un camion livre un colis pour chacune des 24 salles. On ouvre chaque colis puis on le livre à la bonne salle, où il apparaît dans la liste « colis reçus ». Deux ou trois colis piégés se glissent dans chaque livraison (clé USB trouvée, câble douteux…). Il faut les **signaler au SOC** au lieu de les ouvrir. Succès associés : Facteur, Vigilant, Logisticien.
- **Le Foyer** : la salle commune où chacun peut laisser un message sur le mur. Tant que `js/config.js` est vide, les messages restent dans le navigateur (mode local). Une fois relié à Google, le mur est partagé entre tous les visiteurs et le propriétaire reçoit **un e-mail pour chaque nouveau message**.

### Relier le Foyer à Google (5 minutes)

1. Ouvrir la feuille Google « Hangar 51 — Foyer (messages) » puis aller dans **Extensions → Apps Script**.
2. Coller le contenu de `google-apps-script/Foyer.gs` et enregistrer.
3. **Déployer → Nouveau déploiement → Application Web** avec les réglages *Exécuter en tant que : moi* et *Accès : Tout le monde*. Cliquer sur **Autoriser** pour accepter les droits (feuille + e-mail).
4. Copier l'URL `https://script.google.com/macros/s/…/exec` dans `js/config.js` (`foyerUrl`).

Pour modérer, il suffit de cocher la colonne « Masqué » dans la feuille.

## Annexes

- **Le toit** : héliport (un hélicoptère se pose au début de chaque heure), panneaux solaires dont la production dépend de l'heure et de la météo, antennes qui captent les annonces du haut-parleur, télescope qui pointe une constellation la nuit.
- **Le garage** : la flotte du hangar (camion H51 Express, chariot élévateur, voiture de patrouille, drone). Chaque véhicule s'use avec le temps. L'entretien affiche une leçon de sécurité : télématique, codes radio, attaque par relais sur les clés sans contact, leurrage GPS.
- **La cafétéria** : machine à café (une astuce tirée d'une salle à chaque café), menu du jour, et la borne d'arcade **Hameçon Express** (60 secondes pour trier les vraies adresses web et les pièges, avec l'explication de chaque erreur).

## Sous-sol (niveau -1)

Toutes les deux heures, une panne se déclare dans l'un des trois lieux. Le haut-parleur l'annonce et la tuile clignote en rouge sur le plan.

- **Data center** : 24 baies, 4 climatiseurs, une carte thermique en direct et le PUE. Panne : surchauffe. Il faut lire la carte pour trouver le climatiseur en panne.
- **Groupe électrogène** : onduleurs, groupe diesel et test mensuel. Panne : coupure de courant. Il faut remettre la procédure de secours dans l'ordre avant que les batteries soient vides.
- **Salle des archives** : la règle 3-2-1 et les archives du journal de bord. Panne : attaque par rançongiciel. Il faut choisir la bonne sauvegarde à restaurer.

## Quêtes et badge d'employé

- **Quêtes de la semaine** : chaque lundi, trois défis tirés au sort (livrer des colis, réparer des pannes, marquer des points à l'arcade, boire des cafés, poser des questions à Atlas…). Chaque quête accomplie rapporte 40 points d'expérience.
- **Badge d'employé** : une carte d'accès avec avatar à composer (casque, tenue, peau, accessoire), service, matricule et grade. Le badge se télécharge en image PNG. Le grade (de Stagiaire à Légende du hangar) monte avec les succès, les quêtes, les pannes réparées et les salles visitées.

## Atelier, bureau du directeur et nuit vivante

- **L'atelier** (annexes) : trois montages à assembler par glisser-déposer (ou clic) : un serveur Raspberry Pi, une station radio SDR et une station météo ESP32. Le bac contient des pièces pièges. Chaque pièce posée explique son rôle, et chaque montage réussi rejoint la vitrine du hall.
- **Le bureau du directeur** (Quartier général) : une salle secrète qui ne s'ouvre qu'au grade Expert. Quatre dossiers confidentiels donnent chacun un chiffre du coffre, et le dernier est chiffré en César. Le coffre contient l'énigme de mi-parcours et la clé du directeur.
- **La nuit vivante** : de 20h à 6h30, ou quand la Régie force la nuit, le hangar passe en veille. Les zones s'allument à tour de rôle, le garde fait sa ronde à la lampe torche, et des événements rares arrivent : un chat noir à caresser, un néon qui grésille, une livraison spéciale au quai.

### Haut-parleur et horloge

Le haut-parleur est relié à l'horloge du hangar et affiche en permanence le moment de la journée et l'heure : Matin (6h-11h), Pleine journée (11h-14h), Après-midi (14h-18h), Soir (18h-22h) ou Nuit (22h-6h). À chaque changement de moment, il fait une annonce (« Il est 14 heures. Bon après-midi : le hangar passe en mode après-midi… »), puis il sonne à chaque heure pile. Ses messages changent selon le moment de la journée.

## Atelier réparation

Un établi où l'on répare un ordinateur portable comme en vrai. Chaque ticket commence par un **diagnostic** : on lance des examens (rapport de batterie, températures, SMART du disque, multimètre…), puis on choisit la cause. Ensuite on répare : on choisit un outil ou une pièce et on clique sur l'endroit de la machine où l'utiliser. Un mode guidé indique l'étape suivante. Chaque réparation donne une facture, une caisse et une réputation. Six tickets clients :

| Ticket | Ce qu'il faut faire |
|---|---|
| 🔋 Batterie gonflée | Retirer la batterie usée sans la percer, choisir la bonne batterie de remplacement (tension, référence) |
| 🔥 Surchauffe | Sortir et souffler le ventilateur, démonter le radiateur, nettoyer et remettre de la pâte thermique, resserrer en croix |
| 🐢 PC lent | Sauvegarder les données du client, passer de 4 à 16 Go de RAM, remplacer le disque dur par un SSD compatible |
| ⏰ Heure perdue et Wi-Fi faible | Changer la pile du BIOS (CR2032), reclipser le câble d'antenne Wi-Fi |
| ☕ Café renversé | Ouvrir le connecteur ZIF, nettoyer la carte à l'alcool, changer le clavier (AZERTY, pas QWERTY) |
| 🔌 Ne charge plus | Prouver au multimètre que seul le chargeur est en cause et le remplacer sans rien démonter |

Le démontage et le remontage suivent les règles d'atelier : arrêt complet, bracelet antistatique, 8 vis rangées sur le tapis aimanté (une vis longue dans un trou court perce le châssis), ouverture au plastique, batterie déconnectée en premier et reconnectée en dernier. Chaque erreur est expliquée, et la réparation est notée de 1 à 3 étoiles.

## Météo réelle, visite guidée et plan

- **Météo réelle** : le vent (manche à air, vitesse des nuages, inclinaison de la pluie, sifflement sur la tôle), les orages (ciel sombre, éclairs et tonnerre), les flaques après la pluie, le brouillard qui dérive, les étoiles filantes les nuits claires et la lumière du hall qui change avec le moment de la journée. Le ciel, la pluie, la neige, l'aube et le crépuscule suivent la vraie météo et les vrais horaires du soleil d'une ville. Ces données viennent d'[Open-Meteo](https://open-meteo.com), un service gratuit et sans clé. La ville par défaut est Paris, et on peut la changer dans la Régie. Sans connexion, le hangar reprend sa météo simulée.
- **Visite guidée** : huit étapes qui présentent le hangar, l'extérieur, le haut-parleur, les ailes, le QG, le quai, les annexes, le sous-sol et Atlas. Elle se lance seule à la première visite, puis avec le bouton « Visite guidée » du hall. Les flèches du clavier et Échap fonctionnent aussi.
- **Plan du hall** : une mini-carte des zones, sur le côté de l'écran (ou en bas sur mobile), pour sauter d'une zone à l'autre. Elle affiche aussi le nombre de colis en attente et les pannes du sous-sol.

## PC Sécurité et alerte intrusion

Un poste de vidéosurveillance dans le Quartier général. Lors d'une intrusion (exercice à la demande, ou alerte réelle au plus une fois toutes les trois heures, avec le hangar qui passe en rouge), on croise trois sources :

- **Caméras** : six écrans, dont un en panne ;
- **Journal des lecteurs de badges et planning du personnel** : qui est présent, qui est en congés ;
- **Alertes réseau** : un Raspberry Pi inconnu branché sur un switch.

Il faut trouver le badge cloné, la position de l'intrus et la bonne première réaction. Chaque incident est généré aléatoirement mais reste cohérent, avec ses fausses pistes. Le bilan explique les indices décisifs.

## Application installable et tableau d'affichage

- **Installable et hors ligne** : le hangar est une application web installable (manifeste et service worker). Le bouton « 📲 Installer » apparaît en haut quand le navigateur le permet (Chrome, Edge, Android). Une fois visité, il fonctionne même sans connexion. La météo réelle, le Foyer et Ollama restent en direct. Après chaque changement de version, `python3 scripts/maj-sw.py` met à jour la liste des fichiers en cache.
- **Tableau d'affichage** : sous le haut-parleur, un tableau à palettes comme dans les gares affiche en direct la prochaine livraison, l'état du sous-sol, la météo, les quêtes et le grade, la caisse de l'atelier et le moment de la journée. Les lettres tournent quand une info change, et un clic sur une ligne mène à la zone.

### Intérieur du hall

- **Allées peintes au sol** entre les zones, avec leur nom (allée A vers les ailes, allée D vers le quai, escalier vers le sous-sol).
- **Halos de lumière** au-dessus de chaque zone, dont la teinte suit le moment de la journée.
- **Panneaux de sortie de secours** lumineux et **extincteurs** le long des murs.
- **Trois décors** qui comblent les espaces libres : le local technique (baies qui clignotent, armoire de brassage), l'open space des développeurs (écrans où défile du code, fontaine à eau) et l'amphithéâtre de l'aile formation.
- Chaque salle a un **liseré de lumière sous la porte** et affiche « ENTRER → » au survol.

## Boutique et Hangar FM

- **La boutique** (annexes) : chaque colis livré, colis piégé repéré, panne réparée, intrus arrêté, quête accomplie et réparation facturée remplit un porte-monnaie. On le dépense en décorations qui apparaissent dans le hangar : plantes, posters rétro, tapis rouge devant le QG, camion à flammes, enseigne néon « OPEN 24/7 », aquarium, chat du hangar qui se promène le jour, boule à facettes, et un feu d'artifice à tirer quand on veut. Chaque décoration peut être masquée ou réaffichée.
- **Hangar FM** (bouton 📻) : trois stations (Lo-fi du quai, Synthwave de la piste, 8 bits du sous-sol). La musique est composée en direct par le navigateur avec Web Audio : accords, basse, batterie et mélodie générés au hasard. Elle ne se répète jamais et ne pose aucun problème de droits d'auteur.

## Surprises

- **Calendrier de l'Avent** (du 1er au 24 décembre) : 24 cases à ouvrir, chacune avec une astuce de cybersécurité et une prime pour la boutique. Le reste de l'année, c'est un **cadeau du jour**.
- **Borne d'arcade « Pare-feu »** (cafétéria) : en 45 secondes, autoriser ou bloquer des paquets selon les règles d'un pare-feu en liste blanche (HTTPS, DNS interne, SMTP, SSH par VPN). Les pièges classiques sont tous là : SMB 445, RDP 3389, MySQL ou Telnet exposés sur Internet.
- **Carte postale** : le bouton « 📸 Carte postale » du hall enregistre une image du hangar tel qu'il est à cet instant (heure, météo, décorations), avec la date.
- **Nouvelles décorations** : guirlandes lumineuses et robot aspirateur.

## Événements, coupure de courant et code secret

- **Événements surprises** : de temps en temps, une situation tirée de la vie réelle s'affiche dans le hall, et il faut choisir la bonne réaction. Il y a 12 situations : talonnage à une porte badgée, faux support Microsoft, arnaque au président, faux QR code, poste resté ouvert, mot de passe sur un post-it, pièce jointe `.pdf.exe`, faux Wi-Fi, collègue qui demande ton mot de passe, fatigue MFA, fausse mise à jour, clé USB « Salaires ». Chaque bonne réaction rapporte 15 € et chaque choix est expliqué.
- **Coupure de courant** : quand le groupe électrogène du sous-sol tombe en panne, le hall plonge dans le noir. Seuls l'éclairage de secours, les panneaux de sortie et le sous-sol restent visibles, et on avance avec une lampe torche qui suit la souris (ou le doigt).
- **Code secret** : il y en a un. Indice : c'est un très vieux code de jeu vidéo.

## Pneumatique, conduits et transitions

- **Le pneumatique** (annexes) : chaque jour, trois capsules arrivent avec un message codé. Huit types de codes sont possibles : César, ROT13, Base64, hexadécimal, binaire, morse, texte à l'envers et Atbash. Un indice renvoie vers le bon outil du hangar, et chaque message décodé rapporte 10 €.
- **Les conduits d'aération** (annexes) : un labyrinthe généré au hasard, à parcourir dans le noir avec une lampe. Il faut ramasser trois badges perdus, éviter les ventilateurs et rejoindre la salle des serveurs, au clavier ou avec les flèches à l'écran.
- **Transitions** : des portes coulissantes s'ouvrent quand on entre dans une salle, et un ascenseur avec son indicateur d'étage (0 → -1) mène au sous-sol.
- **Nouvel An** : un compte à rebours sur le tableau d'affichage à partir du 25 décembre. Le 1er janvier à minuit, des feux d'artifice et des vœux au haut-parleur.

## Classement, réactions et serre

- **Classement des agents** (QG) : un top 10 partagé entre tous les visiteurs, par catégorie (expérience, colis, arcade, réparations, intrus, capsules). La publication est volontaire : seuls le pseudo et les compteurs sont envoyés.
- **Réactions au Foyer** : 👍 🔥 😂 ❤️ sous chaque post-it, une seule fois par personne.
- **La serre du toit** (annexes) : six bacs, six graines (du radis en 2 h au tournesol en 12 h). Une plante ne pousse que si sa terre est humide : un arrosage tient 4 heures, et elle continue de pousser site fermé. La vraie pluie arrose la serre toute seule, et les récoltes se vendent à la cafétéria.

Le classement et les réactions passent par le même script Google que le Foyer (version 2). Pour l'activer, colle le nouveau `google-apps-script/Foyer.gs` à la place de l'ancien, enregistre, puis **Déployer → Gérer les déploiements → ✏️ → Version : Nouvelle version → Déployer**. L'URL `/exec` ne change pas.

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
js/core.js         utilitaires (encodages, entropie, onglets, carnet)
js/decor.js        icônes, façade, quai, thème jour/nuit
js/interior.js     intérieurs animés des salles
js/exterior.js     extérieur : piste, route, parking, tour, ciel, météo et saisons
js/ambiance.js     sons, haut-parleur, événements du hall, horloge murale
js/life.js         personnages et véhicules dans les couloirs
js/md5.js          MD5 (absent de WebCrypto)
js/rooms/*.js      une salle par fichier
js/qg/*.js         journal de bord, missions, trophées et régie
js/atlas.js        assistant IA
js/app.js          plan du hangar, navigation, recherche
```

Ajouter une salle : créer `js/rooms/ma-salle.js` qui appelle `H.register('id', { num, name, tools, intro, render, kb })`, l'inclure dans `index.html`, l'ajouter à une aile dans `js/app.js` et lui dessiner une icône dans `js/decor.js`.

## Cadre

Ces outils servent à apprendre et à auditer ce qui t'appartient, un labo, une plateforme d'entraînement ou un périmètre couvert par une autorisation écrite.

---
Benjamin Vincenti — Guardia Cyber School

### Boutique v2 (Gégé)
- Gégé, le vendeur, commente ton porte-monnaie et annonce la **promo du jour** (−30 % sur une décoration, la même pour tout le monde).
- Rayons **Intérieur / Extérieur** : 16 décorations, dont 5 nouvelles (grande horloge, distributeur de boissons cliquable, drapeau H51 sur le toit, projecteurs de nuit, canon à neige). Revente à moitié prix.
- **Améliorations** qui rapportent : chariot élévateur, caisse enregistreuse pro, outillage, radar, tirelire à intérêts quotidiens.
- **Caisses mystère** (25 €) : 12 figurines à collectionner (communes, rares, légendaires), doublons rachetés 10 €.
- Historique des achats, filtre « ce que je peux m'offrir », ligne Boutique sur le tableau des départs, 5 nouveaux succès.

### Nouveautés v34
- **🧠 La borne quiz** (annexes) : 5 questions de cybersécurité par jour, les mêmes pour tous, 10 € par bonne réponse, série de jours d'affilée.
- **🔌 La baie de brassage** (sous-sol) : relier le panneau de brassage au switch en respectant les VLAN. 4 niveaux, dont un sans plan et un avec un équipement non inventorié à ne pas brancher.
- **🚁 Le drone livreur** : il traverse le ciel au-dessus du hangar ; clique dessus pour l'attraper (+5 €, 5 fois par jour).
- 6 nouveaux succès, 2 nouvelles quêtes, lignes Quiz et Boutique sur le tableau des départs.

### Nouveautés v35
- **🔤 Le mot du jour** : un mot cyber de 5 lettres à deviner en 6 essais (façon Wordle), +20 € s'il est trouvé, avec sa définition.
- **♻️ Point de collecte DEEE** : trier 10 objets dans 4 bacs (destruction sécurisée, déchets dangereux, réemploi, recyclage). Tout ce qui garde des données part à la destruction sécurisée.
- **✉️ La boîte aux lettres** : une lettre par jour d'un habitant du hangar (directeur, Gégé, le chat…), +5 €, et un classeur des lettres lues.
- 7 nouveaux succès, 2 nouvelles quêtes, lignes Courrier et Mot du jour sur le tableau des départs.

### Nouveautés v36
- **🧬 Laboratoires avancés** (nouvelle zone du hall) :
  - **Cellule Threat Intelligence** : extraction d'IOC (même défangés), analyse d'IP (plages privées, documentation, PTR…), analyse de domaines (typosquatting, punycode, entropie/DGA, extensions à risque), flux de menaces et fiches de groupes APT **fictifs** reliés à de vraies techniques MITRE ATT&CK.
  - **Laboratoire malware** : analyse statique (MD5/SHA-1/SHA-256, chaînes ASCII/UTF-16, en-tête PE et sections, entropie par bloc, mini-YARA). 4 échantillons **inertes** fabriqués octet par octet + dépôt de son propre fichier (jamais exécuté ni envoyé).
  - **Laboratoire réseau PCAP** : 3 captures d'entraînement façon Wireshark (tunnel DNS, beacon C2, scan de ports) avec filtres d'affichage, détail des couches, statistiques et enquête.
- **🛸 Drone de reconnaissance** : explore une salle en 20 s et rapporte matériaux, indice et parfois un fragment du plan secret.
- **🔨 Atelier de fabrication** : batterie et caméra thermique pour le drone, passe-partout du sous-sol, et objets pour personnaliser son poste de travail.
- **🕶️ Sous-sol secret (niveau -2)** : s'ouvre après 2 missions ou avec le passe-partout ; 4 défis avancés (encodages en couches, XOR, journal SSH, MD5 d'un PIN).
- 12 nouveaux succès, 2 nouvelles quêtes.

### Nouveautés v37
- **🔬 Laboratoire DFIR** : enquête sur un incident fictif (Valdorne) avec journaux Windows (4624, 4688, 4698, 1102, Sysmon), artefacts (Prefetch, $MFT, Amcache, historique), traces Linux (auth.log, .bash_history, crontab), chronologie à épingler et rapport final téléchargeable en Markdown.
- **☁️ Cloud Attack & Defense** : compte cloud simulé façon AWS (IAM, buckets S3, groupes de sécurité, CloudTrail) à auditer avec pièges, corrections proposées, puis reconstitution d'une attaque à partir des événements CloudTrail.
- **🏛️ Laboratoire Active Directory** : domaine H51.LOCAL simulé (annuaire, groupes imbriqués et chemin vers les Admins du domaine, Kerberos étape par étape, audit : Kerberoasting, AS-REP roasting, krbtgt, délégation non contrainte, mot de passe en description, GPO faible).
- 9 nouveaux succès, 1 nouvelle quête.

### Nouveautés v38 : la zone restreinte
- **🔐 Le bunker** : porte blindée à code secret (4 chiffres cachés dans d'autres lieux du hangar), puis salle de crise et exercice du plan de réponse à incident (NIST SP 800-61).
- **💠 Le cœur informatique** : le serveur central affiche l'état réel de toutes les installations ; il faut répartir sa puissance entre 5 systèmes dont les besoins changent chaque heure.
- **🕸️ Le laboratoire abandonné** : salle de 1989 à fouiller (objets cliquables, histoire de Creeper, Brain, du ver Morris et des IDS) et vieux terminal ECHO-OS pour déchiffrer echo.dat.
- **🛰️ Le centre de commandement** : carte interactive de toutes les installations par niveau, avec alertes, choses à faire, lieux verrouillés, salles visitées et fil d'activité.
- 7 nouveaux succès. Correction de deux succès en double (« explorateur », « archéologue »).

### Nouveautés v39 : systèmes interactifs
- **📹 Mur de caméras** : toutes les salles en direct (couleur, noir et blanc, vision nocturne, thermique), agrandissement, mouvement détecté pendant une intrusion, « pas de signal » si les caméras sont en panne.
- **📢 Interphone général** : annonce affichée en bandeau dans toutes les pages, avec carillon et lecture à voix haute (synthèse vocale du navigateur).
- **🛗 Ascenseur** : du toit (+1) au bunker (-3), avec lecteur de badge et cabine animée ; hors service s'il tombe en panne.
- **🔑 Badge personnel** : autorisations d'accès (surface, toit, -1, direction, -2, -3) affichées sur le badge et vérifiées par l'ascenseur.
- **⚡ Tableau électrique** : 6 circuits à 32 A, pics de charge toutes les 15 min, délestage et réarmement, groupe électrogène (préchauffage, démarrage, bascule, carburant) et onduleur quand le réseau tombe.
- **🌦️ Station météo** : météo réelle, automatique (évolue toutes les 20 min avec prévisions) ou manuelle (orage compris), et ambiance jour/nuit.
- **⌨️ Terminal central** : console qui pilote le hangar (status, goto, annonce, meteo, lumiere, radio, badge, pannes, courant…), historique et complétion ; touche ² pour l'ouvrir de n'importe où.
- **🔧 Maintenance** : 7 machines qui s'usent en temps réel et tombent en panne (ascenseur, caméras, clim, convoyeur, imprimante 3D, distributeur, onduleur), avec procédures d'intervention à choisir.
- 11 nouveaux succès.

### Nouveautés v40 : Atlas devient le cerveau du hangar
- **Avatar d'Atlas** : un hologramme flottant présent sur toutes les pages et au QG, avec des **émotions simulées** (calme, enthousiaste, inquiet, sérieux, en alerte) selon l'état du hangar.
- **Surveillance** : Atlas détecte les pannes, intrusions, disjoncteurs, colis en attente et plantes assoiffées, prévient et propose d'aller sur place ; il « apparaît » dans les salles avec une remarque adaptée et ses souvenirs.
- **Missions urgentes surprises** (10 minutes, +20 €).
- **Personnalités** : instructeur, analyste SOC, enquêteur, technicien, directeur. **Mode vocal** : micro (reconnaissance vocale) et lecture des réponses.
- **Le bureau d'Atlas** : analyse du journal (compétences par domaine, points forts, lacunes), mémoire (missions, erreurs), cours adaptés au niveau, examens personnalisés, répartition des tâches dans l'équipe, labo expérimental, recommandations de directeur, rapport d'activité en PDF.
- **L'équipe du hangar** : 9 employés fictifs avec métier, personnalité, spécialité et horaires, qui se déplacent dans les installations.
- **Robot R-51** : se promène dans le hall, inspecte les machines et fait de la maintenance préventive.
- **Le personnage mystérieux ◐** : 7 messages cachés dans le hangar, et une identité à découvrir.
- **Les archives historiques** : 11 grandes cyberattaques réelles (Morris, ILOVEYOU, Slammer, Stuxnet, Target, WannaCry, NotPetya, Equifax, SolarWinds, Colonial Pipeline, Log4Shell).
- Correction : les pages dont le nom contient un tiret s'ouvrent correctement.

### Nouveautés v41 : infrastructure et gestion
- **Supervision technique** : mur de tuiles vert/orange/rouge rafraîchi toutes les 10 s (serveurs, refroidissement, énergie, incidents, maintenance, entrepôt, accès, budget, quai, sous-sol).
- **Gestion des serveurs** : 12 serveurs avec charge, température, état et historique ; redémarrer, migrer la charge, maintenance, arrêt.
- **Centre de refroidissement** : 3 unités de clim, consigne, ventilation, carte thermique des baies, PUE.
- **Centrale énergétique** : consommation sur 24 h (informatique, froid, autres), coût et PUE.
- **Entrepôt logistique** : 12 références de pièces ; chaque réparation consomme une pièce, commandes livrées en 3 min et payées sur le budget.
- **Centre des accès** : matrice des autorisations à auditer (moindre privilège), badges visiteurs, journal des lecteurs de badge.
- **Salle de briefing** : bulletin quotidien d'Atlas, lu à voix haute.
- **Centre des incidents** : incidents numérotés (INC-AAAA-NNNN), priorité P1–P4, responsable, statut, historique ; ouverts et résolus automatiquement par la supervision.
- **Salle de planification**, **gestion du personnel** (rôles, équipes, horaires, couverture du SOC), **bureau des projets** (kanban) et **direction financière** (budget mensuel fictif, investissements qui améliorent le hangar).


### Nouveautés v43 : le Cabinet pro

Une nouvelle aile au bas du hall regroupe 16 outils professionnels (fichiers `js/qg/pro-docs.js` et `js/qg/pro-tech.js`). Tout tourne dans le navigateur et reste dans le `localStorage`.

- **CV Cyber** : formulaire, suggestions de compétences et de certifications, conseils d'Atlas, 3 styles, aperçu en direct, impression PDF et export HTML.
- **Rapport de pentest** : contexte, constats (vides, bibliothèque de 8 constats types, ou importés depuis le gestionnaire CVE), synthèse et plan de remédiation automatiques ; export Markdown, JSON, impression PDF.
- **Gestionnaire CVE** : 11 CVE célèbres réelles, ajout de CVE personnelles, statut, actifs concernés, priorité (CVSS, KEV, exposition), export CSV, liens NVD.
- **Calculateur CVSS 3.1** : formules officielles, lecture et écriture du vecteur, historique, 4 scénarios d'entraînement (10 € chacun).
- **Générateur YARA** : constructeur de règle, 3 modèles, test sur les échantillons inertes du labo malware et sur un fichier local.
- **MITRE Navigator** : 14 tactiques, 52 techniques (identifiants réels), calques Menace / Couverture / Écarts, chargement des groupes de la Threat Intel, export au format de calque ATT&CK Navigator.
- **Générateur Sigma** : sélections, modificateurs, condition, YAML ; test sur 12 événements Windows fictifs (vrais et faux positifs).
- **Analyseur de logs** : formats web combined et auth.log, statistiques, détections (force brute, connexion après force brute, scan, injection SQL, traversée, outils, erreurs 5xx, shell root).
- **Gestionnaire de preuves** : dossiers, empreinte SHA-256 calculée localement, vérification d'intégrité, chaîne de possession, registre Markdown.
- **Générateur PCA / PRA** : BIA (criticité, RTO, RPO), scénarios, règle 3-2-1, site de secours, écarts détectés, document complet.
- **Laboratoire conformité** : classement des mesures ISO 27001:2022, des activités NIST CSF 2.0, quiz RGPD, auto-évaluation de maturité (10 € par bonne réponse).
- **Diagrammes réseau** : éditeur SVG (équipements, liens, zones), 2 modèles, audit d'exposition, export SVG et PNG.
- **Coffre de mots de passe (démo)** : PBKDF2-SHA-256 600 000 itérations + AES-256-GCM via Web Crypto, générateur sans biais, entropie, mots de passe réutilisés.
- **Comparateur de configurations** : diff ligne à ligne côte à côte, audit sshd_config et Nginx, secrets en clair.
- **Générateur de procédures** : 6 modèles, étapes réordonnables, contrôle qualité, versions, export.
- **Portfolio professionnel** : rempli automatiquement avec tes niveaux, livrables, missions et succès ; page HTML autonome à télécharger.

24 nouveaux succès, une zone « Cabinet » dans la visite guidée et le centre de commandement, une ligne de gains dans la boutique.

### Nouveautés v44 : saisons, H51 OS et réseau du hangar

- **Calendrier des saisons** (`js/qg/saisons.js`, salle `#saisons` au QG) : la saison suit le vrai calendrier et change la décoration du hall (bandeau animé, liseré de couleur). Chaque saison a 4 missions qui avancent toutes seules avec le journal (30 € chacune) et un succès. Les événements ajoutent leurs propres missions et décorations : fêtes de fin d'année (la mission compte les cases du calendrier de l'Avent existant), Nouvel An, semaine des mots de passe, journée de la sauvegarde, poisson d'avril, 14 juillet, Cybermois, Halloween, et l'anniversaire de ton arrivée au hangar. Un aperçu permet de voir les autres saisons.
- **H51 OS** (`js/qg/h51os.js`, `#h51os`) : bureau avec fenêtres déplaçables, barre des tâches et menu. Explorateur de fichiers, terminal (ls, cd, cat, ps, kill, ping, scan, flux, install…), navigateur interne `h51://`, gestionnaire de tâches, centre de notifications, gestionnaire d'applications, messagerie avec Atlas, panneau de configuration. Applications à installer (bloc-notes, calculatrice hexadécimale, HexView, renifleur, démineur) et logiciels cachés à dénicher (Radar, Ombre). Trois systèmes de fichiers : session libre, mission « poste de la comptabilité » (fichier piégé, faux svchost, serveur de commande) et mission « archives de 1989 » (dossier verrouillé, page cachée). Un bouton « 🖥️ Ordinateur » dans chaque salle allume l'OS.
- **Réseau du hangar** (`js/qg/reseau-hangar.js`, `#reseau-hangar`) : 6 VLAN et sous-réseaux, 20 hôtes, pare-feu cœur avec règles modifiables (première règle qui correspond), testeur de flux, audit de segmentation, journal. Quatre incidents simulés (ver, scan depuis le Wi-Fi invités, appareil inconnu, déni de service), aussi spontanés, qui changent l'état du réseau, ouvrent un ticket au centre des incidents et se règlent en isolant, en corrigeant les règles ou en activant la protection. Le terminal et le navigateur de H51 OS lisent ce réseau.

### Nouveautés v45 : installations spéciales et Atlas Intelligence

Deux nouvelles ailes au bas du hall.

**Installations spéciales** (`js/qg/installations.js`) : centre de commandement naval (flotte fictive en mouvement sur une carte tactique, 5 situations de cybersécurité maritime), station satellite (4 satellites en orbite, fenêtres de contact avec les stations au sol, télémétrie, 4 incidents spatiaux), coffre-fort numérique (documents et archives du hangar chiffrés en AES-256-GCM, classés par mission, avec contrôle d'intégrité SHA-256), laboratoire robotique (modules et petit langage de programmation, 5 épreuves), centre de renseignement (graphe qui relie les entités vues par plusieurs sources du hangar, notes), centre de secours (urgences en cours, matériel de secours, 5 exercices d'urgence chronométrés).

**Atlas Intelligence** (`js/qg/atlas-systemes.js`) : Atlas Radar (carte animée des événements par zone), Atlas Predict (pannes et risques anticipés à partir de l'usure, des températures, de la fréquence des incidents, du réseau et des CVE), Atlas Translator (glossaire technique FR/EN/ES/DE hors ligne, explication de commandes, traduction complète par modèle IA), Atlas Voice Control (reconnaissance vocale du navigateur ou commandes tapées), Atlas Memory Core (projets, missions, personnes, événements, souvenirs), Atlas Laboratory (comparaison de modèles Ollama locaux : durée, jetons par seconde, note), Atlas Agents (SOC, DFIR, Red Team en laboratoire, OSINT, Dev, Teacher, puis plan d'action), Atlas Autopilot (prépare les rapports et propose ; toute action qui modifie le hangar attend ta validation).

### Nouveautés v46 : la vie quotidienne

Une aile « 🏡 Vie quotidienne » (`js/qg/vie.js`) : calendrier du hangar (événements des saisons, activité du journal, échéances de maintenance prévues par Atlas, rendez-vous), messagerie interne (Atlas et les employés échangent à partir de l'état réel du hangar ; tu peux leur écrire), journal météo (relevé toutes les 10 minutes, chronologie, températures si la météo réelle est active, changements d'ambiance), tableau des annonces (incidents graves, pannes, événements, nouveautés, tes post-it), salle de détente (ambiance sonore générée en direct, respiration carrée, minuteur de pause, serpent du réseau, dactylo cyber), photomaton (photo de la façade avec filtres, cadres, légende et autocollant, galerie de 12 photos), atelier de personnalisation (couleur d'accent, éclairage, enseigne lumineuse et décorations du hall, appliqués partout), livre d'or (signatures locales, export et fusion), centre de courrier (messages, demandes d'intervention qui se ferment quand le problème est réglé, récompenses) et chronique du hangar (gazette quotidienne rédigée à partir du journal).

### Nouveautés v47 : progression avancée

Une aile « 🏆 Progression » (`js/qg/progression.js`) : défis quotidiens (3 ou 4 tirés au sort chaque jour, validés par le journal, série de jours) et opérations hebdomadaires en 5 étapes à travers le hangar ; passe de saison (30 paliers, XP gagnée pendant la saison, euros, logiciels et titres) ; arbre technologique (3 branches, 11 technologies aux effets réels : 4e défi, relance, primes, bonus d'XP, logiciels, mode expert) ; compétences certifiées (9 domaines du Bureau d'Atlas, examen de 5 questions sans Atlas, certificat téléchargeable) ; collection de 20 logiciels fictifs avec raretés ; Hall of Fame (records face aux employés, titres, certifications) ; historique des records (suivi automatique) ; 11 grades secrets à conditions cachées ; mode expert (5 scénarios à réponses libres, chronométrés, Atlas masqué).

### Nouveautés v48 : le hangar vivant

Une aile « 🌐 Hangar vivant » (`js/qg/monde.js`) :
- **Le monde connecté** : 12 nœuds (météo, énergie, refroidissement, serveurs, réseau, SOC, renseignement, quai, équipe, Atlas, secours, finances) dont la santé est calculée à partir de l'état réel des modules, reliés par des liens d'influence. Un moteur surveille les vrais événements (orage, pannes de climatisation ou d'onduleur, incidents réseau, colis piégés, missions de H51 OS, tombée de la nuit) et propage leurs conséquences : messages des employés, notes au centre de renseignement, cascades tracées et animées.
- **L'écosystème autonome** : chaque minute, les employés présents travaillent selon leur métier, se déplacent, discutent entre eux ; les machines s'usent, Atlas recalcule les risques, le robot fait le ménage. Le hangar rattrape le temps passé pendant ton absence. En mode observation, ils signalent ; en mode autonome, le technicien répare les machines en panne et l'analyste SOC isole les machines compromises.
- **Le multivers cyber** : six portails vers six univers fictifs (banque, hôpital, aéroport, administration, usine, base militaire côté informatique de défense), chacun avec ses infrastructures, quatre incidents à décisions et trois jauges (disponibilité, sécurité, confiance).

### Nouveautés v49 : bâtiments techniques

Une aile « 🏭 Bâtiments techniques » (`js/qg/techniques.js`) qui reprend les 10 bâtiments demandés : sous-station électrique (schéma unifilaire 20 kV / 400 V, bascule d'arrivée après défaut, délestage, exercice de consignation), station de traitement des eaux (paramètres qui dérivent, dosages, ronde quotidienne, sécurisation de l'automate de dosage), centre de ventilation (CO₂ par zone selon l'occupation, débit et énergie, filtres pris à l'entrepôt, essai de désenfumage), centrale de secours (onduleurs, inverseur, groupes, cuve de fioul, essai mensuel en charge), centre de recyclage et de récupération (démontage sûr de 5 types d'appareils, effacement des données, matériaux envoyés à l'atelier et pièces à l'entrepôt), tunnel technique (itinéraire le plus court entre installations, ronde d'inspection quotidienne), centre anti-incendie (5 zones de détection, classes de feux, permis de feu) et station des ascenseurs (trois cabines, essais des freins, mode pompier, procédure de dégagement). Le quai de livraison et le garage existants y sont rattachés.

### Nouveautés v50 : installations scientifiques et de sécurité

**🔬 Installations scientifiques** (`js/qg/sciences.js`) : laboratoire de physique quantique (simulateur d'un qubit avec portes X, H, Z, S et défis, protocole BB84 avec détection d'un espion), centre de calcul (loi d'Amdahl, ordonnancement de tâches sur 4 nœuds), nanotechnologie (voyage dans les échelles, photolithographie), microscopie électronique (zoom jusqu'aux cellules d'une puce pour repérer un implant matériel), simulation climatique (modèle d'équilibre CO₂ / forçage / sensibilité, empreinte du data center et PUE), robotique médicale (bras télé-opéré avec latence, filtrage des commandes signées : rejeu, signature invalide, hors limites), analyse des matériaux (identifier six échantillons), biotechnologie fictive (séquence ADN, brin complémentaire, site EcoRI, stockage de données dans l'ADN), expérimentation énergétique (micro-réseau solaire, éolien et batteries sur 24 h selon la météo) et observatoire (phase de la Lune calculée, conditions, constellations).

**🛡️ Installations de sécurité** (`js/qg/securite-site.js`) : contrôle biométrique (seuil, FAR, FRR, EER, vie privée), gestion des badges (audit du parc, cycle de vie), surveillance périmétrique (8 secteurs, levée de doute), contrôle d'accès réseau (802.1X, MAB, VLAN, quarantaine), poste des visiteurs (ingénierie sociale, talonnage), salle des alarmes (priorités P1 à P4, traiter / escalader / acquitter), incidents physiques (procédures et main courante), salle de confinement (saisie d'une machine suspecte, vérification des hash), vérification des équipements (station blanche) et protection des données (classification, sauvegarde 3-2-1-1, RGPD).

### Nouveautés v51 : informatique avancée

Une aile « 🖥️ Installations informatiques avancées » (`js/qg/informatique.js`) : centre de virtualisation (3 hyperviseurs, migration à chaud, maintenance sans coupure, panne et haute disponibilité), ferme GPU (placement des travaux selon la VRAM, CPU contre GPU), salle de stockage magnétique (robot LTO, calcul du nombre de cartouches, rotation grand-père/père/fils), sauvegarde hors ligne (quels supports survivent à un rançongiciel, RPO et RTO), réplication (synchrone ou asynchrone selon la distance), conteneurs (replicas, auto-réparation, mise à jour progressive, Dockerfile à relire), systèmes embarqués (registre PORTB et opérations sur les bits, sécurité du firmware), tests de compatibilité (matrice systèmes × logiciels, versions sémantiques), compilation (chaîne de compilation, recompilation minimale avec make, build reproductible) et systèmes distribués (5 nœuds, quorum, élection de chef, partition réseau, théorème CAP).

### Nouveautés v52 : nouveaux laboratoires, salle de jeux et exploration

**🧬 Six laboratoires de plus** (`js/qg/labos2.js`), dans l'aile des laboratoires avancés : Mobile Forensics (extraction d'un téléphone : SMS, applications, réseau, localisation ; application espionne à identifier), ICS/SCADA (modèle de Purdue, registres Modbus et écriture illégitime), PKI (diagnostic de cinq certificats, émission d'un certificat), Code Security (cinq extraits à relire : injection SQL, XSS, traversée de répertoire, secret dans le code, hachage faible), IAM Academy (revue des accès, cycle de vie d'une identité) et Supply Chain (SBOM, typosquatting, versions vulnérables, script d'installation, fichier de verrouillage).

**🕹️ Salle de jeux cyber** (`js/qg/jeux.js`) : Terminal Challenge (un terminal Linux simulé et cinq drapeaux), Code Breaker (coffre à 4 chiffres et message de César du jour), Escape Room Cyber (trois salles en dix minutes), Cyber Arcade (Packet Defender, sur canvas), Memory Forensics (processus malveillants dans une image mémoire, vues pslist et pstree) et Duel contre Atlas (quiz en face à face, trois niveaux).

**🗺️ Exploration du hangar** (`js/qg/exploration.js`) : carte du monde extérieur (sites partenaires et expéditions en temps réel), arbre de compétences (six branches nourries par les succès), musée des découvertes, passages cachés (six secrets, dont une salle qui n'apparaît sur aucun plan), cycle de vie du hangar (cinq âges) et jumeau numérique (état du hangar en direct et scénarios « et si… ? »). Petits outils partagés dans `js/qg/kit.js`.

### Nouveautés v53 : installations de communication

Une aile « 📡 Installations de communication » (`js/qg/communications.js`) : station radio longue portée (propagation des ondes courtes selon l'heure, morse à écouter et décoder), communications cryptées (échange de Diffie-Hellman avec de petits nombres, détection d'un homme du milieu par les numéros de sécurité), transmission satellite (orbites LEO/MEO/GEO et latence, bilan de liaison), gestion des antennes (bonne antenne pour chaque mission, pointage d'une Yagi au signal), studio de diffusion (flash info sans rumeur ni deepfake, diffusé à l'interphone), traduction automatique (glossaire cyber anglais-français, faux amis), télécommunications (routage d'un appel selon les circuits libres, fraudes téléphoniques), réception des signaux (chute d'eau d'une radio logicielle, identification des émetteurs, brouilleur GPS certains jours), communications d'urgence (plan PACE, déroulé de la communication de crise) et centre de messagerie (tri d'une file de courriels selon SPF, DKIM et DMARC).

### Nouveautés v54 : installations de formation

Une aile « 🎓 Installations de formation » (`js/qg/formation.js`), en plus de la salle de cours existante : amphithéâtre (quatre cours en diapositives avec question de contrôle : OSI, chiffrement, identification et autorisation, chaîne d'attaque), salle d'examen (10 questions tirées de la banque du quiz, 10 minutes, note sur 20 et mention), formation des analystes (tri d'alertes : vrai positif, faux positif, plus d'informations), simulation d'entreprise (budget de sécurité d'une PME face à une année d'attaques), centre de certification (cinq parcours qui se valident dans plusieurs salles, certificat imprimable à ton nom), formation réseau (calcul de sous-réseaux et ports), laboratoire Linux (convertisseur chmod, exercices de droits, commandes), apprentissage du code (exercices JavaScript corrigés par des tests, exécutés dans un Web Worker arrêté au bout de 2 s), salle de conférences (talks de l'équipe et propositions) et évaluation des compétences (radar auto-évaluation contre résultats mesurés).

### Nouveautés v55 : installations logistiques

Une aile « 📦 Installations logistiques » (`js/qg/logistique.js`), reliée à l'entrepôt, au quai, à l'atelier réparation et au garage existants : centre d'inventaire (inventaire du parc comparé à un scan réseau, appareils inconnus et équipements à risque), réparation électronique (diagnostic au multimètre de trois pannes, code couleur des résistances, loi d'Ohm), stockage des pièces (règles de rangement : ESD, batteries, poids, confidentialité, FEFO), gestion des commandes (circuit d'achat, rapprochement commande-livraison-facture, faux RIB), dépôt de matériel (prêts avec préparation des appareils), fabrication de circuits (portes logiques et tables de vérité, étapes de fabrication), calibrage (étalonnage en deux points avec gain et décalage), contrôle qualité (inspection visuelle d'un lot de cartes), transport interne (tournée la plus courte, transports sensibles et chaîne de possession) et maintenance des drones (cellules de batterie, cycles, hélices, firmware signé, check-list avant vol).

### Nouveautés v56 : installations secrètes et mystérieuses

Une aile « 🕯️ Installations secrètes » (`js/qg/mysteres.js`) construite comme une enquête : huit salles cachent chacune un fragment, les huit fragments forment le mot qui ouvre le niveau souterrain inaccessible, qui mène à l'installation numéro 0. Archives interdites (document caviardé et chiffre de livre), chambre forte expérimentale (serrure à trois chiffres et indices logiques), laboratoire abandonné (exploration à la lampe torche), station souterraine (labyrinthe dans le noir, clé et sortie), prototypes confidentiels (déduction), centre de recherche classifié (habilitations et modèle de Bell-LaPadula), chambre de confinement d'Atlas (résister aux manipulations d'Atlas-0 et vérifier les contrôles de confinement d'une IA), projets annulés (retour d'expérience), niveau inaccessible (ascenseur à fragments) et installation numéro 0 (la lettre du fondateur).

### Nouveautés v57 : look dessin animé

Tout le site passe en style illustré « dessin animé » (`css/cartoon.css`) : polices rondes Fredoka et Nunito (hébergées dans `fonts/`, licence SIL OFL), contours épais, ombres pleines, boutons qui s'enfoncent, couleurs chaudes de jour et bleu-violet la nuit. Le hall devient un plan illustré du campus (`js/carte-hall.js`) : un bâtiment dessiné par aile (hangar, laboratoire, tour radio, bunker, école, salle d'arcade, usine, data center, maison, observatoire, serre…), avec rues, voitures, passants, nuages, soleil ou lune. Un clic sur un bâtiment ouvre l'aile avec sa façade illustrée ; l'aile ouverte est retenue quand on revient au hall. Les scènes d'entrée des salles sont redessinées (papier peint, fenêtre, parquet, contour encré). La visite guidée et la minicarte ouvrent automatiquement la bonne aile.

### Nouveautés v58 : vie et confort

Une aile « 🛋️ Installations de vie et de confort » (`js/qg/confort.js`), dessinée sur le plan comme un restaurant à auvent : restaurant du personnel (plateau du jour, terminal de paiement piégé à inspecter), cafétéria automatisée (distributeur avec rendu de monnaie par algorithme glouton, borne connectée à auditer), salle de repos (respiration guidée, pomodoro, micro-sieste), infirmerie (numéros d'urgence, trousse de secours et dates de péremption, ergonomie du poste), vestiaires (codes de casiers faibles), salle de sport (étirements de bureau minutés, défi des pas), bibliothèque technique (RFC et protocoles, classiques à emprunter), coworking (réservation de poste, contrôle « bureau propre »), jardin intérieur (arrosage, générateur de phrases de passe avec calcul d'entropie) et dortoir des équipes de nuit (planning d'astreinte avec règles de repos).

### Nouveautés v59 : installations futuristes

Une aile « 🚀 Installations futuristes » (`js/qg/futur.js`), dessinée sur le plan comme une tour à anneau : centre de contrôle holographique (le campus en 3D sur canvas, rotation au doigt, calques bâtiments / alertes / énergie / réseau), réalité augmentée (fiches des équipements superposées à la vue, deux appareils à risque à signaler), ville numérique (rétablir des services interdépendants dans un ordre possible : tri topologique), gestion des IA (registre et niveaux de risque du règlement européen sur l'IA, fiche d'Atlas), laboratoire de jumeaux numériques (repérer le moment où le capteur diverge du modèle), simulation temporelle (rejouer une attaque heure par heure et dater ses étapes), robots autonomes (télémétrie, géobarrière et arrêt d'urgence du robot compromis), surveillance orbitale (orbites animées, alertes de rapprochement et commande non authentifiée), calcul expérimental Atlas (un petit réseau de neurones entraîné dans le navigateur, frontière de décision en direct) et noyau central (la jauge de progression de tout le campus).

### Nouveautés v60 : aérospatial

Une aile « ✈️ Aérospatial » (`js/qg/aerospatial.js`), dessinée sur le plan comme un hangar à toit en voûte : hangar aéronautique (ranger cinq appareils selon leur envergure et leur carnet de route), atelier spatial (concevoir un satellite sous contraintes de masse, d'énergie et de sécurité, puis l'assembler et l'essayer dans l'ordre), station orbitale (traces au sol de trois satellites sur une carte, curseur du temps, planifier la première liaison avec Paris) et simulateur de vol (horizon artificiel, tenir 3 000 pieds malgré les turbulences, puis gérer un GPS leurré, un faux trafic ADS-B et une clé USB suspecte).

### Nouveautés v61 : aérospatial (suite)

Six installations de plus dans l'aile aérospatiale (`js/qg/aerospatial2.js`) : tour de contrôle (scope radar, repérer deux avions au même niveau qui vont passer à moins de 5 milles, donner l'instruction), centre météorologique aéronautique (décoder un METAR et décider d'un vol à vue), laboratoire de propulsion (équation de Tsiolkovski, choix du moteur et des ergols sous contraintes de masse et de durée), atelier de navigation (se positionner au croisement de deux radials VOR), centre de cartographie orbitale (couvrir six zones en un minimum de passages) et salle de contrôle des missions (tour de table GO / NO-GO avant un lancement).

### Nouveautés v62 : stratégie et crise

Deux dernières installations dans l'aile aérospatiale (`js/qg/strategie.js`) : salle de stratégie (planifier l'opération « Bouclier » sur un diagramme de Gantt, trouver sa durée et son chemin critique) et bunker de commandement (diriger la cellule de crise face à cinq événements, chaque décision étant notée dans la main courante), relié au bunker, à la gestion de crise et à la centrale de secours existants.

### Nouveautés v63 : stratégie et commandement

Une aile « 🎖️ Stratégie et commandement » (`js/qg/strategie.js`, `js/qg/strategie2.js`) qui regroupe la salle de stratégie et le bunker de commandement (déplacés depuis l'aile aérospatiale) et huit installations : renseignement stratégique (évaluer la fiabilité des sources), salle des cartes tactiques (contrôler tous les chemins d'attaque avec deux pions), coordination des équipes (répartir les missions selon les métiers), poste de commandement mobile (travailler en sécurité sur le terrain), préparation des missions (préparer un test d'intrusion dans l'ordre, autorisation d'abord), gestion des ressources (répartir un budget de sécurité à rendements décroissants), débriefing (trier faits, causes et actions sans chercher de coupable) et simulation géopolitique (exercice de table entre deux pays fictifs, jauge de tension).

### Nouveautés v64 : graphismes réalistes

Le hangar quitte le style dessin animé. Le plan du hall est remplacé par un campus en 3D temps réel (three.js, embarqué dans `js/h3d.min.js`, construit depuis `src/h3d.js` avec `scripts/build-3d.sh`) : ciel physique, soleil ou lune avec ombres portées, fenêtres allumées la nuit, routes, trottoirs, arbres, lampadaires et voitures qui circulent. On fait tourner la caméra, on zoome, et un clic sur un bâtiment (ou sur son étiquette) ouvre l'aile. Chaque type d'aile a son architecture (hangar à voûte en tôle, tour vitrée, bunker semi-enterré, data center, observatoire, serre, usine à sheds…), et l'ouverture d'une aile affiche un rendu 3D de sa façade. L'image en tête de chaque salle est aussi un rendu 3D (baies de serveurs, murs d'écrans, bureaux, paillasses, convoyeurs, coffre-fort…). Le reste du site passe à un thème sobre (`css/realiste.css`, police Inter). Sans WebGL, l'ancien plan illustré s'affiche à la place.

### Nouveautés v65 : le grand hall

L'accueil s'ouvre sur une vue réaliste du grand hall (`img/hall-51.jpg`, image fournie par Benjamin) : douze zones cliquables posées sur les étages (aérospatial, communication, installations spéciales, laboratoires, formation, Atlas au centre, data center, salle de surveillance, centre médical, logistique, accès secret, quartier général), effets animés (globe qui pulse, faisceau, balayage lumineux, poussières), légère caméra qui suit la souris et défilement horizontal sur mobile. Toutes les ailes restent listées sous l'image. Un onglet ouvre le campus 3D, désormais rendu avec un éclairage HDR (Poly Haven, CC0, via @pmndrs/assets), occlusion ambiante, halos lumineux, cartes de relief sur les façades, la tôle et le sol, et un rendu à la demande pour rester fluide.

### Nouveautés v66 : le grand hall en grand

Le hall occupe toute la largeur de l'écran (hors barre de navigation) et s'ouvre en plein écran avec le bouton ⛶. L'image est disponible en 3344 × 1882 (`img/hall-51-hd.jpg`), agrandie ×2 par super-résolution (modèle EDSR via OpenCV), puis retouchée (contraste local, netteté, couleurs, vignettage) ; le navigateur choisit la version adaptée à l'écran. Nouveaux effets : écrans et baies de serveurs qui scintillent, reflets lumineux au sol et au plafond.

### Nouveautés v67 : encore plus réaliste

- **Grand hall en profondeur** (`js/hall-profondeur.js`) : la photo est rejouée en WebGL avec une carte de profondeur (`img/hall-51-profondeur.png`, construite à partir de la perspective du hall puis alignée sur les contours de l'image). La vue bouge avec la souris, et dérive doucement toute seule, comme si on regardait dans un vrai hangar ; brume animée plus dense au fond, rayons de lumière, faisceau et globe vivants. Les zones cliquables suivent le décor.
- **Ailes** : les douze ailes visibles dans le hall s'ouvrent sur leur propre vue, cadrée dans l'image HD ; les autres gardent leur façade 3D.
- **Campus 3D** : passages piétons, bancs, panneaux solaires, halos de lampadaires plus doux, fenêtres moins saturées la nuit.
- **Salles** : style « logiciel professionnel » (en-tête de salle en panneau, titres de cartes en bandeau, chiffres alignés, tableaux zébrés, terminaux sombres, fond quadrillé discret).

### Nouveautés v68 : le hall s'anime

Le grand hall prend vie (`js/hall-profondeur.js`) : une quarantaine de personnes marchent sur treize trajets (sol principal, passerelles, anneau du globe, labos en blouse, data center, surveillance, centre médical, logistique), avec une taille qui suit la perspective, une démarche animée, des pauses, une ombre au sol et un liseré de lumière bleue ; elles suivent aussi l'effet de profondeur. Le globe tourne sur lui-même, les écrans scintillent, les voyants clignotent et un drone traverse le haut du hall.

### Nouveautés v69 : méga-installations

Une aile « 🌌 Méga-installations » (`js/qg/mega.js`), dessinée en 3D comme une centrale avec sa tour de refroidissement : réacteur à fusion (tokamak animé, chauffage contre champ magnétique, tenir la fusion 20 s, et refuser les ordres non sûrs), chambre du cerveau d'Atlas (réseau de neurones lumineux, démonstration de l'attention, étapes d'une réponse), base sous-marine (câbles Internet sous l'océan, rerouter le trafic au plus rapide après une coupure), centre orbital (planifier les téléchargements d'une constellation sur deux antennes), laboratoire cryogénique (cuves à −196 °C, repérer le capteur incohérent) et gare souterraine (métro automatique animé, trajets les plus courts).

### Nouveautés v70 : Atlas, nouvelles capacités

Dix capacités de plus dans l'aile Atlas Intelligence (`js/qg/atlas2.js`) : **Vision** (quatre caméras de simulation animées, détections avec confiance à trier), **Architect** (plan d'installation généré selon besoin, surface et budget, contrôle des règles de base), **Director** (programme de la journée à désengorger), **Security** (flux d'accès en direct et anomalies : déplacement impossible, force brute, badge d'une personne en congé, exfiltration), **Historian** (récit de toute l'histoire du hangar à partir des nouveautés et de ton journal, lecture à voix haute), **Personality** (traits qui évoluent avec ton parcours et s'appliquent aux messages d'Atlas), **Emergency** (exercices d'urgence avec alarme discrète et écran rouge, procédures chronométrées), **World Builder** (mondes générés à partir d'une graine), **Companion** (présence d'Atlas : discret, normal ou bavard, conseils de salles à visiter) et **Secrets** (cinq symboles ◈ cachés chaque jour dans cinq salles, qui ouvrent la Crypte d'Atlas).

### Nouveautés v71 : installations immersives

Une aile « 🥽 Installations immersives » (`js/qg/immersion.js`), dessinée en 3D comme un dôme : salle holographique 360° (quatre hologrammes en fil de fer à faire tourner et à orienter comme un modèle), simulateur VR (couloirs du hangar en vue subjective, portes colorées qui mènent aux vraies ailes, mini-carte, mode casque stéréo, commandes clavier et tactiles), planétarium numérique (vraies positions de seize étoiles brillantes au-dessus de Paris à l'heure choisie, et système solaire avec les vraies durées de révolution), table de commandement (sept systèmes à régler selon deux scénarios), musée du futur (huit vitrines animées avec audioguide, reliées aux salles du hangar) et ascenseur mystérieux (cabine en laiton, trois étages secrets à débloquer avec des codes).

### Nouveautés v72 : nouveaux laboratoires cyber

Une aile « 🧪 Nouveaux laboratoires cyber » (`js/qg/labos3.js`) : Malware Museum (huit logiciels malveillants historiques racontés sans aucun code, simulation de propagation avec ou sans correctifs et segmentation, classement par famille), Digital Forensics Room (chaîne de preuve, image disque fictive, liste noire d'empreintes, chronologie), SOC Command Simulator (alertes en temps réel avec délais, fermer / investiguer / escalader), Network Observatory (flux réseau animés, repérer balise, balayage et exfiltration), Blockchain Laboratory (chaîne réellement calculée en SHA-256 dans le navigateur, triche puis re-minage), AI Security Lab (classifieur trompé par une perturbation, dossiers d'attaques contre l'IA), Cloud Security Arena (audit de configurations d'une entreprise fictive) et Digital Identity Lab (méthodes de connexion face au phishing, décodeur de jetons JWT).

### Nouveautés v110 : Atlas Secret Protocol

- **Atlas Secret Protocol** (Intelligences, n° 25) : six commandes cachées « protocole … » à taper dans la conversation avec Atlas, devinées grâce à des indices tirés d'autres salles ; chacune déclenche un effet visuel dans le hangar.
- Les neuf autres idées du lot existaient déjà (Centre de calcul Atlas, Digital Twins, Atlas Agents, Dream Generator, Atlas Predict, Atlas Memory Core, AI Evolution, centres holographiques, The AI Court, Quantum Gate).

### Nouveautés v109 : laboratoires extrêmes

Trois salles de plus dans « 🌌 Mondes impossibles » :
- **Projet Singularity** : deviner le rayon de Schwarzschild de la Terre, du Soleil et d'un humain ; régler la masse d'un trou noir pour traverser l'horizon sans spaghettification ; le rayonnement de Hawking.
- **Réacteur antimatière** : E = mc², puis garder 45 secondes un nuage d'antiprotons dans un piège de Penning malgré trois incidents.
- **Quantum Vault** : inventaire du coffre (cassé par Shor, affaibli par Grover, résistant), plan de migration (ML-KEM, ML-DSA, AES-256) et priorité « enregistrer maintenant, déchiffrer plus tard ».
- Bunker Genesis, la Chambre des artefacts et la Ville souterraine existaient déjà (Bunker, Bunker Alpha, The Artifact Hunt, Objet inconnu, Gare et Station souterraines).

### Nouveautés v108 : Mission Director et Secret DNA

- **Mission Director** (Horizons, n° 41) : éditeur de scénarios interactifs (objectif, personnages, jusqu'à 12 scènes à deux choix menant à une scène, à la victoire ou à l'échec), mode jeu, export et import en texte.
- **Secret DNA** (Horizons, n° 42) : chaque visiteur reçoit un ADN unique ; transcrire le brin matrice en ARN, puis traduire les codons avec le code du hangar pour lire un secret personnel (un parmi huit).
- Les six autres idées du lot existaient déjà (Atlas Architect, Atlas Director, Économie interne et Bourse, The Unknown Map, Time Capsule, The Last Door, Le monde connecté).

### Nouveautés v107 : Protocol 999 et The Black Cube

Deux salles de plus dans « 🔒 Zones scellées » :
- **Protocol 999** : un ordre « urgent » d'exécuter un fichier inconnu. Refuser d'exécuter, lire le script ligne par ligne, le rejouer dans un bac à sable, puis rendre le bon verdict (c'est un rançongiciel déguisé).
- **The Black Cube** : un patron de cube à six faces ; tourner les faces pour que les couloirs se raccordent sur les douze arêtes, y compris celles qui ne se touchent qu'une fois le cube replié.
- Project Genesis 2 et File 000 recoupaient le Projet Genesis, le journal du fondateur, Vault 000 et l'automate cellulaire de Quantum Gate : pas de doublon.

### Nouveautés v106 : frontières

Nouvelle aile « 🚀 Frontières » :
- **Orbital 51** : 10 unités d'énergie par orbite à répartir (oxygène, CO₂, moteurs, science) pendant 8 orbites.
- **Abyss City** : choisir la coque de chaque quartier selon la pression au fond de l'océan d'Europe, puis la source d'énergie.
- **Planet Zero** : explorer une planète case par case et classer six espèces avec une clé de détermination.
- **Sky Bridge** : monter dans un ascenseur spatial et observer la gravité ressentie (ISS, orbite géostationnaire, contrepoids).
- **Hollow World** : théorème de la coquille, puis la rotation qui recrée la gravité.
- **Fleet Command** : composer une flotte de 24 crédits pour réussir quatre missions simultanées.

### Nouveautés v105 : mondes impossibles

Nouvelle aile « 🌌 Mondes impossibles » :
- **The Impossible Tower** : 3 étages dehors, 51 dedans ; deux escaliers (+1 et ×2) ; le minimum (8) se lit dans l'écriture binaire de 51.
- **Black Sun** : planètes lancées autour d'un trou noir (simulation gravitationnelle) ; vitesse circulaire, vitesse de libération, dilatation du temps.
- **Ocean in the Sky** : gérer pendant 7 jours un océan suspendu (pluie, évaporation, énergie du champ).
- **The Thinker** : composer une intelligence collective de 5 IA ; la diversité bat les meilleures IA corrélées (jury de Condorcet).
- **Moon Forge** : livrer des lunes à la bonne distance (limite de Roche, orbite géostationnaire, troisième loi de Kepler, marées).
- **Galaxy Printer** : générer des galaxies (elliptique, spirale, barrée, irrégulière) puis les classer.
- **Robot Republic** : mêmes bulletins, quatre modes de scrutin, quatre gagnants ; trouver le vainqueur de Condorcet.

### Nouveautés v104 : Atlas is Missing

- **Atlas is Missing** (Intelligences, n° 24) : quand l'enquête est lancée, Atlas disparaît vraiment (bouton éteint, aucune réponse). Six messages chiffrés à casser au poste de déchiffrement (César, Base64, hexadécimal, Morse, Vigenère, binaire) ; chacun désigne une salle où un signal 📡 cache le suivant. À la fin, les journaux d'Atlas révèlent qu'il s'est mis en quarantaine après avoir détecté un module modifié : il faut décider comment le restaurer.
- First Contact et Blackout Protocol existaient déjà : l'enquête passe par eux.

### Nouveautés v103 : zones scellées

Nouvelle aile « 🔒 Zones scellées » (09 à 12) :
- **Vault 000** : une archive apparue de nulle part ; huit fichiers à analyser (en-tête, métadonnées, contenu, empreinte SHA-256 calculée en vrai) pour établir sa provenance par un faisceau d'indices.
- **Objet inconnu** : un artefact dont la masse, la température, la vibration et la forme changent ; chacune suit une loi (salles visitées aujourd'hui, minutes, pouls du hangar, nombre d'observations) à découvrir en mesurant.
- **Secteur Cryos** : réfrigérateur à dilution à piloter dans le bon ordre jusqu'à 10 mK, attaque « cold boot » simulée (rémanence de la mémoire selon le froid et le délai), vitrification d'un échantillon.
- **Secteur Zéro** : une porte à huit verrous, chacun lié à une enquête terminée ailleurs dans le hangar (Salle Zéro, A-0, fragments, cercle, Octet, langue des machines, notre branche, Vault 000), puis une dernière déduction.

### Nouveautés v102 : esprits et vestiges

- **Guerre des IA** (Intelligences, 21) : un territoire disputé entre ton IA et quatre rivales (agressive, défensive, expansionniste, adaptative). On règle la répartition attaquer / fortifier / s'étendre ; l'IA adaptative ajuste la sienne en cours de partie. Équilibre réglé par simulation.
- **Humain numérique** (Intelligences, 22) : un personnage créé avec cinq traits et une histoire ; il retient ce qu'on lui dit (prénom, goûts, sujets abordés), oublie lentement ce dont on ne reparle pas, et sa personnalité change selon les interactions. Journal quotidien.
- **Conscience artificielle** (Intelligences, 23) : Graine, un programme qui reçoit deux stimulations par jour ; état interne, préférences, cinq stades, tests du miroir, de la fausse croyance et du récit de soi, puis un choix éthique. Présenté clairement comme une simulation.
- **Ville abandonnée** (Horizons, 40) : fouille des six quartiers de Néo-Véra, quatorze trouvailles à dater, et l'hypothèse sur la disparition de ses habitants. Les inscriptions utilisent la langue des machines.

### Nouveautés v101 : horizons

Nouvelle aile « 🔭 Horizons » (salles 35 à 39) :
- **The Hangar Multiverse** : quatre versions alternatives du hangar (abandonnée, en 2087, engloutie, rendue à la nature), chacune avec son histoire, ses installations transformées et un souvenir à rapporter. On peut y rester : tout le site prend alors l'apparence de cette version.
- **The Butterfly Effect** : trois choix minuscules (un café, une fenêtre, un document relu ou non) donnent huit histoires du hangar ; arbre des possibles, frise comparée à notre monde, archive des conséquences.
- **The Unknown Map** : toutes les salles du hangar en hexagones, regroupées par territoire ; seules celles réellement visitées apparaissent. Six lieux absents des menus se révèlent entre les territoires explorés.
- **The Living Document** : un registre qui se réécrit selon la date, la lune, le pouls, le journal et les mystères résolus ailleurs ; énigmes conditionnelles, historique des révisions, notes en marge.
- **The Hangar Auction** : enchères en temps réel contre quatre rivaux, lots mystères à dévoiler par une énigme ; paiement avec le porte-monnaie de la boutique.

### Nouveautés v100 : épreuves

Nouvelle aile « 🗝️ Épreuves » (salles 31 à 34) :
- **The Impossible Test** : une consigne, quatre boutons, et cinq règles cachées qui changent sans prévenir (consigne honnête, noms menteurs, un tour de retard, miroir, ne rien toucher). Carnet d'observations et hypothèses à proposer.
- **The Artifact Hunt** : huit artefacts cachés dans des salles, chacun avec une origine et une histoire qui indique où l'utiliser ; leurs secrets relient les histoires du hangar.
- **The Shifting Maze** : un labyrinthe à brouillard, entièrement reconstruit à chaque visite. Chaque version cache un ancien plan ; les plans révèlent cinq vraies règles du générateur (quart de la sortie, clé près de la statue, murs fissurés, fontaines, portail), qui deviennent des aides visibles.
- **The Language of Machines** : une langue de signes à déduire d'observations (ordre sujet-objet-verbe, négation, question, nombres en base 4), puis à écrire et à utiliser pour dialoguer.

### Nouveautés v99 : monde vivant

Nouvelle aile « 💓 Monde vivant » (salles 25 à 30) :
- **Hangar Pulse** : un pouls calculé à partir de l'heure, des événements en cours, de l'activité et des incidents. Il fait battre une ligne lumineuse en haut de toutes les pages et les voyants des installations ; électrocardiogramme en direct, historique, incident simulé à diagnostiquer.
- **The Autonomous City** : le soir, les neuf employés vivent dans leur ville. Chacun choisit où aller selon ses besoins (faim, énergie, social, loisir) et ses relations ; les amitiés et les désaccords naissent tout seuls. On peut suivre un habitant et lancer un événement.
- **The Secret Society** : sept symboles ⟁ gravés dans des salles, sept messages codés (César, Atbash, Base64, binaire, miroir, Morse, ROT13) à déchiffrer dans un atelier, quatre membres à démasquer, une porte à ouvrir.
- **The Unseen Visitor** : des traces physiques apparaissent dans certaines salles (faisceau coupé à 20 cm, tache thermique, fibres, terminal déverrouillé…) ; on les relève pour découvrir qui passe la nuit dans le hangar.
- **Hangar Ecosystem** : huit départements reliés par leurs besoins ; chaque décision touche trois autres départements, avec effets domino et aléas. Douze tours à tenir.
- **The Observer Effect** : profil d'exploration calculé à partir des déplacements, anomalies qui ne se produisent que quand l'onglet est caché, boîte quantique, et une silhouette qu'on ne peut voir qu'indirectement, par un miroir et un capteur de chaleur.

### Nouveautés v98 : machines de création

Quatre salles de plus dans l'aile « 🧠 Intelligences » (17 à 20) :
- **Universe Forge** : on règle la gravité, les soleils, la vitesse du temps, la vie de départ et une loi spéciale (jour éternel, montagnes qui poussent, vie née de la lumière, chaos). L'univers évolue en automate cellulaire, avec météorites, ères glaciaires et floraisons. Catalogue des univers forgés.
- **Matter Printer** : six plans d'objets et huit matériaux imaginaires ; on mélange jusqu'à trois matériaux, leurs propriétés se combinent, l'objet s'imprime couche par couche. Chaque plan est faisable, mais jamais avec un seul matériau (vérifié par un solveur).
- **Portal Engine** : signature + fréquence donnent des coordonnées partageables ; il faut compenser la dérive du portail pour le garder stable six secondes, puis récupérer la signature cachée de chacun des six mondes.
- **Reality Engine** : une phrase (« une forêt sous la pluie avec 30 lapins et 4 renards ») devient une simulation d'écosystème (déplacements, nourriture, reproduction, prédation, météo, eau). Le moteur affiche ce qu'il a compris et les mots qu'il ne sait pas simuler.

### Nouveautés v97 : intelligences

Nouvelle aile « 🧠 Intelligences » (salles 9 à 16) :
- **Atlas Shadow** : Ombre, une deuxième IA méfiante, conteste Atlas sur six dilemmes ; on tranche avec les faits. Elle glisse parfois un commentaire dans les autres salles.
- **The AI Court** : cinq IA (droit, sécurité, éthique, budget, opérations) argumentent sur six décisions réelles (rançon, biométrie, portes, divulgation de faille, lecture des mails, Internet au labo).
- **Dream Generator** : quand rien ne bouge pendant 20 secondes, ou après plus d'une heure d'absence, Atlas rêve : une architecture dessinée et une histoire mêlant les salles visitées et le journal. Carnet de rêves.
- **The Digital Twins** : six installations et leur jumeau, qui dérive tout seul avec le temps ; scénarios « et si », resynchronisation, promotion d'une configuration seulement si elle reste dans la zone sûre.
- **AI Evolution** : cinq connaissances à valider par quiz et des conditions de progression (succès, salles) débloquent huit capacités qui fonctionnent dans la console d'Atlas (Base64, hash, ports, sous-réseaux, URL, journaux, mots de passe, injection de prompt).
- **The Unknown Voice** : une voix (synthèse vocale) dans les haut-parleurs ; six indices (journaux, tâches planifiées, en-tête WAV, comparaison de voix…) pour trouver son origine.
- **Atlas Memory Fragments** : dix fragments apparaissent au hasard dans les salles ; remis dans l'ordre, ils racontent l'origine d'Ombre.
- **The AI Experiment** : trois IA conçoivent, simulent et critiquent cinq hypothèses (phrases de passe, files d'attente, formation au phishing, défense en profondeur, taux de base), avec graphiques et paramètre réglable.

### Nouveautés v96 : anomalies, suite

Quatre nouvelles salles dans l'aile « 🌀 Anomalies » :
- **The Mirror World** : le Hangar 51 inversé. Six installations y racontent une autre histoire ; pour chacune, on trouve la décision de sécurité qui a fait basculer ce monde.
- **The Room That Remembers** : une pièce qui garde les objets déplacés, les mots écrits, les passages et même les dernières actions dans le hangar. Un curseur remonte le temps jusqu'en 1960 pour voir les traces des visiteurs d'avant, qui cachent un message.
- **Dimension 51** : un mot sert de graine à un univers généré (bruit de valeur, biomes, lunes, gravité, créatures). On l'explore dans le brouillard pour réunir trois fragments du portail de retour. Catalogue des mondes visités.
- **The Living Walls** : un dédale dont une zone change tous les quatre pas (toujours avec un chemin possible), signalée à l'avance. Trois tailles, étoiles selon le nombre de pas.

### Nouveautés v95 : anomalies

Nouvelle aile « 🌀 Anomalies » :
- **The Infinite Corridor** : un couloir en 3D CSS dont la géométrie change à chaque segment. On mémorise les portes, les lumières vacillent, une seule chose change (porte apparue, disparue, couleur ou symbole) : il faut la retrouver. 8 segments, 3 vies.
- **Gravity Zero** : 6 puzzles où l'on bascule la gravité ; l'orbe et les caisses glissent jusqu'au blocage. Niveaux vérifiés par un solveur, étoiles selon le nombre de bascules, annulation, flèches du clavier.
- **Time Fracture** : 1987, aujourd'hui et 2051 côte à côte. On remonte le fil d'une anomalie (le bug de l'an 2038, compteur de secondes sur 32 bits signés) jusqu'à son origine, puis on la corrige dans le passé. Dates calculées en direct.
- **Reality Error** : deux scènes dessinées en SVG avec des objets impossibles (horloge à 13 heures, triangle de Penrose, ombre inversée, objets qui se transforment, texte en miroir…). Chaque clic à tort compte.

### Nouveautés v94 : grands récits

Nouvelle aile « 📖 Grands récits », quatre histoires en chapitres :
- **The Awakening** : Atlas trouve une partition de 1987. Copie en lecture seule, signature MZ, bac à sable, mot de passe retrouvé avec `strings`, conversation avec A-0, puis trois fins possibles.
- **The Descent** : l'automate de l'ascenseur répond en Modbus sans mot de passe ; on calcule la vraie profondeur du puits, on descend au niveau −51, on ouvre la Salle Zéro, puis on remet l'automate comme avant.
- **Unknown Operator** : un opérateur inconnu alerte le hangar sur la fréquence de secours. Vérifications (registre, empreinte PGP, rappel au numéro officiel, métadonnées, journaux) pour distinguer l'alerte vraie du message usurpé qui demande un code.
- **The Silent Sector** : trois stations devenues silencieuses (fibre coupée, panne électrique, isolement volontaire après un rançongiciel) à diagnostiquer avec ping, traceroute, interfaces, télémétrie, journaux et téléphone satellite.

### Nouveautés v93 :
- **Salles futuristes** : toutes les images d’en-tête des salles sont rendues en 3D dans un style « hangar futuriste » (bleu nuit, néons cyan, mezzanine, murs d’écrans, plaque « NN NOM DE LA SALLE », hologramme central adapté au thème).

### Nouveautés v92 : économie et administration

Nouvelle aile « 🏦 Économie et administration », bâtie sur un moteur commun (`H.tresor`) : la trésorerie de l'organisation en k€ fictifs avance mois par mois quand on clôture le mois.
- **Hangar Treasury** : recettes et charges prévues, clôture du mois (salaires, licences, assurances, entretien, recherche, incidents aléatoires), courbe, grand livre filtrable.
- **Research Grants** : six projets à financer sur une enveloppe de 400 k€, résultat à l'échéance ; dossier de candidature à une agence fictive.
- **Procurement Center** : cinq besoins, trois devis chacun (sécurité, support, délai) et une fraude au changement de RIB.
- **Staff Contracts** : contrats CDI, CDD, stage, prestation ; renouvellements et recrutements selon des règles du droit du travail simplifiées.
- **Department Budgets** : répartition de 1 200 k€, dépenses réelles imputées, demandes de transfert.
- **Asset Insurance** : perte attendue contre prime, franchise, assurance cyber avec conditions (MFA, sauvegardes).
- **Technology Licensing** : sièges achetés contre utilisés, gaspillage et non-conformité, quiz GPL et MIT.
- **Project Marketplace** : échanges de ressources entre départements à prix de cession interne.
- **Maintenance Contracts** : préventif ou complet, obligations légales (ascenseurs, extincteurs).
- **Annual Report** : rapport rédigé par Atlas à partir de toutes ces données, avec recommandations ; imprimable.

### Nouveautés v91 : boutique agrandie

- 72 nouveaux objets de 1 à 140 € en six rayons : 🍩 snacks (consommables), 🖥️ bureau, 🔌 gadgets, 👕 tenues (nouveaux avatars du passeport), 🎲 loisirs, 💎 collection.
- Onglet « Mon casier » avec les étagères de tes objets, objet du jour à −30 %, filtre de prix (1 à 140 €) et tri.
- Tous les prix de la boutique sont entre 1 et 140 € (les améliorations les plus chères ont baissé).

### Nouveautés v90 : grandes enquêtes

Nouvelle aile « 🔦 Grandes enquêtes » :
- **Cold Case 51** (`#cold-case-51`) : affaire de 1994 ; quatre preuves réanalysées (fichier effacé à restaurer, tonalités DTMF à décoder, photo à agrandir, registre à passer à l'OCR), conclusion et lettre de réhabilitation.
- **The Last Door** (`#the-last-door`) : couloir de cinq portes (binaire, miroir, couleurs, silence, horloge) ; les fragments indiquent où se cache la dernière porte, dans une autre salle.
- **Project Discovery** (`#project-discovery`) : six indices ✶ cachés dans six autres salles, puis reconstitution du projet secret.
- **Time Detective** (`#time-detective`) : neuf documents sur la fondation du hangar ; repérer deux faux par anachronisme, remettre l'histoire dans l'ordre, découvrir l'origine du nom « 51 ».

### Nouveautés v89 : départements spéciaux, suite

- **Department of Anomalies** (`#department-anomalies`) : quatre capteurs en direct, sessions de 60 s, repérer et classer les anomalies (pic, dérive, capteur muet, oscillation).
- **Internal Affairs** (`#internal-affairs`) : affaire AI-01 en quatre étapes : préservation des preuves, entretiens (questions ouvertes ou orientées), chronologie, conclusion et recommandations.
- **Future Studies** (`#future-studies`) : inégalité de Mosca (menace quantique), roue des conséquences de trois technologies, tri des signaux faibles.
- **Special Assets** (`#special-assets`) : neuf équipements rares, demandes de prêt à juger, retours et retards, audit d'inventaire.
- **Black Archives** (`#black-archives`) : coffre des dossiers fictifs, caviardage mot par mot avant déclassification, dossiers scellés.
- **Project Oversight** (`#project-oversight`) : cinq projets, méthode de la valeur acquise (SPI, CPI), statut réel et décision.

### Nouveautés v88 : départements spéciaux

Nouvelle aile « 🗄️ Départements spéciaux » :
- **Department X** (`#department-x`) : mur d'enquête et six dossiers « inexpliqués » (badge cloné, LED qui exfiltre en morse, imprimante exposée, heure falsifiée, persistance cron, voix clonée).
- **Diplomatic Affairs** (`#diplomatic-affairs`) : négociation avec quatre organisations fictives (clauses, budget, ligne rouge sur les données personnelles) et un chantage criminel à refuser ; effets sur la réputation.
- **Behavioral Analysis** (`#behavioral-analysis`) : six comptes fictifs à analyser (faux positifs, voyage impossible, risque de fuite), réaction proportionnée, et transcription d'un appel d'ingénierie sociale.
- **Advanced Projects** (`#advanced-projects`) : six projets classifiés, habilitation et besoin d'en connaître, jalons liés au reste du hangar, exercice de marquage des documents.

### Nouveautés v87 : technologies avancées, suite

- **Project Chimera** (`#project-chimera`) : trois socles, huit modules, douze chimères à découvrir avec une stabilité.
- **Neural Interface** (`#neural-interface`) : EEG simulé, pose des électrodes, calibration main gauche / main droite, pilotage d'un robot, neurodroits.
- **Matter Lab** (`#matter-lab`) : composition, température, refroidissement, structure atomique animée, neuf matériaux et trois commandes.
- **Photon Engine** (`#photon-engine`) : cinq niveaux de portes logiques optiques (miroirs, séparateur, cristal non linéaire, modulateur) vérifiés par table de vérité.
- **Time Capsule** (`#time-capsule`) : capsules scellées avec message et date d'ouverture, comparaison avant / après, restauration, histoire des versions, export et import de la sauvegarde.
- **Prototype Registry** (`#prototype-registry`) : toutes les inventions du hangar et du joueur, avec leur TRL, recherche et filtres.

### Nouveautés v86 : technologies avancées

Nouvelle aile « 🔮 Technologies avancées » :
- **HoloOS** (`#holoos`) : fenêtres holographiques en arc (CSS 3D), terminal avec commandes, moniteur de processus (un cryptomineur se cache), fichiers et droits Unix, demandes de permissions, réglages.
- **Quantum Gate** (`#quantum-gate`) : portail animé et cinq simulations sur canvas : jeu de la vie, gravitation à N corps, Monte-Carlo pour π, recuit simulé (voyageur de commerce), recherche de Grover.
- **ExoTech** (`#exotech`) : conception d'exosquelette (châssis, actionneurs, énergie, capteurs, protections), fiche technique, quatre missions, banc d'essai animé, test de cybersécurité, modèles enregistrés.
- **Synthetic Intelligence** (`#synthetic-intelligence`) : filtre anti-spam bayésien entraînable, détecteur d'anomalies à seuil, agent Q-learning dans un labyrinthe, perceptron (et le cas XOR).

### Nouveautés v85 : commandement des opérations, suite

- **Command Chain** (`#command-chain`) : organigramme interactif, ligne hiérarchique de chaque personne, exercice d'escalade en six situations.
- **Mission Authorization** (`#mission-authorization`) : ordres de mission signés dans l'ordre de la chaîne selon le risque (une nouvelle étape avant le lancement), et six demandes à autoriser ou refuser.
- **Executive Dashboard** (`#executive-dashboard`) : réservé à l'habilitation N4 (deux opérations terminées) ou en accès temporaire tracé ; KPI, matrice des risques, trajectoire stratégique, décisions en attente.
- **Global Status Wall** (`#global-status-wall`) : toutes les installations aile par aile, état en direct, filtres.
- **Operations Replay** (`#operations-replay`) : replay étape par étape des opérations et des exercices de crise.
- **Strategic Decisions** (`#strategic-decisions`) : plan sur quatre ans, deux projets par an, un coup dur par an, effets sur la réputation et les risques.

### Nouveautés v84 : commandement des opérations

Nouvelle aile « 🎖️ Commandement des opérations », avec cinq opérations (Verrou, Antidote, Onde, Héron, Miroir) qui passent par les quatre salles :
- **COMMANDER 51** (`#commander-51`) : niveau d'alerte, posture du hangar, tuiles de supervision, pipeline des opérations, lancement, charge des équipes, journal de commandement.
- **Briefing Room** (`#briefing-room`) : réunion autour de la table avec l'équipe ; questions sur l'autorisation, le périmètre, les règles d'engagement.
- **Situation Room** (`#situation-room`) : trois exercices de crise sur une carte des sites, quatre décisions chacun, jauges d'impact, de confiance et de ressources.
- **Operations Board** (`#operations-board`) : planning sur cinq jours, cinq équipes, dépendances, date limite et détection des conflits.

### Nouveautés v83 : identité du hangar

Nouvelle aile « 🪪 Identité du hangar » :
- **51. Hangar Stock Exchange** (`#bourse`) : six ressources cotées (énergie, données, calcul, pièces, café, parts d'Atlas Corp) qui réagissent aux événements, achat et vente avec les crédits de l'économie interne, et une leçon sur le « pump and dump ».
- **52. Personnel Directory** (`#annuaire`) : organigramme par département, fiches détaillées (matricule, responsable, habilitation, localisation en direct) et vue publique façon OSINT.
- **53. Hangar Reputation** (`#reputation`) : sept organisations fictives, six niveaux d'Inconnu à Légendaire, avantages débloqués.
- **54. Department Wars** (`#guerre-departements`) : saison hebdomadaire entre cinq départements, défis du jour, palmarès.
- **55. Global Ranking** (`#classement-global`) : classements par spécialité, relié au classement partagé.
- **56. Technology Museum** (`#musee-technologies`) : douze vitrines qui se remplissent avec ta progression.
- **57. Hangar News Network** (`#hnn`) : journal télévisé construit avec l'actualité réelle du hangar, deux présentateurs animés avec voix.
- **58. Visitor Passport** (`#passeport`) : identité, tampons par aile, visas spéciaux, carnet de route, impression.
- **59. Secret Achievement System** (`#succes-secrets`) : douze succès cachés déclenchés partout dans le site.
- **60. Living Hangar** (`#living-hangar`) : conseil du hangar, décisions qui changent les salles (bandeaux, guirlandes, plantes), la réputation et la bourse.

### Nouveautés v82 : 3D plus réaliste

Dans `src/h3d.js` : les bannières des salles sont maintenant des pièces complètes vues à hauteur d'œil (murs, plafond, fenêtres, porte à hublot, extincteur, sortie de secours, plaque au nom de la salle), avec cinq ambiances selon les équipements : datacenter (faux plancher, chemins de câbles), salle de contrôle (moquette, panneaux acoustiques, éclairage bleu), laboratoire (sol en résine, carrelage), atelier (béton, briques, poutres, suspensions industrielles) et bureau (parquet, dalles de plafond). Sur le campus : façades en haute définition avec stores, rideaux, reflets et bandeaux d'étage ; ombres adoucies ; ceinture de plus de 500 arbres et deux rangées de collines à l'horizon ; ciel plus naturel et caméra plus basse. Les bannières des salles animées (comme le Foyer) sont désormais bien rendues.

### Nouveautés v81 : événements spéciaux améliorés

`js/qg/evenements-centre.js` ajoute le Centre des événements : niveau de menace (de 5, calme, à 1, maximum) selon le nombre d'événements en cours, tableau d'état des dix événements (jamais déclenché, commencé, en cours, maîtrisé) avec meilleurs scores, et chronologie. Le mode surprises déclenche de lui-même Code Red, Blackout, Sector Lockdown, Ghost in Atlas ou Time Anomaly, au rythme choisi, jamais deux à la fois. Chaque événement peut être remis à zéro et rejoué : les succès et la progression vers le Final Protocol sont conservés. Dans le hall, chaque tuile de l'aile affiche une pastille d'état.

### Nouveautés v80 : six événements et le Final Protocol

Suite de l'aile « 🚨 Événements spéciaux » (`js/qg/evenements2.js`). Project Eclipse : un dossier classé secret est partagé à tout le personnel ; remonter le journal des partages, compter les personnes exposées et alerter sans fouiller ni accabler. Lost Personnel : retrouver une ingénieure absente grâce aux badges, à l'agenda, aux bons de sortie et aux caméras, puis la joindre par le bon canal (procédure de travail isolé). Sector Lockdown : l'aile des huit laboratoires cyber devient réellement inaccessible ; diagnostiquer un capteur défectueux, vérifier en binôme, rouvrir et réparer. First Contact : construire un langage avec une intelligence inconnue (comptage, addition, multiplication, nombres premiers), puis dialoguer sans céder à ses demandes d'accès. Time Anomaly : un indicateur « ⟲ » s'affiche partout ; derrière la boucle temporelle, un serveur de temps désynchronisé et une attaque par rejeu sur la porte du quai. The Final Protocol : la mission ultime, débloquée après 10 des 12 grands défis du hangar, avec compte à rebours, activation de toutes les ailes et générique.

### Nouveautés v79 : événements spéciaux

Une aile « 🚨 Événements spéciaux » (`js/qg/evenements.js`), dont les effets débordent sur tout le site. Code Red : exercice d'alerte générale ; un bandeau rouge suit le joueur dans toutes les salles pendant qu'un rançongiciel chiffre les machines des labos en temps réel, jusqu'à ce qu'il suive le bon déroulé (alerter, qualifier, contenir, communiquer, restaurer, retour d'expérience) ; score et rapport à la fin. Blackout Protocol : tout le site passe dans le noir, le pointeur devient une lampe torche ; démarrer le groupe électrogène dans l'ordre avant la fin des onduleurs, délester pour tenir sous 400 kW, puis rebasculer progressivement sur le réseau. Unknown Transmission : trouver une raie à 437,051 MHz dans une cascade spectrale, reconnaître une modulation tout-ou-rien, remettre 551 bits en image (19 × 29), puis déduire de la vitesse que la source est un satellite. Ghost in Atlas : tant que l'enquête n'est pas résolue, Atlas lâche de temps en temps des répliques étranges ; le journal d'activité mène à un document qui contient une instruction cachée (injection de consignes), puis il faut choisir les bonnes mesures.

### Nouveautés v78 : enquêtes et simulations

Quatre salles de plus dans l'aile « 🥽 Installations immersives » (`js/qg/enquetes.js`). Detective Room : trois affaires (un prototype volé, une climatisation coupée à distance, une fuite de document piégée), avec tableau d'indices, alibis, notes et accusation en trois parties (coupable, mobile, preuve décisive). Escape Sector : trois pièces en point-and-click (bureau du gardien, salle des serveurs, labo d'Atlas) avec inventaire, chronomètre et records. City Simulator : zones résidentielles, commerciales et industrielles qui se développent selon la demande, les routes, l'électricité, la pollution et les impôts, avec budget mensuel et vitesse réglable. Time Observatory : six reconstitutions interactives (une vraie Enigma I en 1941, le papillon du Mark II en 1947, le « LO » d'ARPANET en 1969, le ver Morris en 1988, ILOVEYOU en 2000, Stuxnet en 2010).

### Nouveautés v77 : territoires étendus

Une aile « 🌍 Territoires étendus » (`js/qg/territoires.js`). Cyber City : une ville miniature à construire sur une grille (routes, maisons, centrale, antennes, data center, hôpital, école…), où chaque bâtiment a besoin d'une route, d'électricité et de réseau ; les attaques visent les infrastructures mal protégées. Bunker Alpha : badge signé, sas anti-talonnage, code du jour et empreinte, puis réglage de l'autonomie (air, eau, nourriture, énergie) et protection du réseau isolé. World Control : carte du monde en points (masque des terres tiré de Natural Earth via world-atlas), vraie limite jour/nuit calculée selon la position du Soleil, heures locales, avions, navires, trafic sur les câbles, tempêtes et alertes simulées à traiter. Robot Factory : tête, corps, bras, déplacement, batterie, couleur et micrologiciel (signé ou non) ; garage de six robots et cinq missions. Deep Ocean Lab : piloter un ROV (pression, température, batterie, projecteurs, sonar) et observer onze espèces et lieux réels, jusqu'à la zone hadale. Spaceport 51 : tableau des départs à palettes, attribution des quais d'arrimage et tour de « GO / NO GO » avant un lancement.

### Nouveautés v76 : la légende et le hangar vivant

Trois salles de plus dans l'aile secrète (`js/qg/legende.js`). Le journal du fondateur : douze pages du carnet d'Aurèle, chacune décollée par un palier de progression. Le serveur fantôme : enquête réseau en quatre temps (repérer une balise régulière, décoder du Base64, localiser un réseau absent du plan d'adressage, choisir la bonne mesure de confinement). Le visiteur zéro : une silhouette au parapluie rouge traverse les salles au hasard ; chaque rencontre donne un indice, et on finit par l'identifier.

Cinq fonctionnalités dans l'aile « 🌐 Hangar vivant » (`js/qg/vivant.js`). Employés autonomes : plan des déplacements, activité, énergie, radio du personnel, et un bandeau « en ce moment ici » dans les salles. Cycle jour/nuit : le grand hall change de teinte, allume ses fenêtres et se vide la nuit, avec heure réelle, temps × 60 ou heure figée. Économie interne : crédits, matériaux, batterie, production et consommation qui évoluent en temps réel, politique énergétique, chantiers. Évolution architecturale : le bâtiment dessiné grandit en six stades et affiche les chantiers construits. Journal cinématique : chaque grand moment devient une séquence de 12 secondes, avec plans sur le hall, titres, narration (synthèse vocale) et musique générée.

### Nouveautés v75 : zone classifiée

Quatre salles s'ajoutent à l'aile « 🕯️ Installations secrètes » (`js/qg/classifie.js`), reliées à l'histoire d'Atlas-0 et du niveau zéro. Archives interdites : le fonds secret (huit dossiers scellés par une petite énigme chacun : César, Morse, binaire, acrostiche, anagramme, date, Atbash, hexadécimal ; le neuvième s'ouvre quand tout est lu). Projet Genesis (carnet de bord du premier prototype à remettre dans l'ordre, puis terminal à trois questions : les origines secrètes d'Atlas). Secteur 13 (plan officiel sans secteur 13, marteau de sondage et échos pour trouver le faux mur, sas à code). Chambre Omega (porte à trois sceaux, gagnés dans les trois salles précédentes, puis trois anneaux à aligner et un choix final parmi trois fins). Quatre nouveaux succès.

### Nouveautés v74 : Foyer amélioré

Le Foyer passe en 3D réaliste (`src/h3d.js`, fonction `foyer`) : parquet, mur de briques, tapis, trois canapés, table basse, mur en liège couvert d'autant de post-it que de messages, coin café avec une machine qu'on peut cliquer (tasse et vapeur), lampe sur pied, plantes, télé, borne d'arcade, baie vitrée sur la ville (de nuit, fenêtres allumées) et quelques habitués. Côté mur : question du jour, recherche, tri (récents, anciens, plus de réactions), filtre par humeur, chiffres du Foyer (messages, auteurs, réactions, humeur du moment, cafés servis) et fil « En ce moment dans le hangar ». Les messages, réactions et le relais Google restent compatibles. Nouveau succès « Accro au café ».

### Nouveautés v73 : quai de chargement amélioré

Le quai passe en 3D réaliste (`src/h3d.js`, fonction `quai`) : entrepôt en bardage, sol béton et marquages jaunes, trois portes de quai à rideau, un camion qui recule jusqu'au quai au début de chaque livraison, rideau qui se lève, chariot élévateur à gyrophare qui fait ses allers-retours entre les rayonnages, palettes de colis en attente, manutentionnaires en gilet. Côté jeu, chaque colis porte un numéro de suivi et un poids déclaré : on peut le peser (écart suspect), le passer aux rayons X (clé USB, minuterie, câble piégé…) avant de décider de l'ouvrir ou de le signaler. Bouton pour livrer tous les colis ouverts, registre horodaté des gestes du quai, informations sur le camion du créneau, nouveau succès « Inspecteur des colis ».
