// Le mot du jour : un mot de 5 lettres du vocabulaire informatique à deviner en 6 essais (façon Wordle).
(() => {
  const KEY = 'h51-motdujour';
  const load = () => { try { return { parties: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { parties: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const MOTS = [
    ['PROXY', 'Serveur intermédiaire qui relaie les requêtes entre un client et Internet.'],
    ['PATCH', 'Correctif qui bouche une faille ou un bug dans un logiciel.'],
    ['ROUTE', 'Chemin que prennent les paquets pour aller d\'un réseau à un autre.'],
    ['LOGIN', 'Identifiant de connexion d\'un compte.'],
    ['TOKEN', 'Jeton prouvant qu\'on est authentifié, souvent envoyé à chaque requête d\'une API.'],
    ['ADMIN', 'Compte qui a tous les droits. À protéger en priorité !'],
    ['CLOUD', 'Serveurs loués à distance chez un hébergeur (AWS, Azure, OVH…).'],
    ['VIRUS', 'Programme malveillant qui se propage en infectant d\'autres fichiers.'],
    ['CACHE', 'Mémoire qui garde une copie de données pour y accéder plus vite.'],
    ['PIXEL', 'Plus petit point d\'une image numérique.'],
    ['OCTET', 'Groupe de 8 bits. Un caractère ASCII tient dans un octet.'],
    ['LINUX', 'Noyau libre créé par Linus Torvalds en 1991, au cœur de la plupart des serveurs.'],
    ['MODEM', 'Appareil qui relie ton réseau local à celui du fournisseur d\'accès.'],
    ['SHELL', 'Interpréteur de commandes : bash, zsh, PowerShell…'],
    ['CRASH', 'Plantage brutal d\'un programme ou d\'un système.'],
    ['DEBUG', 'Chercher et corriger les bugs d\'un programme.'],
    ['BADGE', 'Carte d\'accès qui ouvre les portes d\'un bâtiment.'],
    ['CABLE', 'Le RJ45 de la baie de brassage, par exemple.'],
    ['ROBOT', 'Programme automatique ; un réseau de machines piratées s\'appelle un botnet.'],
    ['FIBRE', 'Câble qui transporte les données sous forme de lumière.'],
    ['AUDIT', 'Contrôle de sécurité d\'un système pour y trouver les faiblesses.'],
    ['AGENT', 'Petit programme installé sur une machine pour la surveiller (EDR, antivirus…).'],
    ['CLONE', 'Copie exacte, par exemple d\'un disque dur pour l\'analyser en forensic.'],
    ['MACRO', 'Script dans un document Office. Les macros piégées sont un grand classique du phishing.'],
    ['DRONE', 'Comme celui qui livre des colis au-dessus du hangar.'],
    ['SPOOF', 'Usurper une identité : fausse adresse e-mail, fausse adresse IP…'],
    ['HTTPS', 'Version chiffrée de HTTP, sur le port 443.'],
    ['REGEX', 'Expression régulière, pour chercher des motifs dans du texte ou des journaux.'],
    ['SALLE', 'Comme les salles du hangar ! Chacune est une boîte à outils.'],
    ['ALERT', 'Ce que lève un SIEM quand une règle de détection se déclenche.'],
    ['BYTES', 'Octets en anglais : 1 kilobyte = 1 000 bytes.'],
    ['MAILS', 'Premier vecteur d\'attaque en entreprise, via le phishing.'],
  ];
  const motDuJour = (j = jour()) => MOTS[[...('mot' + j)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 3) % MOTS.length];
  // couleurs façon Wordle, en gérant les lettres en double
  function noter(essai, mot) {
    const r = Array(5).fill('absent'), reste = {};
    [...mot].forEach((c, i) => { if (essai[i] === c) r[i] = 'bien'; else reste[c] = (reste[c] || 0) + 1; });
    [...essai].forEach((c, i) => { if (r[i] !== 'bien' && reste[c]) { r[i] = 'mal'; reste[c]--; } });
    return r;
  }
  const serie = s => { let n = 0; const d = new Date(); if (!s.parties[jour(d)]?.gagne) d.setDate(d.getDate() - 1); while (s.parties[jour(d)]?.gagne) { n++; d.setDate(d.getDate() - 1); } return n; };

  let saisie = '', clavPrec = null;
  H.view('motdujour', {
    title: 'Le mot du jour', icon: 'motdujour', sub: 'Un mot cyber en 6 essais', zone: 'Annexes',
    render(v) {
      const draw = (msg) => {
        const s = load(), j = jour(), [mot, def] = motDuJour(), p = s.parties[j] || { essais: [] }, fini = p.gagne || p.essais.length >= 6;
        const etat = {}; p.essais.forEach(e => noter(e, mot).forEach((r, i) => { const c = e[i], o = { bien: 3, mal: 2, absent: 1 }; if (!etat[c] || o[r] > o[etat[c]]) etat[c] = r; }));
        const lignes = Array.from({ length: 6 }, (_, k) => {
          const e = p.essais[k], cour = !e && k === p.essais.length && !fini, txt = e || (cour ? saisie.padEnd(5) : '     '), notes = e ? noter(e, mot) : [];
          return `<div class="md-ligne ${cour ? 'courante' : ''}">${[...txt].map((c, i) => `<span class="md-case ${notes[i] || (c.trim() ? 'tape' : '')}" style="--i:${i}">${c.trim()}</span>`).join('')}</div>`;
        }).join('');
        const clavier = ['AZERTYUIOP', 'QSDFGHJKLM', '⏎WXCVBN⌫'].map(l => `<div class="md-rang">${[...l].map(c => `<button class="md-t ${etat[c] || ''} ${c === '⏎' || c === '⌫' ? 'large' : ''}" data-t="${c}" ${fini ? 'disabled' : ''}>${c === '⏎' ? 'Entrée' : c}</button>`).join('')}</div>`).join('');
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Le mot du jour</h1><p>Un mot de 5 lettres du vocabulaire informatique et cyber, le même pour tout le hangar. Tu as 6 essais. <b class="md-l bien">Vert</b> : bonne lettre à la bonne place. <b class="md-l mal">Jaune</b> : la lettre est dans le mot, mais ailleurs. <b class="md-l absent">Gris</b> : pas dans le mot.</p></div>${H.banner('motdujour', '#56ccf2')}</div>
          <div class="stats"><div class="stat"><b>${p.essais.length}/6</b><span>essais aujourd'hui</span></div><div class="stat"><b>🔥 ${serie(s)}</b><span>jour(s) gagnés d'affilée</span></div><div class="stat"><b>${Object.values(s.parties).filter(x => x.gagne).length}</b><span>mots trouvés en tout</span></div></div>
          <div class="md-jeu"><div class="md-grille">${lignes}</div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          ${fini ? `<div class="card md-fin ${p.gagne ? 'ok' : ''}"><h3>${p.gagne ? `🎉 Trouvé en ${p.essais.length} essai${p.essais.length > 1 ? 's' : ''} ! +20 €` : `😶 Perdu… le mot était <b>${mot}</b>`}</h3><p><b>${mot}</b> : ${H.esc(def)}</p><p class="hint">Nouveau mot demain à minuit.</p></div>` : ''}
          <div class="md-clavier">${clavier}</div></div>`;
        H.$$('[data-t]', v).forEach(b => b.onclick = () => touche(b.dataset.t));
      };
      const touche = t => {
        const s = load(), j = jour(), [mot] = motDuJour(), p = s.parties[j] = s.parties[j] || { essais: [] };
        if (p.gagne || p.essais.length >= 6) return;
        if (t === '⌫' || t === 'BACKSPACE') { saisie = saisie.slice(0, -1); return draw(); }
        if (t === '⏎' || t === 'ENTER') {
          if (saisie.length < 5) return draw(['faute', 'Il faut 5 lettres.']);
          p.essais.push(saisie); saisie = '';
          if (p.essais[p.essais.length - 1] === mot) { p.gagne = true; s.gains += 20; H.journal?.earn('mot-trouve'); if (p.essais.length <= 2) H.journal?.earn('devin'); H.ambiance?.sound?.chime?.(); }
          save(s); if (serie(s) >= 3) H.journal?.earn('lexique');
          H.journal?.log('motdujour', p.gagne ? `Mot du jour trouvé en ${p.essais.length} essai(s) : ${mot}` : `Mot du jour : essai « ${p.essais[p.essais.length - 1]} »`);
          return draw();
        }
        if (/^[A-Z]$/.test(t) && saisie.length < 5) { saisie += t; draw(); }
      };
      const clav = e => { if (!v.isConnected) return removeEventListener('keydown', clav); if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; const k = e.key.toUpperCase(); if (/^[A-Z]$/.test(k) || k === 'ENTER' || k === 'BACKSPACE') { e.preventDefault(); touche(k); } };
      if (clavPrec) removeEventListener('keydown', clavPrec); clavPrec = clav; addEventListener('keydown', clav);
      draw();
    },
  });
  H.motdujour = { gains: () => load().gains, fait: () => { const p = load().parties[jour()]; return !!p && (p.gagne || p.essais.length >= 6); }, motDuJour, noter };
})();
