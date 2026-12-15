// Salle 11 — Salle des vulnérabilités : CVSS 3.1, OWASP Top 10, CWE
(() => {
  const M = {
    AV: { label: 'Vecteur d\'attaque', opts: { N: ['Réseau', .85], A: ['Adjacent', .62], L: ['Local', .55], P: ['Physique', .2] } },
    AC: { label: 'Complexité', opts: { L: ['Faible', .77], H: ['Élevée', .44] } },
    PR: { label: 'Privilèges requis', opts: { N: ['Aucun', .85], L: ['Faibles', .62], H: ['Élevés', .27] } },
    UI: { label: 'Interaction utilisateur', opts: { N: ['Aucune', .85], R: ['Requise', .62] } },
    S:  { label: 'Portée', opts: { U: ['Inchangée', 0], C: ['Changée', 0] } },
    C:  { label: 'Confidentialité', opts: { N: ['Aucun', 0], L: ['Faible', .22], H: ['Élevé', .56] } },
    I:  { label: 'Intégrité', opts: { N: ['Aucun', 0], L: ['Faible', .22], H: ['Élevé', .56] } },
    A:  { label: 'Disponibilité', opts: { N: ['Aucun', 0], L: ['Faible', .22], H: ['Élevé', .56] } },
  };
  const HELP = {
    AV: 'Réseau : exploitable à distance par Internet. Adjacent : même réseau local ou Bluetooth. Local : il faut déjà une session sur la machine. Physique : il faut toucher l\'appareil.',
    AC: 'Élevée si l\'attaque dépend de conditions hors du contrôle de l\'attaquant (course, configuration rare, position de l\'homme du milieu).',
    PR: 'Le niveau de compte dont l\'attaquant a besoin avant d\'attaquer.',
    UI: 'Requise si une victime doit cliquer, ouvrir un fichier ou visiter une page (XSS, phishing).',
    S: 'Changée si la faille permet d\'atteindre un autre composant que celui vulnérable (XSS : faille dans le serveur, impact dans le navigateur ; évasion de VM).',
  };
  const roundup = x => { const i = Math.round(x * 100000); return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10; };
  function cvss(v) {
    const w = k => M[k].opts[v[k]][1];
    let pr = w('PR'); if (v.S === 'C') pr = { N: .85, L: .68, H: .5 }[v.PR];
    const iss = 1 - (1 - w('C')) * (1 - w('I')) * (1 - w('A'));
    const impact = v.S === 'U' ? 6.42 * iss : 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15);
    const expl = 8.22 * w('AV') * w('AC') * pr * w('UI');
    const base = impact <= 0 ? 0 : v.S === 'U' ? roundup(Math.min(impact + expl, 10)) : roundup(Math.min(1.08 * (impact + expl), 10));
    const sev = base === 0 ? ['Aucune', 'ok'] : base < 4 ? ['Faible', 'ok'] : base < 7 ? ['Moyenne', 'warn'] : base < 9 ? ['Élevée', 'bad'] : ['Critique', 'bad'];
    return { base, impact: Math.max(0, Math.round(impact * 10) / 10), expl: Math.round(expl * 10) / 10, sev, vector: 'CVSS:3.1/' + Object.keys(M).map(k => `${k}:${v[k]}`).join('/') };
  }
  function parseVector(s) {
    const v = {}; s.replace(/^CVSS:3\.[01]\//i, '').split('/').forEach(p => { const [k, x] = p.split(':'); if (M[k] && M[k].opts[x]) v[k] = x; });
    if (Object.keys(v).length !== 8) throw new Error('Vecteur incomplet : il faut AV, AC, PR, UI, S, C, I et A');
    return v;
  }
  const PRESETS = [
    ['Injection SQL sans authentification', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'],
    ['XSS réfléchi', 'AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N'],
    ['XSS stocké (compte requis)', 'AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N'],
    ['IDOR (lecture des données d\'autrui)', 'AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N'],
    ['Élévation de privilèges locale', 'AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H'],
    ['Déni de service à distance', 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H'],
    ['CSRF sur changement d\'e-mail', 'AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:H/A:N'],
    ['RCE avec évasion de conteneur', 'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H'],
  ];

  const OWASP = [
    ['A01', 'Contrôle d\'accès défaillant', 'IDOR, accès à /admin sans droit, élévation horizontale ou verticale, CORS trop permissif.', 'Refuser par défaut, vérifier côté serveur à chaque requête que l\'objet appartient à l\'utilisateur.', 'CWE-284, 639, 862'],
    ['A02', 'Défaillances cryptographiques', 'Données sensibles en clair, HTTP, MD5/SHA-1 pour les mots de passe, clés en dur.', 'TLS partout, bcrypt/Argon2 pour les mots de passe, chiffrement au repos, rotation des clés.', 'CWE-327, 328, 319'],
    ['A03', 'Injection', 'SQL, NoSQL, commande système, LDAP, XSS (inclus ici depuis 2021).', 'Requêtes préparées, échappement selon le contexte, validation par liste blanche.', 'CWE-79, 89, 78'],
    ['A04', 'Conception non sécurisée', 'Logique métier contournable : bon de réduction réutilisable, pas de limite sur la réinitialisation du mot de passe.', 'Modélisation des menaces dès la conception, cas d\'abus dans les tests.', 'CWE-840, 841'],
    ['A05', 'Mauvaise configuration', 'Page d\'erreur bavarde, listing de répertoires, comptes par défaut, en-têtes de sécurité absents, bucket S3 public.', 'Durcissement reproductible, configuration minimale, audit des en-têtes (salle web).', 'CWE-16, 611'],
    ['A06', 'Composants vulnérables et obsolètes', 'Bibliothèques avec CVE connues (Log4Shell), CMS jamais mis à jour.', 'Inventaire des dépendances (SBOM), npm audit / pip-audit / Trivy dans la CI.', 'CWE-1104'],
    ['A07', 'Identification et authentification', 'Force brute possible, mots de passe faibles acceptés, session non invalidée à la déconnexion.', 'MFA, limitation de tentatives, identifiants de session aléatoires et renouvelés.', 'CWE-287, 384, 307'],
    ['A08', 'Intégrité des logiciels et des données', 'Désérialisation non sûre, mises à jour non signées, pipeline CI compromis.', 'Signatures, vérification d\'intégrité, pas de désérialisation de données non fiables.', 'CWE-502, 829'],
    ['A09', 'Journalisation et surveillance insuffisantes', 'Pas de logs des connexions échouées, alertes jamais lues.', 'Journaliser les événements de sécurité, centraliser, alerter (salle SOC).', 'CWE-778'],
    ['A10', 'Falsification de requête côté serveur (SSRF)', 'Le serveur va chercher une URL fournie par l\'utilisateur : http://169.254.169.254/ pour voler les identifiants cloud.', 'Liste blanche de destinations, blocage des IP internes et de métadonnées, IMDSv2.', 'CWE-918'],
  ];
  const CWE = [
    [79, 'Cross-site Scripting (XSS)', 'Du script injecté s\'exécute dans le navigateur d\'une victime.'],
    [89, 'Injection SQL', 'La donnée utilisateur modifie la requête SQL.'],
    [78, 'Injection de commande système', 'La donnée est passée à un shell (system, exec, popen).'],
    [22, 'Traversée de chemin', '../ permet de lire des fichiers hors du dossier prévu.'],
    [352, 'Cross-Site Request Forgery (CSRF)', 'Un site tiers fait agir le navigateur de la victime à sa place.'],
    [434, 'Téléversement de fichier dangereux', 'Envoi d\'un .php exécuté par le serveur (webshell).'],
    [502, 'Désérialisation de données non fiables', 'Objet piégé qui exécute du code à la lecture (pickle, unserialize).'],
    [611, 'XXE (entités externes XML)', 'Le parseur XML lit des fichiers locaux ou fait des requêtes.'],
    [639, 'Contournement d\'autorisation par clé contrôlée (IDOR)', 'Changer un identifiant donne accès aux données d\'autrui.'],
    [798, 'Identifiants en dur', 'Mot de passe ou clé écrit dans le code (salle DevSecOps).'],
    [862, 'Autorisation manquante', 'Une fonction sensible ne vérifie pas les droits.'],
    [918, 'SSRF', 'Le serveur effectue une requête vers une URL contrôlée par l\'attaquant.'],
    [287, 'Authentification incorrecte', 'On peut se connecter sans les bons identifiants.'],
    [307, 'Tentatives d\'authentification non limitées', 'Force brute possible.'],
    [327, 'Algorithme cryptographique cassé', 'DES, RC4, MD5 pour des usages de sécurité.'],
    [200, 'Exposition d\'informations sensibles', 'Trace d\'erreur, version, données d\'autres utilisateurs.'],
    [400, 'Consommation de ressources incontrôlée', 'Déni de service par requêtes coûteuses.'],
    [787, 'Écriture hors limites', 'Débordement de tampon : corruption mémoire, souvent exécution de code.'],
    [416, 'Utilisation après libération', 'Mémoire libérée puis réutilisée : exécution de code possible.'],
    [20, 'Validation d\'entrée incorrecte', 'Racine de nombreuses autres CWE.'],
  ];

  H.register('vuln', {
    num: '11', name: 'Salle des vulnérabilités', tools: 'CVSS 3.1 · OWASP Top 10 · CWE',
    intro: 'Le bureau du triage. Une faille vient d\'être trouvée : combien est-elle grave, à quelle famille appartient-elle, et comment la corriger ?',
    render(v) {
      H.tabs(v, [
        { id: 'cvss', label: 'Calculateur CVSS 3.1', render(b) {
          let cur = parseVector(PRESETS[0][1]);
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Métriques de base</h3><div id="cv-m"></div></div>
            <div class="card"><h3>Score</h3><div id="cv-out"></div>
            <div class="row" style="margin-top:14px"><input id="cv-vec" style="flex:1" placeholder="Coller un vecteur CVSS:3.1/…"><button class="btn" id="cv-load">Importer</button></div>
            <label style="margin-top:10px">Exemples de failles<select id="cv-pre"><option value="">Choisir…</option>${PRESETS.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select></label></div></div>`;
          const mbox = H.$('#cv-m', b);
          const draw = () => {
            mbox.innerHTML = Object.entries(M).map(([k, m]) => `<div style="margin-bottom:10px"><div class="hint" style="margin:0 0 4px" ${HELP[k] ? `title="${H.esc(HELP[k])}"` : ''}>${m.label} <code>${k}</code>${HELP[k] ? ' ⓘ' : ''}</div><div class="seg">${Object.entries(m.opts).map(([o, [l]]) => `<button data-k="${k}" data-o="${o}" class="${cur[k] === o ? 'on' : ''}">${l}</button>`).join('')}</div></div>`).join('');
            const r = cvss(cur);
            H.$('#cv-out', b).innerHTML = `<div class="row"><span style="font-size:52px;font-weight:700;line-height:1;color:var(--${r.sev[1]})">${r.base.toFixed(1)}</span><span class="tag ${r.sev[1]}" style="font-size:15px">${r.sev[0]}</span></div>
              <div class="meter" style="margin:10px 0"><i style="width:${r.base * 10}%;background:var(--${r.sev[1]})"></i></div>
              <table class="kv"><tr><th>Sous-score impact</th><td>${r.impact.toFixed(1)}</td></tr><tr><th>Sous-score exploitabilité</th><td>${r.expl.toFixed(1)}</td></tr></table><div class="out" style="margin-top:10px">${r.vector}</div>`;
            H.setResult(`Score CVSS ${r.base} (${r.sev[0]})`, r.vector);
            H.$('#cv-out', b).appendChild(H.askBtn(() => 'Justifie chaque métrique de ce vecteur CVSS comme dans un rapport de pentest'));
          };
          mbox.onclick = e => { const t = e.target.closest('button[data-k]'); if (t) { cur[t.dataset.k] = t.dataset.o; draw(); } };
          H.$('#cv-load', b).onclick = () => { try { cur = parseVector(H.$('#cv-vec', b).value.trim()); draw(); } catch (e) { H.$('#cv-vec', b).value = e.message; } };
          H.$('#cv-pre', b).onchange = e => { if (e.target.value !== '') { cur = parseVector(PRESETS[+e.target.value][1]); draw(); } };
          draw();
        }},
        { id: 'owasp', label: 'OWASP Top 10', render(b) {
          b.innerHTML = '<p class="hint">OWASP Top 10 édition 2021 : les dix familles de risques les plus fréquentes dans les applications web.</p>' + OWASP.map(([id, n, ex, fix, cwe]) => `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0"><span class="tag warn">${id}</span> ${n}</h3><span class="hint" style="margin:0">${cwe}</span></div>
            <p style="margin:8px 0 4px"><b>Exemples :</b> ${ex}</p><p style="margin:0"><b>Se protéger :</b> ${fix}</p></div>`).join('');
        }},
        { id: 'cwe', label: 'CWE courantes', render(b) {
          b.innerHTML = `<div class="card"><h3>Les faiblesses les plus rencontrées</h3><div class="row"><input id="cw-q" style="flex:1" placeholder="Numéro ou mot-clé (79, injection, mémoire…)"></div><div class="scroll"><table class="kv" id="cw-t"></table></div></div>`;
          const draw = () => {
            const q = H.$('#cw-q', b).value.trim().toLowerCase().replace(/^cwe-?/, '');
            const rows = CWE.filter(c => !q || String(c[0]) === q || (c[1] + ' ' + c[2]).toLowerCase().includes(q));
            H.$('#cw-t', b).innerHTML = '<tr><th>CWE</th><th>Nom</th><th>En une phrase</th></tr>' + (rows.map(c => `<tr><td class="mono"><a href="https://cwe.mitre.org/data/definitions/${c[0]}.html" target="_blank" rel="noopener noreferrer">CWE-${c[0]}</a></td><td>${c[1]}</td><td>${c[2]}</td></tr>`).join('') || '<tr><td colspan="3">Rien trouvé.</td></tr>');
          };
          H.$('#cw-q', b).oninput = draw; draw();
        }},
      ]);
    },
    cvss, parseVector,
    kb: [
      [['cvss','score','gravite','gravité'], 'CVSS note la gravité intrinsèque d\'une faille de 0 à 10 : 0,1–3,9 faible, 4–6,9 moyenne, 7–8,9 élevée, 9–10 critique. Ce n\'est pas le risque : une faille à 9,8 sur une machine isolée peut passer après une 6,5 exposée sur Internet. Pour prioriser, croise avec EPSS (probabilité d\'exploitation) et la liste KEV de la CISA.'],
      [['portee','portée','scope'], 'Portée « Changée » quand l\'impact dépasse le composant vulnérable : un XSS est une faille du serveur, mais il s\'exécute dans le navigateur de la victime. Ça augmente le score et modifie le poids des privilèges.'],
      [['owasp','top 10','top10'], 'L\'OWASP Top 10 classe les familles de risques web. Depuis 2021, le contrôle d\'accès défaillant (A01) est premier, et le XSS est rangé dans Injection (A03).'],
      [['cwe','cve'], 'Une CWE est un type de faiblesse (CWE-89 = injection SQL). Une CVE est une faille précise dans un logiciel précis (CVE-2021-44228 = Log4Shell, de type CWE-502/917). Une CVE est notée avec CVSS.'],
      [['rapport','pentest','finding'], 'Une fiche de vulnérabilité de rapport : titre, gravité CVSS + vecteur, description, preuve (requête/réponse, capture), impact métier, recommandation, références (CWE, OWASP). Épingle le score au carnet pour la retrouver.'],
      [['ssrf'], 'SSRF : le serveur fait une requête vers une URL que tu contrôles. Cible classique dans le cloud : http://169.254.169.254/ (métadonnées, identifiants temporaires). Parade : liste blanche, blocage des plages internes, IMDSv2 sur AWS.'],
    ],
  });
})();
