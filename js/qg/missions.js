// Quartier général — Missions : des affaires qui font traverser plusieurs salles
(() => {
  const KEY = 'h51-missions';
  const state = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/hxxp/g, 'http').replace(/\[\.\]/g, '.').replace(/[\s"'«»]/g, '').replace(/\/+$/, '');
  const hash = async s => H.hex(new Uint8Array(await crypto.subtle.digest('SHA-256', H.toBytes(norm(s))))).slice(0, 24);

  // les réponses sont stockées sous forme d'empreintes, pour ne pas gâcher la surprise en lisant le code
  const MISSIONS = [
    { id: 'm1', titre: 'Le mail du vendredi', niveau: 'Facile', pitch: 'La comptable de Valdorne a reçu un mail « PayPal » inquiétant. Avant qu\'elle clique, fais l\'enquête.', steps: [
      ['courrier', 'mail', 'Depuis quelle adresse IP le mail a-t-il réellement été envoyé (serveur d\'origine) ?', ['202cff6072b7d200ba0e08c3'], 'Regarde la ligne « Serveur d\'origine » ou le trajet du message.'],
      ['courrier', 'lien', 'Le lien du mail est secure-login.paypal.com.verif-compte.top. Quel est son vrai domaine ?', ['b0e58373f6aff16d427e9bcf'], 'Le vrai domaine, ce sont les deux derniers morceaux avant le premier « / ».'],
      ['courrier', 'mail', 'Vers quelle adresse partiraient les réponses de la comptable ?', ['415cf6f2289b85697dd35410'], 'C\'est l\'en-tête Reply-To.'],
      ['vuln', 'cvss', 'Le site d\'hameçonnage a aussi une injection SQL sans authentification. Quel score CVSS 3.1 lui donner ?', ['fd263f51d2398f2219b7f31c', '9340c845a09325808a058f03'], 'Utilise l\'exemple « Injection SQL sans authentification » du calculateur.'],
    ] },
    { id: 'm2', titre: 'Nuit blanche au SOC', niveau: 'Moyen', pitch: 'Lundi 8 h, le serveur web01 se comporte bizarrement. Les journaux de la nuit sont dans le Centre SOC.', steps: [
      ['soc', null, 'Quelle adresse IP a réussi sa force brute SSH ?', ['66f7f18e40b7e46461fd304b'], 'Cherche l\'alerte critique « Connexion réussie après force brute ».'],
      ['soc', null, 'Quel compte a été compromis ?', ['b7bd55c11b781b0ccc43aa6e'], 'Il est cité dans la même alerte.'],
      ['soc', null, 'Quel outil l\'autre attaquant a-t-il utilisé pour ses injections SQL ?', ['44b5a25dfad00357b11b2515'], 'Regarde le User-Agent des requêtes d\'injection.'],
      ['windows', 'ps', 'Sur un poste Windows, une commande PowerShell encodée a été trouvée. Quelle URL télécharge-t-elle ?', ['f91d89c0a0453c53a223e3dd', '44cfd3dbb28fd125a3e0c6a4'], 'Décode l\'exemple, puis regarde les IOC.'],
    ] },
    { id: 'm3', titre: 'La photo du hangar', niveau: 'Moyen', pitch: 'Une photo du hangar circule sur un forum. L\'équipe pense qu\'elle cache quelque chose.', steps: [
      ['stegano', 'lsb', 'Un message est caché dans les bits de poids faible de l\'image de démonstration. Qui le signe ?', ['7c82602500857aa6ed0cf38c', '8f23184f9e8029a2138f3569', 'f5a22958612dc86c33647c48'], 'Onglet « Extraire (LSB) » avec les canaux R, V, B et le bit 0.'],
      ['stegano', 'fin', 'Des données sont collées après la fin du PNG. Quel jour change le mot de passe du coffre ?', ['b255c0e109f4dbce0e26dc28'], 'Onglet « Après la fin du fichier ».'],
      ['detection', 'yara', 'Un fichier de la même source est scanné au labo de détection. Quel faux malware la règle détecte-t-elle ?', ['7b01dbda7cf08df597069beb'], 'Le nom est dans la première règle et dans l\'échantillon fictif.'],
      ['certificats', 'x509', 'Le site du forum présente un certificat auto-signé. Combien de jours est-il valable ?', ['10e4e7caf8b078429bb1c80b'], 'Regarde la ligne « Au » : la durée est entre parenthèses.'],
    ] },
    { id: 'm4', titre: 'Le réseau parle', niveau: 'Difficile', pitch: 'Une capture réseau et des journaux ont été récupérés sur le réseau de Valdorne. Reconstitue l\'attaque.', steps: [
      ['reseau', 'creds', 'Dans la capture de démonstration, quel mot de passe le compte « gardien » envoie-t-il en clair ?', ['492a121a1e160520a54797f5', 'ea1cdb6b347c3b4b61d945d8'], 'Onglet « Identifiants en clair » de la salle réseau.'],
      ['reseau', 'web', 'Quel site a été visité en HTTPS (nom visible malgré le chiffrement) ?', ['6cce11728dff12c914cd30a2'], 'Regarde le SNI, dans l\'onglet HTTP et TLS.'],
      ['forensic', null, 'D\'après la chronologie, quel compte root caché l\'attaquant a-t-il créé ?', ['8a91421fa4440dee7e2404db'], 'Cherche l\'événement « Création ou promotion de compte ».'],
      ['forensic', null, 'Vers quelle adresse IP les données clients ont-elles été exfiltrées ?', ['37650fa10135f01f6b6e564f'], 'Regarde la commande scp dans l\'historique.'],
    ] },
  ];

  H.view('missions', {
    title: 'Missions', icon: 'missions', sub: 'Des affaires qui font traverser plusieurs salles',
    render(v) {
      const st = state();
      const doneCount = MISSIONS.filter(m => m.steps.every((_, i) => st[m.id + i])).length;
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Missions</h1><p>Des affaires fictives à résoudre en passant d'une salle à l'autre. Chaque réponse se trouve avec les outils du hangar et leurs exemples. Les missions terminées s'inscrivent au journal de bord.</p></div>${H.banner('missions', '#f2c230')}</div>
        <div class="stats"><div class="stat"><b>${doneCount}/${MISSIONS.length}</b><span>missions terminées</span></div><div class="stat"><b>${Object.keys(st).length}/${MISSIONS.reduce((a, m) => a + m.steps.length, 0)}</b><span>indices trouvés</span></div></div><div id="ms-list"></div>`;
      const list = H.$('#ms-list', v);
      MISSIONS.forEach(m => {
        const c = document.createElement('div'); c.className = 'card mission';
        const n = m.steps.filter((_, i) => st[m.id + i]).length, fin = n === m.steps.length;
        c.innerHTML = `<div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${fin ? '🏁 ' : ''}${H.esc(m.titre)}</h3><span class="hint" style="margin:0">${m.niveau} · ${n}/${m.steps.length}</span></div><span class="tag ${fin ? 'ok' : 'warn'}">${fin ? 'résolue' : 'en cours'}</span></div>
          <p>${H.esc(m.pitch)}</p><div class="meter"><i style="width:${n / m.steps.length * 100}%;background:var(--accent)"></i></div>
          <ol class="steps">${m.steps.map(([room, tab, q, , hint], i) => { const ok = st[m.id + i], r = H.rooms[room]; return `<li class="${ok ? 'done' : ''}" data-i="${i}"><span>${ok ? '✔' : i + 1}</span><div style="flex:1"><b>${H.esc(q)}</b><div class="hint" style="margin:2px 0">${r ? `Salle ${r.num} — ${r.name}` : ''} · <a href="#${room}${tab ? '-' + tab : ''}">y aller</a></div>
            ${ok ? `<div class="mono" style="color:var(--ok)">${H.esc(ok)}</div>` : `<div class="row" style="margin:6px 0 0"><input class="ms-a" placeholder="Ta réponse" style="flex:1;min-width:160px"><button class="btn ms-ok">Valider</button><button class="btn ms-hint">Indice</button></div><div class="ms-fb hint" style="margin:4px 0 0"></div>`}</div></li>`; }).join('')}</ol>`;
        H.$$('li[data-i]', c).forEach(li => {
          const i = +li.dataset.i, step = m.steps[i], input = H.$('.ms-a', li); if (!input) return;
          const check = async () => {
            const h = await hash(input.value);
            if (step[3].includes(h)) {
              const s2 = state(); s2[m.id + i] = input.value.trim(); save(s2);
              H.journal.log('mission', `Mission « ${m.titre} » : indice ${i + 1} trouvé`);
              if (m.steps.every((_, k) => s2[m.id + k])) { H.journal.log('mission', `Mission « ${m.titre} » résolue`); H.journal.earn('detective'); if (MISSIONS.every(x => x.steps.every((_, k) => s2[x.id + k]))) H.journal.earn('legende'); }
              H.views.missions.render(v);
            } else { H.$('.ms-fb', li).textContent = input.value.trim() ? 'Pas tout à fait. Vérifie l\'orthographe, ou demande un indice.' : 'Écris une réponse.'; H.$('.ms-fb', li).style.color = 'var(--warn)'; }
          };
          H.$('.ms-ok', li).onclick = check; input.onkeydown = e => e.key === 'Enter' && check();
          H.$('.ms-hint', li).onclick = () => { H.$('.ms-fb', li).textContent = '💡 ' + step[4]; H.$('.ms-fb', li).style.color = ''; };
        });
        list.appendChild(c);
      });
      const reset = document.createElement('p'); reset.className = 'hint';
      reset.innerHTML = '<button class="btn" id="ms-reset" style="font-size:12.5px">Recommencer toutes les missions</button>';
      v.appendChild(reset);
      H.$('#ms-reset', v).onclick = e => { if (e.target.dataset.sure) { save({}); H.views.missions.render(v); } else { e.target.dataset.sure = 1; e.target.textContent = 'Confirmer : effacer les réponses'; } };
    },
    MISSIONS,
  });
})();
