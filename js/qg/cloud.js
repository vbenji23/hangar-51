// Cloud Attack & Defense : un compte cloud simulé (style AWS) de l'entreprise fictive Nimbus.
// 1) Audit : repérer les mauvaises configurations (IAM, buckets, groupes de sécurité) et voir la correction.
// 2) Détection : lire les événements CloudTrail pour reconstituer une attaque.
(() => {
  const KEY = 'h51-cloudlab';
  const load = () => { try { return { coche: {}, valide: false, rep: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { coche: {}, valide: false, rep: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const J = o => JSON.stringify(o, null, 2);

  // [id, catégorie, nom, résumé, configuration, problème ?, gravité, explication, correction]
  const RES = [
    ['root', 'IAM', 'Compte root', 'Le compte « super-administrateur » du compte cloud', { MFA: false, AccessKeys: 1, DerniereUtilisation: 'hier' }, true, 'critique', 'Le compte root n\'a pas de MFA et possède une clé d\'accès. Il ne devrait servir presque jamais, avec MFA matériel et sans clé.', { MFA: 'matériel', AccessKeys: 0 }],
    ['alice', 'IAM', 'Utilisateur dev-alice', 'Développeuse front-end', { Groupes: ['developpeurs'], Politiques: [{ Effect: 'Allow', Action: '*', Resource: '*' }], MFA: true }, true, 'haute', 'Action « * » sur Resource « * » : c\'est un administrateur complet. Principe du moindre privilège : seulement les services dont elle a besoin.', { Politiques: [{ Effect: 'Allow', Action: ['s3:GetObject', 's3:PutObject'], Resource: 'arn:aws:s3:::nimbus-site-dev/*' }] }],
    ['ci', 'IAM', 'Utilisateur ci-deploy', 'Compte technique du pipeline de déploiement', { AccessKey: { Age: '412 jours', Rotation: 'jamais' }, Politiques: [{ Effect: 'Allow', Action: ['ecs:UpdateService', 'ecr:PutImage'], Resource: 'arn:aws:ecs:eu-west-3:111122223333:service/web' }] }, true, 'moyenne', 'Les droits sont bien limités, mais la clé d\'accès n\'a jamais été changée en plus d\'un an. Une clé longue durée qui fuit (dépôt Git, log) reste valable indéfiniment.', { AccessKey: 'remplacée par un rôle OIDC temporaire, sans clé permanente' }],
    ['bob', 'IAM', 'Utilisateur ops-bob', 'Administrateur système', { Politiques: ['AdministratorAccess'], MFA: true, ConditionMFA: true, DerniereConnexion: 'ce matin' }, false, '', 'Bob est administrateur, c\'est son métier, et il utilise la MFA. Rien d\'anormal.', null],
    ['role', 'IAM', 'Rôle lambda-export', 'Rôle utilisé par une fonction d\'export', { Trust: { Effect: 'Allow', Principal: { AWS: '*' }, Action: 'sts:AssumeRole' }, Politiques: ['AmazonS3FullAccess'] }, true, 'critique', 'La relation de confiance accepte « Principal : * » : n\'importe quel compte cloud du monde peut endosser ce rôle et obtenir un accès complet à S3.', { Trust: { Principal: { Service: 'lambda.amazonaws.com' } } }],
    ['site', 'S3', 'Bucket nimbus-site-public', 'Héberge le site vitrine statique', { AccesPublic: 'lecture', Politique: { Effect: 'Allow', Principal: '*', Action: 's3:GetObject', Resource: 'arn:aws:s3:::nimbus-site-public/*' }, Contenu: 'index.html, images, css' }, false, '', 'Piège ! Un site web public doit être lisible par tous, et il ne contient que des pages publiques. C\'est voulu.', null],
    ['backups', 'S3', 'Bucket nimbus-backups-prod', 'Sauvegardes de la base de données clients', { AccesPublic: 'lecture', Politique: { Effect: 'Allow', Principal: '*', Action: 's3:GetObject', Resource: 'arn:aws:s3:::nimbus-backups-prod/*' }, Chiffrement: 'aucun' }, true, 'critique', 'Des sauvegardes de données clients lisibles par n\'importe qui sur Internet : c\'est la cause de nombreuses fuites réelles.', { BlockPublicAccess: true, Politique: 'supprimée', Chiffrement: 'SSE-KMS' }],
    ['logs', 'S3', 'Bucket nimbus-logs', 'Stocke les journaux CloudTrail', { AccesPublic: 'aucun', Versioning: false, ObjectLock: false }, true, 'moyenne', 'Sans versioning ni verrouillage, un attaquant qui a les droits peut effacer les journaux qui le trahissent.', { Versioning: true, ObjectLock: 'mode conformité, 90 jours' }],
    ['sgssh', 'Réseau', 'Groupe de sécurité admin-ssh', 'Accès d\'administration aux serveurs', { Entrant: [{ Port: 22, Source: '0.0.0.0/0' }] }, true, 'haute', 'SSH ouvert au monde entier : les robots de force brute le trouveront en quelques minutes.', { Entrant: [{ Port: 22, Source: '10.0.0.0/16 (VPN)' }] }],
    ['sgweb', 'Réseau', 'Groupe de sécurité web', 'Répartiteur de charge du site', { Entrant: [{ Port: 443, Source: '0.0.0.0/0' }, { Port: 80, Source: '0.0.0.0/0' }] }, false, '', 'Un site web doit être joignable par tous sur 80 et 443. Normal.', null],
    ['trail', 'Journalisation', 'CloudTrail principal', 'Journal de toutes les actions du compte', { Actif: true, MultiRegion: false, ValidationIntegrite: false }, true, 'moyenne', 'Le journal ne couvre qu\'une région : une attaque dans une autre région passerait inaperçue. Et sans validation d\'intégrité, on ne peut pas prouver qu\'il n\'a pas été modifié.', { MultiRegion: true, ValidationIntegrite: true }],
  ];
  // événements CloudTrail (fictifs)
  const CT = [
    ['2026-12-15T22:01:12Z', 'ConsoleLogin', 'ops-bob', '10.0.0.15', 'eu-west-3', 'MFAUsed: Yes · Success'],
    ['2026-12-16T02:47:03Z', 'ConsoleLogin', 'root', '198.51.100.23', 'eu-west-3', 'MFAUsed: No · Success'],
    ['2026-12-16T02:47:40Z', 'ListBuckets', 'root', '198.51.100.23', 'eu-west-3', '11 buckets'],
    ['2026-12-16T02:48:15Z', 'StopLogging', 'root', '198.51.100.23', 'eu-west-3', 'trailName: nimbus-trail'],
    ['2026-12-16T02:48:16Z', 'GetBucketPolicy', 'root', '198.51.100.23', 'eu-west-3', 'bucket: nimbus-backups-prod'],
    ['2026-12-16T02:49:02Z', 'GetObject', 'root', '198.51.100.23', 'eu-west-3', 'nimbus-backups-prod/db-2026-12-15.sql.gz (×214 objets)'],
    ['2026-12-16T02:55:31Z', 'CreateAccessKey', 'root', '198.51.100.23', 'eu-west-3', 'userName: ci-deploy'],
    ['2026-12-16T02:56:10Z', 'RunInstances', 'ci-deploy', '198.51.100.23', 'ap-southeast-1', '20 × c5.4xlarge (minage de cryptomonnaie ?)'],
    ['2026-12-16T07:30:44Z', 'ConsoleLogin', 'dev-alice', '10.0.0.31', 'eu-west-3', 'MFAUsed: Yes · Success'],
    ['2026-12-16T07:31:02Z', 'PutObject', 'dev-alice', '10.0.0.31', 'eu-west-3', 'nimbus-site-dev/index.html'],
    ['2026-12-16T08:02:19Z', 'StartLogging', 'ops-bob', '10.0.0.15', 'eu-west-3', 'trailName: nimbus-trail'],
  ];
  const QD = [
    ['ip', 'Depuis quelle adresse IP l\'attaquant s\'est-il connecté ?', ['198.51.100.23']],
    ['compte', 'Avec quel compte, et sans MFA ?', ['root']],
    ['api', 'Quelle action (API) a désactivé la journalisation ?', ['stoplogging']],
    ['bucket', 'Quel bucket a été vidé ?', ['nimbus-backups-prod']],
    ['cle', 'Pour quel utilisateur l\'attaquant a-t-il créé une nouvelle clé d\'accès ?', ['ci-deploy']],
    ['region', 'Dans quelle région a-t-il lancé des machines, sans doute pour passer inaperçu ?', ['ap-southeast-1']],
  ];
  const norm = x => String(x).toLowerCase().replace(/\s+/g, '');

  let ong = 'audit', filtre = '';
  H.view('cloudlab', {
    title: 'Cloud Attack & Defense', icon: 'cloudlab', sub: 'IAM · buckets · CloudTrail', zone: 'Laboratoires',
    render(v) {
      const draw = () => {
        const s = load();
        let corps;
        if (ong === 'audit') {
          const vrai = RES.filter(r => r[5]), trouves = vrai.filter(r => s.coche[r[0]]).length, faux = RES.filter(r => !r[5] && s.coche[r[0]]).length;
          corps = `<p class="hint">Coche chaque ressource qui pose un <b>problème de sécurité</b>, puis valide l'audit. Attention : certaines configurations ont l'air dangereuses mais sont normales.</p>
            ${['IAM', 'S3', 'Réseau', 'Journalisation'].map(cat => `<h3 class="fb-titre">${{ IAM: '👤 Identités et droits (IAM)', S3: '🪣 Stockage (buckets S3)', Réseau: '🧱 Réseau (groupes de sécurité)', Journalisation: '📜 Journalisation' }[cat]}</h3><div class="cl-res">${RES.filter(r => r[1] === cat).map(([id, , n, d, conf, pb, grav, expl, corr]) => `<div class="card cl-r ${s.valide ? (pb ? (s.coche[id] ? 'bon' : 'rate') : (s.coche[id] ? 'fp' : '')) : ''}"><label class="cl-tete"><input type="checkbox" data-c="${id}" ${s.coche[id] ? 'checked' : ''} ${s.valide ? 'disabled' : ''}><b>${n}</b></label><small class="hint">${d}</small><pre class="cl-json">${H.esc(J(conf))}</pre>${s.valide ? `<div class="cl-ex">${pb ? `<span class="ti-v rouge">${grav}</span> ` : '<span class="ti-v vert">conforme</span> '}${expl}${corr ? `<details><summary>✅ Correction</summary><pre class="cl-json ok">${H.esc(J(corr))}</pre></details>` : ''}</div>` : ''}</div>`).join('')}</div>`).join('')}
            <div class="row" style="gap:8px;margin-top:12px">${s.valide ? `<div class="rp-bulle rpb-${trouves === vrai.length && !faux ? 'ok' : 'info'}" style="flex:1">${trouves}/${vrai.length} problèmes trouvés${faux ? `, ${faux} faux positif(s)` : ''}. ${trouves === vrai.length && !faux ? '🏆 Audit parfait !' : 'Lis les explications sous chaque ressource.'}</div><button class="btn" id="cl-re">↺ Recommencer l'audit</button>` : '<button class="btn primary" id="cl-val">✅ Valider l\'audit</button>'}</div>`;
        } else {
          const L = CT.filter(e => !filtre || e.join(' ').toLowerCase().includes(filtre.toLowerCase()));
          corps = `<div class="card"><p>Mardi matin, la facture cloud de Nimbus a explosé et des données clients circulent sur un forum. Voici les événements CloudTrail de la nuit. Retrouve ce qui s'est passé.</p><div class="pl-filtre ${filtre ? 'ok' : ''}"><span>Recherche</span><input id="cl-f" value="${H.esc(filtre)}" placeholder="ex. root, 198.51.100.23, GetObject…" spellcheck="false"><button class="btn" id="cl-x">✕</button></div>
            <div class="pl-liste" style="margin-top:8px"><table><thead><tr><th>Heure (UTC)</th><th>Événement</th><th>Identité</th><th>IP source</th><th>Région</th><th>Détails</th></tr></thead><tbody>${L.map(([t, e, u, ip, r, d]) => `<tr class="${/StopLogging|CreateAccessKey|RunInstances/.test(e) ? 'rst' : ''}"><td>${t.slice(5, 16).replace('T', ' ')}</td><td><b>${e}</b></td><td>${u}</td><td>${ip}</td><td>${r}</td><td>${H.esc(d)}</td></tr>`).join('')}</tbody></table></div></div>
            <div class="card"><h3>❓ L'enquête (${QD.filter(q => s.rep[q[0]]).length}/${QD.length})</h3>${QD.map(([id, q]) => s.rep[id] ? `<div class="pl-q ok"><b>${q}</b><p class="mono" style="color:var(--ok);margin:4px 0">✔ ${H.esc(s.rep[id])}</p></div>` : `<div class="pl-q"><b>${q}</b><div class="row" style="gap:6px;margin-top:4px"><input class="cl-r-in" data-q="${id}" placeholder="Ta réponse" style="flex:1;min-width:120px"><button class="btn" data-ok="${id}">OK</button></div><p class="hint" data-fb="${id}"></p></div>`).join('')}
            ${QD.every(q => s.rep[q[0]]) ? '<div class="rp-bulle rpb-ok">🏁 Attaque reconstituée : connexion root sans MFA → journalisation coupée → vol des sauvegardes → nouvelle clé pour garder l\'accès → minage dans une région lointaine. Les corrections de l\'onglet Audit auraient bloqué presque tout ça.</div>' : ''}<p class="hint">10 € par bonne réponse.</p></div>`;
        }
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">Laboratoires avancés</div><h1>Cloud Attack &amp; Defense</h1><p>Un compte cloud simulé, inspiré d'AWS, appartenant à l'entreprise fictive Nimbus. Côté défense, tu audites les identités, les droits, les buckets et le réseau. Côté attaque, tu lis les journaux CloudTrail pour comprendre comment un attaquant a exploité ces erreurs.</p></div>${H.banner('cloudlab', '#eb5757')}</div>
          <div class="bq-onglets"><button class="btn ${ong === 'audit' ? 'primary' : ''}" data-ong="audit">🛡️ Audit de configuration</button><button class="btn ${ong === 'detect' ? 'primary' : ''}" data-ong="detect">🔎 Détection (CloudTrail)</button></div>${corps}`;
        H.$$('[data-ong]', v).forEach(b => b.onclick = () => { ong = b.dataset.ong; draw(); });
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = load(); s2.coche[c.dataset.c] = c.checked; save(s2); });
        H.$('#cl-val', v)?.addEventListener('click', () => {
          const s2 = load(); s2.valide = true; const vrai = RES.filter(r => r[5]), tr = vrai.filter(r => s2.coche[r[0]]).length, fp = RES.filter(r => !r[5] && s2.coche[r[0]]).length;
          if (!s2.auditPaye) { s2.gains += tr * 5; s2.auditPaye = true; } save(s2);
          H.journal?.log('cloud', `Cloud Attack & Defense : audit validé (${tr}/${vrai.length} problèmes, ${fp} faux positif(s))`); H.journal?.earn('cloud-audit'); if (tr === vrai.length && !fp) H.journal?.earn('cloud-parfait');
          draw(); scrollTo(0, 0);
        });
        H.$('#cl-re', v)?.addEventListener('click', () => { const s2 = load(); s2.coche = {}; s2.valide = false; save(s2); draw(); });
        const f = H.$('#cl-f', v); if (f) { f.oninput = () => { filtre = f.value; const p = f.selectionStart; draw(); const g = H.$('#cl-f', v); g.focus(); g.setSelectionRange(p, p); }; }
        H.$('#cl-x', v)?.addEventListener('click', () => { filtre = ''; draw(); });
        H.$$('[data-ok]', v).forEach(b => { const id = b.dataset.ok, q = QD.find(x => x[0] === id), inp = H.$(`.cl-r-in[data-q="${id}"]`, v), fb = H.$(`[data-fb="${id}"]`, v);
          const ok = () => { if (q[2].includes(norm(inp.value))) { const s2 = load(); if (!s2.rep[id]) { s2.rep[id] = inp.value.trim(); s2.gains += 10; save(s2); } H.journal?.log('cloud', `Cloud Attack & Defense : « ${q[1]} » résolu`); if (QD.every(x => s2.rep[x[0]])) H.journal?.earn('cloud-detect'); H.ambiance?.sound?.chime?.(); draw(); } else { fb.textContent = inp.value.trim() ? '✘ Pas tout à fait.' : 'Écris une réponse.'; fb.style.color = 'var(--warn)'; } };
          b.onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); }; });
      };
      draw();
    },
  });
  H.cloudlab = { gains: () => load().gains };
})();
