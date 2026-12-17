// Laboratoire Active Directory : un domaine Windows simulé (H51.LOCAL, fictif).
// Annuaire des comptes et groupes, graphe des appartenances, fonctionnement de Kerberos,
// et audit des erreurs de configuration classiques, côté défense.
(() => {
  const KEY = 'h51-adlab';
  const load = () => { try { return { coche: {}, valide: false, rep: {}, gains: 0, kstep: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { coche: {}, valide: false, rep: {}, gains: 0, kstep: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  const GROUPES = {
    'Admins du domaine': { membres: ['Administrateur', 'Admins IT'], priv: true, desc: 'Contrôle total du domaine' },
    'Admins IT': { membres: ['a.leroy', 'Support N2'], priv: true, desc: 'Groupe imbriqué dans Admins du domaine' },
    'Support N2': { membres: ['Helpdesk'], priv: true, desc: 'Groupe imbriqué dans Admins IT' },
    'Helpdesk': { membres: ['stagiaire2024', 'p.nguyen'], priv: false, desc: 'Réinitialisation des mots de passe des utilisateurs' },
    'Comptabilité': { membres: ['m.durand', 'j.martin'], priv: false, desc: 'Service comptable' },
    'Utilisateurs du domaine': { membres: ['tous les comptes'], priv: false, desc: 'Groupe par défaut' },
  };
  // [id, type, nom, attributs affichés, problème ?, gravité, explication, correction]
  const OBJ = [
    ['admin', 'utilisateur', 'Administrateur', { Actif: true, MotDePasseModifie: 'il y a 2 mois', MFA: 'carte à puce', Groupes: ['Admins du domaine'] }, false, '', 'Compte d\'administration intégré, protégé et utilisé seulement en cas d\'urgence. Rien à signaler.', ''],
    ['krbtgt', 'utilisateur', 'krbtgt', { Actif: false, MotDePasseModifie: 'il y a 11 ans (2015)', Role: 'clé de chiffrement de tous les tickets Kerberos (TGT)' }, true, 'haute', 'Le compte krbtgt signe tous les tickets d\'authentification. Si son secret a fuité un jour, des « golden tickets » restent valables tant qu\'il n\'est pas changé. On le renouvelle régulièrement, deux fois de suite.', 'Changer le mot de passe de krbtgt deux fois, à 24 h d\'intervalle.'],
    ['svcsql', 'utilisateur', 'svc_sql', { Actif: true, SPN: 'MSSQLSvc/sql01.h51.local:1433', MotDePasseModifie: 'il y a 6 ans', Chiffrement: 'RC4 autorisé', Groupes: ['Admins du domaine'] }, true, 'critique', 'Compte de service avec un SPN : n\'importe quel utilisateur du domaine peut demander un ticket de service chiffré avec son mot de passe, puis tenter de le casser hors ligne (« Kerberoasting »). Vieux mot de passe, RC4 et membre des Admins du domaine : le pire cas.', 'Utiliser un gMSA (mot de passe de 120 caractères changé automatiquement), forcer AES, retirer des Admins du domaine.'],
    ['jmartin', 'utilisateur', 'j.martin', { Actif: true, Options: ['DONT_REQUIRE_PREAUTH'], Groupes: ['Comptabilité'] }, true, 'haute', 'La pré-authentification Kerberos est désactivée : n\'importe qui peut demander un ticket pour ce compte sans connaître son mot de passe, puis tenter de le casser hors ligne (« AS-REP roasting »).', 'Réactiver la pré-authentification Kerberos (décocher l\'option).'],
    ['stag', 'utilisateur', 'stagiaire2024', { Actif: true, Description: 'Stagiaire été 2024 · mdp : Bienvenue2024!', DerniereConnexion: 'il y a 3 jours', Groupes: ['Helpdesk'] }, true, 'critique', 'Un mot de passe écrit dans le champ Description, lisible par tous les utilisateurs du domaine ! Et via Helpdesk → Support N2 → Admins IT → Admins du domaine, ce stagiaire est en réalité administrateur du domaine.', 'Vider la description, changer le mot de passe, désactiver le compte (stage terminé), corriger l\'imbrication des groupes.'],
    ['ancien', 'utilisateur', 'ancien.dg', { Actif: true, DerniereConnexion: 'il y a 2 ans', MotDePasseNExpireJamais: true, Groupes: ['Utilisateurs du domaine'] }, true, 'moyenne', 'Compte d\'un ancien directeur toujours actif, avec un mot de passe qui n\'expire jamais : une porte d\'entrée que personne ne surveille.', 'Désactiver le compte, puis le supprimer après la période de rétention.'],
    ['mdurand', 'utilisateur', 'm.durand', { Actif: true, DerniereConnexion: 'aujourd\'hui', MotDePasseModifie: 'il y a 1 mois', Groupes: ['Comptabilité'] }, false, '', 'Compte normal d\'une utilisatrice active.', ''],
    ['print', 'ordinateur', 'SRV-PRINT$', { Systeme: 'Windows Server 2012 R2', Delegation: 'non contrainte (TRUSTED_FOR_DELEGATION)' }, true, 'haute', 'Délégation non contrainte : ce serveur garde en mémoire le TGT de chaque utilisateur qui s\'y connecte, y compris les administrateurs. Compromettre ce serveur revient à pouvoir usurper n\'importe qui. En plus, son système n\'est plus mis à jour.', 'Passer en délégation contrainte, mettre les comptes sensibles dans « Protected Users », migrer le serveur.'],
    ['dc', 'ordinateur', 'DC01$', { Systeme: 'Windows Server 2022', Role: 'Contrôleur de domaine', Delegation: 'non contrainte (par défaut pour un DC)' }, false, '', 'Piège ! Les contrôleurs de domaine ont toujours la délégation non contrainte : c\'est normal pour eux.', ''],
    ['gpo', 'stratégie', 'GPO « Mots de passe »', { LongueurMinimale: 6, Complexite: false, Verrouillage: 'jamais' }, true, 'haute', 'Mots de passe de 6 caractères sans complexité et aucun verrouillage après des échecs : la force brute devient facile.', 'Au moins 12 caractères (ou phrases de passe), verrouillage après 10 échecs, liste de mots de passe interdits.'],
    ['graph', 'groupe', 'Imbrication Helpdesk → Admins du domaine', { Chaine: 'Helpdesk ∈ Support N2 ∈ Admins IT ∈ Admins du domaine' }, true, 'critique', 'Les groupes imbriqués donnent des droits cachés : tout le Helpdesk est administrateur du domaine sans que personne ne l\'ait voulu. C\'est exactement ce que des outils comme BloodHound ou PingCastle mettent en évidence.', 'Retirer Support N2 d\'Admins IT, déléguer au Helpdesk uniquement la réinitialisation des mots de passe sur l\'OU des utilisateurs.'],
  ];
  const ETAPES = [
    ['AS-REQ', 'Client → KDC (contrôleur de domaine)', 'm.durand ouvre sa session. Son poste demande un ticket d\'authentification (TGT). Avec la pré-authentification, il chiffre l\'heure actuelle avec la clé dérivée du mot de passe de m.durand.', 'Événement 4768 sur le DC. Échecs de pré-authentification : 4771.'],
    ['AS-REP', 'KDC → Client', 'Le DC vérifie l\'horodatage et renvoie un TGT, chiffré avec la clé du compte krbtgt. Le client ne peut pas le lire : il le présentera plus tard comme un badge.', 'Si la pré-authentification est désactivée, cette réponse contient une partie chiffrée avec le mot de passe de l\'utilisateur, qui peut être cassée hors ligne.'],
    ['TGS-REQ', 'Client → KDC', 'm.durand veut accéder au serveur SQL. Son poste présente le TGT et demande un ticket de service pour le SPN MSSQLSvc/sql01.', 'Événement 4769. Beaucoup de 4769 en RC4 (type 0x17) en peu de temps : signe de Kerberoasting.'],
    ['TGS-REP', 'KDC → Client', 'Le DC renvoie un ticket de service, chiffré avec la clé du compte de service (svc_sql).', 'C\'est pour ça qu\'un compte de service doit avoir un mot de passe très long : tout utilisateur peut obtenir ce ticket.'],
    ['AP-REQ', 'Client → Serveur SQL', 'Le poste présente le ticket de service au serveur SQL, qui le déchiffre avec sa propre clé : l\'accès est accordé sans que le mot de passe ne circule jamais sur le réseau.', 'Le serveur ne contacte même pas le DC : il fait confiance au ticket.'],
  ];
  const QK = [
    ['tgt', 'Le TGT est chiffré avec la clé de quel compte ?', ['krbtgt']],
    ['tgs', 'Le ticket de service pour sql01 est chiffré avec la clé de quel compte ?', ['svc_sql', 'svcsql']],
    ['ev', 'Quel numéro d\'événement correspond à une demande de ticket de service ?', ['4769']],
  ];
  const norm = x => String(x).toLowerCase().replace(/\s+/g, '');

  function graphe() {
    const N = [['Helpdesk', 40, 40], ['Support N2', 230, 40], ['Admins IT', 420, 40], ['Admins du domaine', 610, 40], ['stagiaire2024', 40, 140], ['p.nguyen', 40, 190], ['a.leroy', 420, 140], ['Administrateur', 610, 140]];
    const pos = Object.fromEntries(N.map(([n, x, y]) => [n, [x, y]]));
    const A = [['stagiaire2024', 'Helpdesk'], ['p.nguyen', 'Helpdesk'], ['Helpdesk', 'Support N2'], ['Support N2', 'Admins IT'], ['Admins IT', 'Admins du domaine'], ['a.leroy', 'Admins IT'], ['Administrateur', 'Admins du domaine']];
    return `<svg class="ad-graphe" viewBox="0 0 760 250" role="img" aria-label="Graphe d'appartenance aux groupes"><defs><marker id="ad-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#9aa5b1"/></marker></defs>
      ${A.map(([a, b]) => { const [x1, y1] = pos[a], [x2, y2] = pos[b]; const chemin = ['stagiaire2024', 'Helpdesk', 'Support N2', 'Admins IT'].includes(a); return `<line x1="${x1 + 75}" y1="${y1 + 16}" x2="${x2 + (x2 > x1 ? 0 : 75)}" y2="${y2 + 16}" stroke="${chemin ? '#eb5757' : '#9aa5b1'}" stroke-width="${chemin ? 2.5 : 1.5}" marker-end="url(#ad-fl)" ${chemin ? 'stroke-dasharray="6 4" class="ad-chemin"' : ''}/>`; }).join('')}
      ${N.map(([n, x, y]) => { const g = GROUPES[n], priv = n === 'Admins du domaine' || n === 'Admins IT'; return `<g transform="translate(${x} ${y})"><rect width="150" height="32" rx="${g ? 6 : 16}" fill="${priv ? '#3a1a1a' : g ? '#1d2a3a' : '#2a2f36'}" stroke="${priv ? '#eb5757' : g ? '#56ccf2' : '#9aa5b1'}"/><text x="75" y="20" text-anchor="middle" font-size="12" fill="#e8e3d6">${g ? '👥 ' : '👤 '}${n}</text></g>`; }).join('')}
      <text x="40" y="244" font-size="11" fill="#eb5757">— chemin d'attaque : stagiaire2024 → … → Admins du domaine</text></svg>`;
  }

  let ong = 'annuaire';
  const ONG = [['annuaire', '📇 Annuaire'], ['graphe', '🕸️ Groupes et chemins'], ['kerberos', '🎟️ Kerberos'], ['audit', '🛡️ Audit']];
  H.view('adlab', {
    title: 'Laboratoire Active Directory', icon: 'adlab', sub: 'Domaine H51.LOCAL simulé', zone: 'Laboratoires',
    render(v) {
      const draw = () => {
        const s = load(); let corps;
        if (ong === 'annuaire') corps = `<div class="card"><h3>📇 Comptes, ordinateurs et stratégies de H51.LOCAL</h3><p class="hint">Un domaine Active Directory centralise les comptes, les groupes, les ordinateurs et les règles (GPO) d'une entreprise. Tout utilisateur authentifié peut lire la plupart de ces attributs : un attaquant aussi.</p><div class="cl-res">${OBJ.filter(o => o[1] !== 'groupe').map(([, t, n, at]) => `<div class="card cl-r"><div class="cl-tete"><span class="tag">${t}</span><b>${H.esc(n)}</b></div><table class="sc-tab">${Object.entries(at).map(([k, x]) => `<tr><td>${k}</td><td>${H.esc(Array.isArray(x) ? x.join(', ') : String(x))}</td></tr>`).join('')}</table></div>`).join('')}</div>
          <h3 class="fb-titre">👥 Groupes</h3><table class="sc-tab">${Object.entries(GROUPES).map(([n, g]) => `<tr><td><b>${n}</b>${g.priv ? ' <span class="ti-v rouge">privilégié</span>' : ''}</td><td>${g.membres.join(', ')}</td><td class="hint">${g.desc}</td></tr>`).join('')}</table></div>`;
        else if (ong === 'graphe') corps = `<div class="card"><h3>🕸️ Qui est vraiment administrateur ?</h3><p class="hint">Les flèches signifient « est membre de ». Suis-les : un groupe membre d'un groupe hérite de ses droits.</p>${graphe()}<p>La liste officielle des Admins du domaine ne montre que <b>Administrateur</b> et <b>Admins IT</b>. Mais en déroulant les groupes imbriqués, <b>tout le Helpdesk</b>, stagiaire compris, est administrateur du domaine. Les outils d'audit comme BloodHound ou PingCastle dessinent ce genre de chemins pour les défenseurs.</p></div>`;
        else if (ong === 'kerberos') { const k = s.kstep;
          corps = `<div class="card"><h3>🎟️ Kerberos, étape par étape</h3><div class="ad-k"><div class="ad-acteurs"><span class="${[0, 1, 2, 3].includes(k) ? 'on' : ''}">💻 Poste de m.durand</span><span class="${[0, 1, 2, 3].includes(k) ? 'on' : ''}">🏛️ DC01 (KDC)</span><span class="${k === 4 ? 'on' : ''}">🗄️ sql01</span></div>
            <div class="ad-etapes">${ETAPES.map(([n], i) => `<button class="ad-e ${i === k ? 'on' : ''} ${i < k ? 'fait' : ''}" data-k="${i}">${i + 1}. ${n}</button>`).join('')}</div>
            <div class="ad-detail"><h4>${ETAPES[k][0]} · ${ETAPES[k][1]}</h4><p>${ETAPES[k][2]}</p><p class="rd-indice">🛡️ ${ETAPES[k][3]}</p></div>
            <div class="row" style="gap:6px"><button class="btn" data-kk="-1" ${k ? '' : 'disabled'}>← Précédent</button><button class="btn primary" data-kk="1" ${k < 4 ? '' : 'disabled'}>Suivant →</button></div></div></div>
            <div class="card"><h3>❓ As-tu compris ?</h3>${QK.map(([id, q]) => s.rep[id] ? `<div class="pl-q ok"><b>${q}</b><p class="mono" style="color:var(--ok);margin:4px 0">✔ ${H.esc(s.rep[id])}</p></div>` : `<div class="pl-q"><b>${q}</b><div class="row" style="gap:6px;margin-top:4px"><input class="ad-r" data-q="${id}" placeholder="Ta réponse" style="flex:1;min-width:120px"><button class="btn" data-ok="${id}">OK</button></div><p class="hint" data-fb="${id}"></p></div>`).join('')}<p class="hint">10 € par bonne réponse.</p></div>`; }
        else { const vrai = OBJ.filter(o => o[4]), tr = vrai.filter(o => s.coche[o[0]]).length, fp = OBJ.filter(o => !o[4] && s.coche[o[0]]).length;
          corps = `<p class="hint">Coche chaque élément du domaine qui représente un <b>risque</b>, puis valide l'audit. Indice : pense à Kerberos, aux groupes imbriqués, aux vieux comptes… et méfie-toi des faux positifs.</p><div class="cl-res">${OBJ.map(([id, t, n, at, pb, grav, expl, corr]) => `<div class="card cl-r ${s.valide ? (pb ? (s.coche[id] ? 'bon' : 'rate') : (s.coche[id] ? 'fp' : '')) : ''}"><label class="cl-tete"><input type="checkbox" data-c="${id}" ${s.coche[id] ? 'checked' : ''} ${s.valide ? 'disabled' : ''}><span class="tag">${t}</span><b>${H.esc(n)}</b></label><pre class="cl-json">${H.esc(Object.entries(at).map(([k, x]) => `${k} : ${Array.isArray(x) ? x.join(', ') : x}`).join('\n'))}</pre>${s.valide ? `<div class="cl-ex">${pb ? `<span class="ti-v rouge">${grav}</span> ` : '<span class="ti-v vert">normal</span> '}${expl}${corr ? `<p class="hint"><b>✅ Correction :</b> ${corr}</p>` : ''}</div>` : ''}</div>`).join('')}</div>
            <div class="row" style="gap:8px;margin-top:12px">${s.valide ? `<div class="rp-bulle rpb-${tr === vrai.length && !fp ? 'ok' : 'info'}" style="flex:1">${tr}/${vrai.length} risques trouvés${fp ? `, ${fp} faux positif(s)` : ''}. ${tr === vrai.length && !fp ? '🏆 Audit parfait !' : 'Lis les explications.'}</div><button class="btn" id="ad-re">↺ Recommencer</button>` : '<button class="btn primary" id="ad-val">✅ Valider l\'audit</button>'}</div>`; }
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">Laboratoires avancés</div><h1>Laboratoire Active Directory</h1><p>Le domaine <b>H51.LOCAL</b> (simulé) : comptes, groupes, ordinateurs et stratégies. Comprends comment Kerberos authentifie les utilisateurs, découvre les chemins cachés vers les droits d'administrateur, puis audite le domaine comme le ferait une équipe de défense.</p></div>${H.banner('adlab', '#eb5757')}</div>
          <div class="bq-onglets">${ONG.map(([id, n]) => `<button class="btn ${ong === id ? 'primary' : ''}" data-ong="${id}">${n}</button>`).join('')}</div>${corps}`;
        H.$$('[data-ong]', v).forEach(b => b.onclick = () => { ong = b.dataset.ong; draw(); });
        H.$$('[data-k]', v).forEach(b => b.onclick = () => { const s2 = load(); s2.kstep = +b.dataset.k; save(s2); draw(); });
        H.$$('[data-kk]', v).forEach(b => b.onclick = () => { const s2 = load(); s2.kstep = Math.max(0, Math.min(4, s2.kstep + +b.dataset.kk)); save(s2); if (s2.kstep === 4) H.journal?.earn('kerberos'); draw(); });
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = load(); s2.coche[c.dataset.c] = c.checked; save(s2); });
        H.$('#ad-val', v)?.addEventListener('click', () => { const s2 = load(); s2.valide = true; const vrai = OBJ.filter(o => o[4]), tr = vrai.filter(o => s2.coche[o[0]]).length, fp = OBJ.filter(o => !o[4] && s2.coche[o[0]]).length; if (!s2.auditPaye) { s2.gains += tr * 5; s2.auditPaye = true; } save(s2); H.journal?.log('ad', `Labo Active Directory : audit validé (${tr}/${vrai.length} risques, ${fp} faux positif(s))`); H.journal?.earn('ad-audit'); if (tr === vrai.length && !fp) H.journal?.earn('ad-parfait'); draw(); scrollTo(0, 0); });
        H.$('#ad-re', v)?.addEventListener('click', () => { const s2 = load(); s2.coche = {}; s2.valide = false; save(s2); draw(); });
        H.$$('[data-ok]', v).forEach(b => { const id = b.dataset.ok, q = QK.find(x => x[0] === id), inp = H.$(`.ad-r[data-q="${id}"]`, v), fb = H.$(`[data-fb="${id}"]`, v);
          const ok = () => { if (q[2].includes(norm(inp.value))) { const s2 = load(); if (!s2.rep[id]) { s2.rep[id] = inp.value.trim(); s2.gains += 10; save(s2); } H.journal?.log('ad', `Labo Active Directory : « ${q[1]} » résolu`); H.ambiance?.sound?.chime?.(); draw(); } else { fb.textContent = inp.value.trim() ? '✘ Pas tout à fait. Relis les étapes.' : 'Écris une réponse.'; fb.style.color = 'var(--warn)'; } };
          b.onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); }; });
      };
      draw();
    },
  });
  H.adlab = { gains: () => load().gains };
})();
