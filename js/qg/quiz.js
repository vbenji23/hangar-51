// La borne quiz : chaque jour, cinq questions de cybersécurité. 10 € par bonne réponse, une série de jours à tenir.
(() => {
  const KEY = 'h51-quiz';
  const VIDE = () => ({ rep: {}, gains: 0, jours: {}, bons: 0, total: 0 });
  const load = () => { try { return { ...VIDE(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return VIDE(); } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // [question, [réponses], index de la bonne, explication, thème]
  const Q = [
    ['Que signifie l\'acronyme « 2FA » ?', ['Double authentification', 'Deux pare-feux actifs', 'Fichier à deux accès', 'Format d\'adresse v2'], 0, 'La 2FA demande deux preuves différentes : par exemple un mot de passe et un code reçu sur le téléphone.', 'Comptes'],
    ['Quel port est utilisé par défaut par HTTPS ?', ['80', '22', '443', '3389'], 2, 'HTTPS écoute sur le port 443. Le port 80 sert au HTTP non chiffré, 22 à SSH et 3389 au bureau à distance Windows.', 'Réseau'],
    ['Quel port est utilisé par défaut par SSH ?', ['21', '22', '25', '53'], 1, 'SSH écoute sur le port 22. 21 est FTP, 25 SMTP (mail) et 53 DNS.', 'Réseau'],
    ['À quoi sert principalement le DNS ?', ['Chiffrer les connexions', 'Traduire un nom de domaine en adresse IP', 'Bloquer les virus', 'Attribuer des adresses MAC'], 1, 'Le DNS est l\'annuaire d\'Internet : il transforme « exemple.fr » en adresse IP.', 'Réseau'],
    ['Quel protocole attribue automatiquement une adresse IP aux machines d\'un réseau ?', ['DHCP', 'FTP', 'ARP', 'SNMP'], 0, 'Le serveur DHCP distribue les adresses IP, le masque, la passerelle et les serveurs DNS.', 'Réseau'],
    ['Un e-mail te demande de « vérifier ton compte en urgence » via un lien. Il s\'agit probablement de…', ['Une mise à jour', 'Du phishing', 'Un pare-feu', 'Une sauvegarde'], 1, 'L\'urgence et le lien vers une page de connexion sont les signes classiques de l\'hameçonnage (phishing).', 'Phishing'],
    ['Quel est le meilleur réflexe face à une clé USB trouvée sur le parking ?', ['La brancher pour trouver son propriétaire', 'La donner au service informatique sans la brancher', 'La formater sur son PC', 'La garder'], 1, 'Une clé abandonnée peut contenir un programme malveillant qui s\'exécute dès le branchement. On la remet au service informatique.', 'Bonnes pratiques'],
    ['Que dit la règle de sauvegarde « 3-2-1 » ?', ['3 mots de passe, 2 comptes, 1 coffre', '3 copies, sur 2 supports différents, dont 1 hors site', '3 serveurs, 2 pare-feux, 1 antivirus', '3 jours, 2 semaines, 1 mois'], 1, 'Trois copies des données, sur deux types de supports, dont une conservée ailleurs (hors site ou hors ligne).', 'Sauvegarde'],
    ['Qu\'est-ce qu\'un rançongiciel (ransomware) ?', ['Un logiciel qui chiffre les fichiers et réclame une rançon', 'Un antivirus payant', 'Un pare-feu matériel', 'Un gestionnaire de mots de passe'], 0, 'Le rançongiciel chiffre les données de la victime puis exige un paiement. Les sauvegardes hors ligne sont la meilleure parade.', 'Menaces'],
    ['Lequel de ces mots de passe est le plus robuste ?', ['Azerty123!', 'P@ssw0rd', 'cheval-lampe-orage-violon-27', 'Benjamin2008'], 2, 'La longueur compte plus que les symboles : une phrase de passe de plusieurs mots aléatoires est bien plus difficile à deviner.', 'Comptes'],
    ['Que permet un gestionnaire de mots de passe ?', ['Utiliser le même mot de passe partout', 'Générer et retenir un mot de passe différent par site', 'Désactiver la 2FA', 'Accélérer le Wi-Fi'], 1, 'Il crée des mots de passe longs et uniques et les retient à ta place : tu n\'as plus qu\'un mot de passe maître à connaître.', 'Comptes'],
    ['Que signifie le cadenas dans la barre d\'adresse ?', ['Le site est forcément honnête', 'La connexion entre toi et le site est chiffrée', 'Le site n\'a pas de virus', 'Le site est gouvernemental'], 1, 'Le cadenas indique seulement une connexion chiffrée (HTTPS). Un site de phishing peut très bien avoir un cadenas.', 'Web'],
    ['Quelle attaque consiste à injecter du code SQL dans un champ de formulaire ?', ['XSS', 'Injection SQL', 'DDoS', 'Brute force'], 1, 'L\'injection SQL détourne la requête envoyée à la base de données. On s\'en protège avec des requêtes préparées.', 'Web'],
    ['Que signifie XSS ?', ['Cross-Site Scripting', 'Extra Secure Server', 'XML Security Standard', 'Cross-System Sync'], 0, 'Le Cross-Site Scripting injecte du JavaScript dans une page vue par d\'autres utilisateurs. On s\'en protège en échappant ce qu\'on affiche.', 'Web'],
    ['Qu\'est-ce qu\'une attaque DDoS ?', ['Un vol de mot de passe', 'Une saturation d\'un service par un grand nombre de requêtes venant de nombreuses machines', 'Une faille dans un pilote', 'Un faux site'], 1, 'Distributed Denial of Service : des milliers de machines (souvent un botnet) inondent un serveur jusqu\'à le rendre indisponible.', 'Menaces'],
    ['Quel est le rôle d\'un pare-feu ?', ['Filtrer le trafic réseau selon des règles', 'Accélérer Internet', 'Sauvegarder les fichiers', 'Créer des comptes'], 0, 'Le pare-feu autorise ou bloque les connexions selon des règles (ports, adresses, protocoles).', 'Réseau'],
    ['Qu\'est-ce qu\'un VLAN ?', ['Un câble très rapide', 'Un réseau local virtuel qui sépare logiquement des machines sur le même switch', 'Un VPN gratuit', 'Un type de virus'], 1, 'Les VLAN isolent des groupes (caméras, invités, téléphones…) sur le même matériel, comme dans la baie de brassage du sous-sol.', 'Réseau'],
    ['Quelle fonction de hachage est aujourd\'hui considérée comme cassée pour la sécurité ?', ['SHA-256', 'MD5', 'SHA-3', 'BLAKE2'], 1, 'On sait fabriquer des collisions MD5 depuis 2004. Pour stocker des mots de passe, on utilise bcrypt, scrypt ou Argon2.', 'Crypto'],
    ['Le chiffre de César décale chaque lettre de…', ['Un nombre fixe de positions dans l\'alphabet', 'Une position aléatoire', 'La position de la lettre précédente', 'Rien du tout, il la remplace par un chiffre'], 0, 'César utilise un décalage fixe (3 à l\'origine). Avec seulement 25 possibilités, on le casse en quelques secondes.', 'Crypto'],
    ['Avec un chiffrement asymétrique, quelle clé peut-on partager avec tout le monde ?', ['La clé privée', 'La clé publique', 'Les deux', 'Aucune'], 1, 'La clé publique se partage librement ; la clé privée ne doit jamais quitter son propriétaire.', 'Crypto'],
    ['Que contient l\'encodage Base64 ?', ['Un chiffrement fort', 'Une simple représentation de données en texte, sans secret', 'Une signature numérique', 'Un mot de passe haché'], 1, 'Base64 n\'est pas un chiffrement : n\'importe qui peut le décoder. Il sert à transporter des données binaires sous forme de texte.', 'Crypto'],
    ['Que fait la commande Linux « chmod 600 fichier » ?', ['Supprime le fichier', 'Donne lecture et écriture au propriétaire seulement', 'Rend le fichier exécutable par tous', 'Change le propriétaire'], 1, '6 = lecture + écriture pour le propriétaire, 0 pour le groupe, 0 pour les autres. Idéal pour une clé SSH privée.', 'Linux'],
    ['Sous Linux, quel fichier contient les empreintes des mots de passe des utilisateurs ?', ['/etc/passwd', '/etc/shadow', '/etc/hosts', '/var/log/auth.log'], 1, '/etc/shadow, lisible seulement par root. /etc/passwd liste les comptes mais ne contient plus les empreintes.', 'Linux'],
    ['Quel fichier de log Debian/Ubuntu enregistre les connexions SSH ?', ['/var/log/auth.log', '/etc/ssh/config', '/var/www/html', '/tmp/ssh'], 0, 'auth.log garde les tentatives de connexion, réussies ou non : parfait pour repérer une attaque par force brute.', 'Linux'],
    ['Sous Windows, quel identifiant d\'événement correspond à une ouverture de session réussie ?', ['4624', '4625', '1102', '7045'], 0, '4624 = connexion réussie, 4625 = échec, 1102 = journal effacé, 7045 = nouveau service installé.', 'Windows'],
    ['Que veut dire « mettre à jour » pour la sécurité ?', ['Changer de fond d\'écran', 'Installer les correctifs qui bouchent des failles connues', 'Supprimer des fichiers', 'Changer de navigateur'], 1, 'Beaucoup d\'attaques exploitent des failles déjà corrigées : les mises à jour referment ces portes.', 'Bonnes pratiques'],
    ['Qu\'est-ce que l\'OSINT ?', ['Un antivirus', 'Le renseignement à partir de sources ouvertes et publiques', 'Un protocole de mail', 'Un langage de programmation'], 1, 'Open Source INTelligence : recouper des informations publiques (sites, réseaux sociaux, registres…).', 'OSINT'],
    ['Que peuvent révéler les métadonnées EXIF d\'une photo ?', ['Rien du tout', 'Le modèle d\'appareil, la date et parfois les coordonnées GPS', 'Le mot de passe du téléphone', 'Le contenu de la galerie'], 1, 'Une photo peut contenir l\'endroit exact où elle a été prise. Beaucoup de réseaux sociaux les retirent, mais pas tous les envois.', 'OSINT'],
    ['Que signifie le principe du « moindre privilège » ?', ['Donner à chacun uniquement les droits nécessaires à son travail', 'Donner tous les droits à l\'administrateur', 'Ne jamais créer de comptes', 'Utiliser des mots de passe courts'], 0, 'Moins un compte a de droits, moins un attaquant peut faire de dégâts s\'il le vole.', 'Bonnes pratiques'],
    ['Que fait un SOC ?', ['Il vend des ordinateurs', 'Il surveille et réagit aux alertes de sécurité', 'Il écrit des sites web', 'Il répare les imprimantes'], 1, 'Le Security Operations Center surveille les journaux et les alertes, et lance la réponse aux incidents.', 'Défense'],
    ['Que signifie le score CVSS d\'une vulnérabilité ?', ['Son âge', 'Sa gravité, de 0 à 10', 'Le nombre de victimes', 'Son prix'], 1, 'Le Common Vulnerability Scoring System note la gravité d\'une faille de 0 (aucune) à 10 (critique).', 'Défense'],
    ['Qu\'est-ce qu\'une CVE ?', ['Un identifiant public pour une vulnérabilité connue', 'Un type de câble', 'Un virus célèbre', 'Un mot de passe par défaut'], 0, 'Chaque faille publiée reçoit un identifiant du type CVE-2024-12345, pour que tout le monde parle de la même chose.', 'Défense'],
    ['Pourquoi isoler les caméras de surveillance dans un réseau séparé ?', ['Pour qu\'elles filment mieux', 'Parce que ces objets sont souvent vulnérables et ne doivent pas pouvoir atteindre les postes de travail', 'Pour économiser l\'électricité', 'Ce n\'est pas utile'], 1, 'Les objets connectés sont souvent peu mis à jour. Isolés, ils ne servent pas de porte d\'entrée vers le reste du réseau.', 'Réseau'],
    ['Un ami t\'envoie « Regarde cette vidéo de toi 😱 » avec un lien raccourci. Tu fais quoi ?', ['Tu cliques vite', 'Tu lui demandes par un autre moyen s\'il a vraiment envoyé ce message', 'Tu transfères à tous tes contacts', 'Tu donnes ton mot de passe pour voir'], 1, 'Les comptes piratés envoient ce genre de message à tous leurs contacts. Vérifie toujours par un autre canal.', 'Phishing'],
    ['Que permet un VPN ?', ['Rendre totalement anonyme', 'Chiffrer la connexion jusqu\'au serveur VPN', 'Supprimer les virus', 'Doubler la vitesse'], 1, 'Le VPN crée un tunnel chiffré jusqu\'à son serveur. Il protège sur un Wi-Fi public, mais ne rend pas invisible.', 'Réseau'],
    ['Quel est le danger d\'un Wi-Fi public sans mot de passe ?', ['Aucun', 'D\'autres personnes peuvent observer le trafic non chiffré ou créer un faux point d\'accès', 'Il abîme la batterie', 'Il efface les photos'], 1, 'Sur un Wi-Fi ouvert, un attaquant peut se faire passer pour le point d\'accès (« evil twin ») ou espionner le trafic non chiffré.', 'Réseau'],
    ['Qu\'est-ce que l\'ingénierie sociale ?', ['Manipuler une personne pour obtenir une information ou un accès', 'Construire des ponts', 'Programmer un réseau social', 'Réparer un serveur'], 0, 'L\'attaquant exploite la confiance, l\'urgence ou l\'autorité plutôt qu\'une faille technique.', 'Phishing'],
    ['À quoi sert la pâte thermique entre un processeur et son ventirad ?', ['À coller le processeur', 'À améliorer le transfert de chaleur', 'À isoler électriquement la carte mère', 'À rien'], 1, 'Elle comble les micro-creux entre les deux surfaces pour que la chaleur passe bien. C\'est l\'un des tickets de l\'atelier réparation !', 'Matériel'],
    ['Avant de démonter un ordinateur portable, que faut-il faire en premier ?', ['Le secouer', 'L\'éteindre, le débrancher et déconnecter la batterie', 'Retirer l\'écran', 'Mettre à jour le BIOS'], 1, 'Toujours couper l\'alimentation et la batterie avant de toucher aux composants, comme à l\'atelier réparation.', 'Matériel'],
    ['Quel câble relie un ordinateur à un switch dans une baie de brassage ?', ['HDMI', 'RJ45 (Ethernet)', 'USB-C', 'VGA'], 1, 'Les cordons de brassage Ethernet à connecteurs RJ45 relient le panneau de brassage aux ports du switch.', 'Matériel'],
  ];

  // cinq questions du jour, les mêmes pour tout le monde
  function questions(j = jour()) {
    let x = [...j].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
    const idx = Q.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const k = x % (i + 1); [idx[i], idx[k]] = [idx[k], idx[i]]; }
    return idx.slice(0, 5).map(i => ({ i, q: Q[i] }));
  }
  // ordre des réponses mélangé (le même pour tous ce jour-là)
  function ordre(j, i) {
    let x = [...(j + '#' + i)].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5); const o = [0, 1, 2, 3];
    for (let n = 3; n > 0; n--) { x = (x * 1664525 + 1013904223) >>> 0; const k = x % (n + 1); [o[n], o[k]] = [o[k], o[n]]; }
    return o;
  }
  // nombre de jours d'affilée avec les 5 réponses données
  function serie(s = load()) {
    let n = 0; const d = new Date();
    if (!s.jours[jour(d)]) d.setDate(d.getDate() - 1);
    while (s.jours[jour(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  H.view('quiz', {
    title: 'La borne quiz', icon: 'quiz', sub: 'Cinq questions cyber par jour', zone: 'Annexes',
    render(v) {
      const s = load(), j = jour(), qs = questions(), rep = s.rep[j] || {}, faites = Object.keys(rep).length, bons = qs.filter(x => rep[x.i] === x.q[2]).length;
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>La borne quiz</h1><p>Chaque jour, la borne pose cinq questions de cybersécurité, les mêmes pour tous les agents du hangar. Chaque bonne réponse rapporte 10 € à dépenser à la boutique. Une seule tentative par question !</p></div>${H.banner('quiz', '#56ccf2')}</div>
        <div class="stats"><div class="stat"><b>${faites}/5</b><span>questions du jour</span></div><div class="stat"><b>${bons}</b><span>bonnes réponses aujourd'hui</span></div><div class="stat"><b>🔥 ${serie(s)}</b><span>jour(s) d'affilée</span></div><div class="stat"><b>${s.total ? Math.round(s.bons / s.total * 100) : 0} %</b><span>réussite totale (${s.bons}/${s.total})</span></div></div>
        <div class="qz-liste">${qs.map(({ i, q }, n) => {
          const r = rep[i], fait = r !== undefined;
          return `<div class="card qz ${fait ? (r === q[2] ? 'ok' : 'ko') : ''}"><div class="qz-tete"><span class="tag">${q[4]}</span><span class="stencil">Question ${n + 1}/5</span></div><h3>${H.esc(q[0])}</h3>
            <div class="qz-choix">${ordre(j, i).map((k, pos) => { const c = q[1][k]; return `<button class="qz-c ${fait && k === q[2] ? 'bonne' : ''} ${fait && k === r && r !== q[2] ? 'mauvaise' : ''}" data-q="${i}" data-k="${k}" ${fait ? 'disabled' : ''}><b>${'ABCD'[pos]}</b> ${H.esc(c)}</button>`; }).join('')}</div>
            ${fait ? `<div class="rp-bulle rpb-${r === q[2] ? 'ok' : 'faute'}">${r === q[2] ? '✔ Bonne réponse ! +10 €' : '✘ Raté.'} ${H.esc(q[3])}</div>` : ''}</div>`;
        }).join('')}</div>
        ${faites === 5 ? `<div class="card qz-fin"><h3>${bons === 5 ? '🏆 Sans faute !' : bons >= 3 ? '👍 Bien joué !' : '📚 À revoir'}</h3><p>${bons}/5 aujourd'hui, ${bons * 10} € gagnés. Reviens demain pour cinq nouvelles questions${serie(s) > 1 ? ` et garder ta série de ${serie(s)} jours` : ''}.</p></div>` : ''}`;
      H.$$('.qz-c', v).forEach(b => b.onclick = () => {
        const i = +b.dataset.q, k = +b.dataset.k, s2 = load(), r2 = s2.rep[j] = s2.rep[j] || {};
        if (r2[i] !== undefined) return;
        r2[i] = k; s2.total++; const ok = k === Q[i][2]; if (ok) { s2.bons++; s2.gains += 10; }
        const fini = Object.keys(r2).length === 5; if (fini) s2.jours[j] = qs.filter(x => r2[x.i] === x.q[2]).length;
        save(s2);
        H.journal?.log('quiz', `Borne quiz : ${ok ? 'bonne' : 'mauvaise'} réponse (${Q[i][4]})`); H.journal?.earn('quiz');
        if (fini && s2.jours[j] === 5) H.journal?.earn('quiz-parfait');
        if (serie(s2) >= 3) H.journal?.earn('assidu');
        if (ok) H.ambiance?.sound?.chime?.();
        const y = scrollY; H.rerender(); scrollTo(0, y);
      });
    },
  });
  H.quiz = { Q, questions, gains: () => load().gains, restantes: () => 5 - Object.keys(load().rep[jour()] || {}).length, serie: () => serie() };
})();
