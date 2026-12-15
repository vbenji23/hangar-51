// Salle 24 — Salle de cours : quiz et parcours guidés
(() => {
  // [question, [choix], index de la bonne réponse, explication]
  const QUIZ = {
    'Réseau': [
      ['Combien de machines utilisables dans un /26 ?', ['64', '62', '30', '126'], 1, '2^(32−26) = 64 adresses, moins l\'adresse réseau et la diffusion.'],
      ['Quel port utilise SMB ?', ['139 seulement', '3389', '445', '22'], 2, 'SMB moderne écoute sur le port 445 (139 pour l\'ancien NetBIOS).'],
      ['Que signifie une réponse SYN/ACK à un scan SYN ?', ['Port fermé', 'Port filtré', 'Port ouvert', 'Hôte éteint'], 2, 'SYN/ACK = un service accepte la connexion. RST = fermé, pas de réponse = filtré.'],
      ['Quel protocole transmet les identifiants en clair ?', ['SSH', 'FTP', 'HTTPS', 'SFTP'], 1, 'FTP envoie USER et PASS en clair ; SFTP et SSH chiffrent.'],
    ],
    'Encodages et crypto': [
      ['Le Base64 est…', ['un chiffrement', 'un hachage', 'un encodage', 'une signature'], 2, 'Base64 est réversible par n\'importe qui : ce n\'est qu\'une représentation.'],
      ['Pourquoi saler les mots de passe ?', ['Pour les rendre réversibles', 'Pour que deux mots de passe identiques aient des hachés différents', 'Pour les compresser', 'Pour accélérer la vérification'], 1, 'Le sel rend les tables arc-en-ciel inutiles et cache les mots de passe identiques.'],
      ['Quelle fonction choisir pour stocker des mots de passe ?', ['MD5', 'SHA-256', 'Argon2', 'Base64'], 2, 'Argon2 (ou bcrypt) est lente et salée par conception, contrairement à MD5 et SHA-256.'],
      ['Appliquer deux fois le même XOR avec la même clé…', ['double le chiffrement', 'redonne le texte d\'origine', 'est impossible', 'donne des zéros'], 1, 'A ⊕ K ⊕ K = A.'],
    ],
    'Web': [
      ['Quel en-tête empêche la lecture d\'un cookie en JavaScript ?', ['Secure', 'SameSite', 'HttpOnly', 'Path'], 2, 'HttpOnly bloque document.cookie, ce qui limite le vol de session par XSS.'],
      ['Changer ?id=12 en ?id=13 et voir le compte d\'un autre, c\'est…', ['un XSS', 'une IDOR', 'une CSRF', 'une SSRF'], 1, 'IDOR / BOLA : le serveur ne vérifie pas que l\'objet appartient à l\'utilisateur.'],
      ['La meilleure défense contre l\'injection SQL ?', ['Filtrer les apostrophes', 'Les requêtes préparées', 'Un WAF', 'Encoder en Base64'], 1, 'Les requêtes préparées séparent le code SQL des données.'],
      ['Dans un JWT, la charge utile est…', ['chiffrée', 'lisible par tous', 'hachée', 'secrète'], 1, 'Elle est seulement encodée en Base64url ; la signature empêche de la modifier, pas de la lire.'],
    ],
    'Phishing': [
      ['Quel mécanisme vérifie que le domaine affiché dans « From » est légitime ?', ['SPF seul', 'DKIM seul', 'DMARC', 'TLS'], 2, 'DMARC exige que le domaine du From soit aligné avec SPF ou DKIM.'],
      ['Dans https://secure.paypal.com.verif.top/login, le vrai domaine est…', ['paypal.com', 'secure.paypal.com', 'verif.top', 'login'], 2, 'On lit le domaine juste avant le premier « / » : verif.top.'],
      ['Un Reply-To différent du From sert souvent à…', ['accélérer l\'envoi', 'détourner les réponses vers l\'attaquant', 'chiffrer le mail', 'passer DKIM'], 1, 'Classique de la fraude au président : la réponse part chez l\'attaquant.'],
    ],
    'Défense et SOC': [
      ['Une connexion réussie juste après 30 échecs depuis la même IP indique…', ['un utilisateur distrait', 'une force brute réussie', 'un scan de ports', 'rien de grave'], 1, 'C\'est l\'alerte la plus grave des journaux SSH : le mot de passe a été trouvé.'],
      ['Que signifie l\'événement Windows 1102 ?', ['Connexion réussie', 'Journal de sécurité effacé', 'Service installé', 'Compte verrouillé'], 1, 'Effacement du journal de sécurité : un attaquant couvre ses traces.'],
      ['Dans une règle YARA, « 2 of them » signifie…', ['deux fichiers', 'au moins deux chaînes trouvées', 'deux règles', 'deux octets'], 1, 'Au moins deux des chaînes définies doivent correspondre.'],
      ['Première action face à un rançongiciel ?', ['Payer', 'Isoler les machines du réseau', 'Lancer un antivirus', 'Tout éteindre'], 1, 'Isoler sans éteindre : on stoppe la propagation en gardant la mémoire vive.'],
    ],
    'Système et cloud': [
      ['Pourquoi « find » en SUID root est-il dangereux ?', ['Il est lent', 'Il permet d\'obtenir un shell root', 'Il efface des fichiers', 'Il ouvre un port'], 1, 'find -exec lance une commande avec les droits root : GTFOBins le documente.'],
      ['« deploy ALL=(ALL) NOPASSWD: ALL » dans sudoers donne…', ['rien', 'root sans mot de passe', 'un accès SSH', 'des droits en lecture'], 1, 'Un compte compromis devient immédiatement root.'],
      ['Que permet IMDSv2 sur AWS ?', ['Chiffrer les disques', 'Protéger les identifiants de l\'instance contre le vol par SSRF', 'Accélérer le réseau', 'Sauvegarder S3'], 1, 'IMDSv2 exige un jeton de session, ce qu\'une SSRF simple ne peut pas obtenir.'],
      ['Action « * » et Resource « * » dans une politique IAM, c\'est…', ['du moindre privilège', 'un administrateur complet', 'une lecture seule', 'interdit par AWS'], 1, 'Tous les droits sur toutes les ressources.'],
    ],
    'Analyse et forensic': [
      ['Une entropie proche de 8 bits/octet indique…', ['du texte', 'des données chiffrées ou compressées', 'un fichier vide', 'du HTML'], 1, 'Le texte est vers 4-5 ; chiffré ou compressé, presque 8.'],
      ['Les 2 premiers octets « MZ » signalent…', ['un PDF', 'un exécutable Windows', 'une image PNG', 'un ZIP'], 1, '4D 5A = MZ, l\'en-tête des exécutables Windows.'],
      ['Avant d\'analyser une preuve, on…', ['l\'ouvre directement', 'calcule son empreinte et travaille sur une copie', 'la compresse', 'la renomme'], 1, 'Empreinte SHA-256 + copie + chaîne de garde.'],
      ['Où peut-on cacher un ZIP dans un PNG sans changer l\'image ?', ['Dans le nom', 'Après le bloc IEND', 'Dans la couleur', 'Impossible'], 1, 'Les visionneuses s\'arrêtent à IEND ; binwalk retrouve le reste.'],
    ],
    'Vulnérabilités': [
      ['Un score CVSS de 9,8 est…', ['faible', 'moyen', 'élevé', 'critique'], 3, '9,0 à 10 = critique.'],
      ['Différence entre CVE et CWE ?', ['Aucune', 'CVE = faille précise, CWE = type de faiblesse', 'CWE = faille précise', 'CVE = norme de chiffrement'], 1, 'CVE-2021-44228 est une faille ; CWE-89 est la famille « injection SQL ».'],
      ['La première catégorie de l\'OWASP Top 10 2021 ?', ['Injection', 'Contrôle d\'accès défaillant', 'XSS', 'Mauvaise configuration'], 1, 'A01 : Broken Access Control.'],
    ],
  };

  const PARCOURS = [
    { id: 'debutant', titre: 'Débutant : de l\'adresse IP au rapport', steps: [
      ['serveurs', 'cidr', 'Calcule le sous-réseau de 192.168.10.37/26', 'Calcul de sous-réseau'],
      ['chimie', null, 'Décode un texte en Base64 avec le labo', 'Chaîne de réactifs'],
      ['crypto', 'id', 'Identifie un hash', 'Identification de hash'],
      ['web', 'hdr', 'Audite les en-têtes HTTP d\'exemple', 'Audit des en-têtes HTTP'],
      ['vuln', 'cvss', 'Note une faille avec CVSS', 'Score CVSS'],
      ['journal', null, 'Écris un récit de ta session dans le journal de bord', '§récit'],
    ] },
    { id: 'soc', titre: 'Analyste SOC : un incident de bout en bout', steps: [
      ['courrier', 'mail', 'Analyse le mail suspect', 'Analyse de mail'],
      ['soc', null, 'Trie les alertes des journaux', 'Analyse SOC'],
      ['windows', 'ps', 'Décode la commande PowerShell', 'Décodage PowerShell'],
      ['detection', 'yara', 'Lance un scan YARA', 'Scan YARA'],
      ['forensic', null, 'Reconstruis la chronologie', 'Chronologie forensic'],
      ['crise', null, 'Termine un exercice de crise', 'Exercice de crise'],
    ] },
    { id: 'durcissement', titre: 'Administrateur : durcir son infrastructure', steps: [
      ['linux', 'sshd', 'Audite une configuration SSH', 'Audit Linux sshd_config'],
      ['linux', 'suid', 'Repère les binaires SUID dangereux', 'Audit Linux Binaires SUID'],
      ['certificats', 'suites', 'Évalue des suites TLS', 'Analyse de suites TLS'],
      ['devsecops', 'docker', 'Audite un Dockerfile', 'Audit Dockerfile'],
      ['cloud', 'iam', 'Audite une politique IAM', 'Audit de politique IAM'],
      ['deps', null, 'Scanne des dépendances', 'Scan de dépendances'],
    ] },
  ];
  const done = prefix => prefix === '§récit' ? H.journal.data.entries.length > 0 : H.journal.data.events.some(e => e.type === 'résultat' && e.text.startsWith(prefix));

  function quiz(b, theme) {
    const pool = theme === 'Tout' ? Object.values(QUIZ).flat() : QUIZ[theme];
    const qs = [...pool].sort(() => Math.random() - .5).slice(0, 5); let i = 0, ok = 0; const recap = [];
    const show = () => {
      if (i >= qs.length) {
        const pct = Math.round(ok / qs.length * 100);
        b.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Résultat : ${ok}/${qs.length}</h3><span class="tag ${pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'bad'}" style="font-size:16px;padding:3px 12px">${pct} %</span></div>
          ${recap.map(r => `<p style="margin:8px 0"><span class="tag ${r[1] ? 'ok' : 'bad'}">${r[1] ? '✔' : '✘'}</span> ${H.esc(r[0])}</p>`).join('')}<button class="btn primary" id="qz-again">Nouveau quiz</button></div>`;
        H.$('#qz-again', b).onclick = () => quiz(b, theme);
        H.setResult(`Quiz ${theme} (${ok}/${qs.length})`, recap.map(r => `${r[1] ? 'juste' : 'faux'} : ${r[0]}`).join('\n'));
        if (pct >= 80) H.journal.earn('eleve');
        return;
      }
      const [q, opts, good, why] = qs[i];
      b.innerHTML = `<div class="card"><p class="hint" style="margin:0">Question ${i + 1}/${qs.length} · ${H.esc(theme)}</p><h3>${H.esc(q)}</h3><div class="crise-choices">${opts.map((o, k) => `<button class="btn crise-c" data-k="${k}">${H.esc(o)}</button>`).join('')}</div><div id="qz-fb"></div></div>`;
      H.$$('[data-k]', b).forEach(x => x.onclick = () => {
        const k = +x.dataset.k, right = k === good; if (right) ok++; recap.push([q, right]);
        H.$$('[data-k]', b).forEach(y => { y.disabled = true; if (+y.dataset.k === good) y.classList.add('right'); else if (y === x) y.classList.add('wrong'); });
        H.$('#qz-fb', b).innerHTML = `<p style="margin:10px 0"><b>${right ? 'Bonne réponse.' : 'Raté.'}</b> ${H.esc(why)}</p><button class="btn primary" id="qz-next">${i + 1 < qs.length ? 'Question suivante' : 'Voir le résultat'}</button>`;
        H.$('#qz-next', b).onclick = () => { i++; show(); };
      });
    };
    show();
  }

  H.register('ecole', {
    num: '24', name: 'Salle de cours', tools: 'Quiz · Parcours guidés',
    intro: 'Des bancs, un tableau blanc couvert de schémas et un vieux rétroprojecteur. On y révise, et on suit des parcours qui font passer d\'une salle à l\'autre.',
    render(v) {
      H.tabs(v, [
        { id: 'quiz', label: 'Quiz', render(b) {
          b.innerHTML = `<div class="card"><h3>Choisis un thème</h3><div class="shelf">${['Tout', ...Object.keys(QUIZ)].map(t => `<button class="btn" data-t="${H.esc(t)}">${H.esc(t)} <span class="hint" style="margin:0">(${t === 'Tout' ? Object.values(QUIZ).flat().length : QUIZ[t].length})</span></button>`).join('')}</div><p class="hint">5 questions tirées au hasard. 80 % ou plus débloque un succès.</p></div><div id="qz-zone"></div>`;
          H.$$('[data-t]', b).forEach(x => x.onclick = () => quiz(H.$('#qz-zone', b), x.dataset.t));
        }},
        { id: 'parcours', label: 'Parcours guidés', render(b) {
          b.innerHTML = PARCOURS.map(p => {
            const n = p.steps.filter(s => done(s[3])).length;
            if (n === p.steps.length) H.journal.earn('diplome');
            return `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${H.esc(p.titre)}</h3><span class="tag ${n === p.steps.length ? 'ok' : 'warn'}">${n}/${p.steps.length}</span></div><div class="meter" style="margin:10px 0"><i style="width:${n / p.steps.length * 100}%;background:var(--accent)"></i></div>
              <ol class="steps">${p.steps.map(([room, tab, goal, prefix]) => { const d = done(prefix), r = H.rooms[room] || H.views[room]; return `<li class="${d ? 'done' : ''}"><span>${d ? '✔' : '○'}</span><div><b>${H.esc(goal)}</b><div class="hint" style="margin:0">${r ? H.esc(r.name || r.title) : ''}</div></div><a class="btn" href="#${room}${tab ? '-' + tab : ''}">${d ? 'Revoir' : 'Y aller'}</a></li>`; }).join('')}</ol></div>`;
          }).join('') + '<p class="hint">Les étapes se cochent toutes seules quand l\'outil a été utilisé (d\'après le journal de bord).</p>';
        }},
      ]);
    },
    QUIZ, PARCOURS,
    kb: [
      [['quiz','reviser','réviser'], 'Les quiz piochent 5 questions au hasard. Le thème « Tout » mélange toutes les salles : bon entraînement avant un partiel.'],
      [['parcours','par ou commencer','par où commencer','debutant','débutant'], 'Si tu débutes, suis le parcours « Débutant » de la salle de cours : il fait passer par les salles serveurs, chimie, crypto, web et vulnérabilités, puis te fait écrire un récit dans le journal.'],
    ],
  });
})();
