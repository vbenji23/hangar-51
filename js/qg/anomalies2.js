// Anomalies (2/2) : 03. Time Fracture, 04. Reality Error.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#c026d3', tete = H.kit.tete('Anomalies', '🌀', C), K$ = H.kit.caisse('h51-anomalies2-gains');
  const log = t => H.journal?.log('anomalie', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.anomalies?.gains || (() => 0);
  H.anomalies = { gains: () => avant() + K$.total() };
  const finAnomalies = () => { const b = H.journal?.data?.badges || {}; if (['couloir-sorti', 'gravite-zero', 'fracture-refermee', 'erreur-realite'].every(x => b[x])) earn('anomalies-completes'); };

  /* ======================= 03. TIME FRACTURE ======================= */
  const fmt = sec => new Date(sec * 1000).toLocaleString('fr-FR', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const MAX = 2 ** 31 - 1, enrouler = s => ((s + 2 ** 31) % 2 ** 32 + 2 ** 32) % 2 ** 32 - 2 ** 31;
  const finGarantie = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 15); return enrouler(Math.floor(d / 1000)); };
  const EPOQUES = [
    ['1987', 'Le passé', 'p', [
      ['terminal', '🖥️', 'Le terminal du fondateur', () => `Sur l'écran, le code de l'horloge du hangar :<pre class="rc-hex">/* économiser la mémoire : 4 octets suffisent */\n<b>int32</b> maintenant = secondes_depuis_1970();</pre>Un nombre entier signé sur 32 bits ne peut pas dépasser <b>${MAX.toLocaleString('fr-FR')}</b>.`, 'origine'],
      ['calendrier', '📅', 'Calendrier mural', () => 'Un calendrier de 1987, avec les dates des livraisons de matériel entourées au feutre rouge. Rien d\'étrange.', null],
      ['cafe', '☕', 'Tasse de café', () => 'Encore tiède. Le fondateur vient de sortir. Elle n\'a rien à voir avec l\'anomalie.', null],
      ['carnet', '📓', 'Carnet de notes', () => '« Le programme d\'horloge est fini. Il tiendra bien jusqu\'à l\'an 2000, et d\'ici là on l\'aura remplacé. » Personne ne l\'a jamais remplacé.', null]]],
    ['2026', 'Le présent', 'n', [
      ['contrat', '📑', 'Écran des contrats de maintenance', () => `Un contrat signé aujourd'hui, pour 15 ans. Date de fin calculée par le vieux programme : <b class="rc-rouge">${fmt(finGarantie())}</b>. 15 ans après aujourd'hui, le compteur dépasse sa limite et repart dans les nombres négatifs, donc avant 1970.`, 'indice'],
      ['plante', '🪴', 'Plante de l\'accueil', () => 'Bien arrosée. Aucune anomalie.', null],
      ['badge', '🪪', 'Lecteur de badges', () => 'Fonctionne normalement. Il utilise une horloge récente, sur 64 bits.', null],
      ['compteur', '🔢', 'Compteur de l\'horloge', () => `Valeur actuelle : ${Math.floor(Date.now() / 1000).toLocaleString('fr-FR')} secondes depuis 1970. Il reste encore de la marge… mais plus pour longtemps.`, null]]],
    ['2051', 'Un futur possible', 'f', [
      ['horloges', '🕛', 'Toutes les horloges du hangar', () => `Elles sont arrêtées sur la même seconde : <b class="rc-rouge">${fmt(MAX)} UTC</b>. Juste après, le vieux programme a cru être revenu au <b>${fmt(-(2 ** 31))}</b>. Toutes les tâches planifiées se sont arrêtées.`, 'symptome'],
      ['robot', '🤖', 'Robot d\'entretien', () => 'Immobile, couvert de poussière. Il attendait une tâche planifiée qui n\'est jamais arrivée. C\'est une conséquence, pas la cause.', null],
      ['porte', '🚪', 'Porte scellée', () => 'Son verrou attend « demain » pour s\'ouvrir. Pour l\'horloge, demain est en 1901. Encore une conséquence.', null],
      ['poussiere', '🌫️', 'Poussière', () => 'Treize ans de poussière. Le hangar s\'est endormi en 2038.', null]]],
  ];
  const ROLES = [['symptome', '2051', 'Le symptôme'], ['indice', '2026', 'Le premier indice'], ['origine', '1987', 'L\'origine']];
  const POURQUOI = [['maya', 'Le calendrier maya s\'arrête en 2038'], ['puissance', '2³¹ − 1 secondes après le 1er janvier 1970, on tombe le 19 janvier 2038'], ['hasard', 'C\'est une date choisie au hasard par le fondateur']];
  const CORRECTIFS = [['64', 'Passer le compteur de l\'horloge sur 64 bits'], ['heure', 'Remettre l\'horloge à l\'heure chaque matin'], ['octet', 'Ajouter 1 bit au compteur, pour gagner du temps'], ['jamais', 'Interdire les contrats de plus de 10 ans']];
  H.view('time-fracture', {
    title: 'Time Fracture', icon: 'time-fracture', sub: 'Trois époques dans la même salle', zone: 'Anomalies',
    render(v) {
      const st = () => Object.assign({ chaine: {}, vus: {}, pourquoi: null, fix: null, fini: false }, lire('h51-fracture', {}));
      const sv = s => ecrire('h51-fracture', s); let ouvert = null;
      const draw = msg => {
        const s = st(), nv = Object.keys(s.vus).length;
        v.innerHTML = tete('time-fracture', '⏳ Time Fracture', 'Dans cette salle, trois époques coexistent. Le même hangar, en 1987, aujourd\'hui, et dans un futur possible où tout s\'est arrêté. Remonte le fil de l\'anomalie jusqu\'à son origine.') + bulle(msg) + `
          <div class="tf-epoques ${s.fini ? 'repare' : ''}">${EPOQUES.map(([an, nom, cls, objs]) => `<div class="tf-ep tf-${cls}"><div class="tf-an"><b>${an}</b><small>${nom}</small></div>${s.fini && cls === 'f' ? '<p class="tf-ok">☀️ Les horloges tournent. Le robot fait sa ronde. La porte s\'ouvre. Ce futur-là n\'arrivera pas.</p>' : `<div class="tf-objs">${objs.map(([k, e, n]) => `<button class="tf-obj ${s.vus[k] ? 'vu' : ''} ${ouvert === k ? 'sel' : ''} ${Object.values(s.chaine).includes(k) ? 'lie' : ''}" data-o="${k}"><span>${e}</span><small>${n}</small></button>`).join('')}</div>`}</div>`).join('<div class="tf-faille"></div>')}</div>
          ${ouvert ? (() => { const [an, , , objs] = EPOQUES.find(E => E[3].some(o => o[0] === ouvert)), o = objs.find(x => x[0] === ouvert); return `<div class="card rc-scene"><h3>${o[1]} ${o[2]} <small>(${an})</small></h3><p>${o[3]()}</p>${!s.fini ? `<div class="row" style="gap:6px;flex-wrap:wrap">${ROLES.filter(r => r[1] === an).map(([r, , t]) => `<button class="btn ${s.chaine[r] === o[0] ? 'on' : ''}" data-lier="${r}|${o[0]}">🔗 Marquer comme « ${t} »</button>`).join('')}</div>` : ''}</div>`; })() : '<p class="hint">Touche un objet dans une époque pour l\'examiner.</p>'}
          <div class="card"><h3>🧵 Le fil de l'anomalie (${nv} objet(s) examinés)</h3><div class="tf-fil">${ROLES.map(([r, an, t]) => `<div class="${s.chaine[r] ? 'ok' : ''}"><small>${an} · ${t}</small><b>${s.chaine[r] ? EPOQUES.flatMap(E => E[3]).find(o => o[0] === s.chaine[r]).slice(1, 3).join(' ') : '…'}</b></div>`).join('<i>←</i>')}</div>
          ${s.fini ? `<div class="rc-fin"><h3>✔ Fracture refermée</h3><p>Le « bug de l'an 2038 » est un vrai problème : beaucoup de systèmes comptent le temps en secondes depuis 1970 sur 32 bits signés. Le 19 janvier 2038 à 03:14:07 UTC, ce compteur déborde. Passer à 64 bits repousse la limite à environ 292 milliards d'années.</p></div>` : Object.keys(s.chaine).length < 3 ? '<p class="hint">Trouve un objet par époque : le symptôme dans le futur, l\'indice dans le présent, l\'origine dans le passé.</p>' : `<div class="cc-q"><b>Pourquoi justement 2038 ?</b><div class="seg" style="flex-wrap:wrap">${POURQUOI.map(([k, t]) => `<button data-p="${k}" class="${s.pourquoi === k ? 'on' : ''}">${t}</button>`).join('')}</div></div><div class="cc-q"><b>Quelle correction apporter en 1987 ?</b><div class="seg" style="flex-wrap:wrap">${CORRECTIFS.map(([k, t]) => `<button data-f="${k}" class="${s.fix === k ? 'on' : ''}">${t}</button>`).join('')}</div></div><button class="btn primary" id="tf-go">⏪ Corriger le passé</button>`}</div>` + liens([['time-anomaly', '🔁 Time Anomaly'], ['time-observatory', '🔭 Time Observatory'], ['time-detective', '🕰️ Time Detective'], ['the-awakening', '🌅 The Awakening']]);
        go(v);
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { ouvert = b.dataset.o; const s2 = st(); s2.vus[ouvert] = 1; sv(s2); draw(); });
        H.$$('[data-lier]', v).forEach(b => b.onclick = () => { const [r, o] = b.dataset.lier.split('|'), s2 = st(); s2.chaine[r] = o; sv(s2); draw(); });
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const s2 = st(); s2.pourquoi = b.dataset.p; sv(s2); draw(); });
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { const s2 = st(); s2.fix = b.dataset.f; sv(s2); draw(); });
        const g = H.$('#tf-go', v); if (g) g.onclick = () => {
          const s2 = st(), tous = EPOQUES.flatMap(E => E[3]), faux = ROLES.filter(([r]) => tous.find(o => o[0] === s2.chaine[r])?.[4] !== r);
          if (faux.length) return draw(['faute', `✖ ${faux.map(r => r[2].toLowerCase()).join(', ')} : ce n'est pas le bon objet. Cherche ce qui affiche une date impossible.`]);
          if (s2.pourquoi !== 'puissance') return draw(['faute', '✖ Regarde la valeur maximale affichée sur le terminal de 1987, et la date où les horloges de 2051 se sont arrêtées.']);
          if (s2.fix !== '64') return draw(['faute', s2.fix === 'octet' ? '✖ Un bit de plus ne repousse la limite que de 68 ans environ. Il faut voir plus grand.' : '✖ Ça ne touche pas la cause : le compteur reste trop petit.']);
          s2.fini = true; sv(s2); ouvert = null; log('Time Fracture : bug de 2038 corrigé à son origine'); earn('fracture-refermee'); K$.gagner('tf-fin', 8); finAnomalies(); draw(['ok', '✔ La fracture se referme.']);
        };
      };
      draw();
    },
  });

  /* ======================= 04. REALITY ERROR ======================= */
  const SCENES = [
    { nom: 'Le bureau du hangar', fond: '#e7dfd2',
      svg: `<rect x="0" y="250" width="640" height="110" fill="#b08968"/><rect x="0" y="0" width="640" height="250" fill="#ece4d6"/>
      <g data-o="fenetre"><rect x="40" y="40" width="130" height="100" fill="#bae6fd" stroke="#78716c" stroke-width="6"/><line x1="105" y1="40" x2="105" y2="140" stroke="#78716c" stroke-width="4"/><circle cx="140" cy="70" r="14" fill="#fde047"/></g>
      <g data-o="horloge"><circle cx="300" cy="70" r="40" fill="#fff" stroke="#334155" stroke-width="5"/>${Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 2 * Math.PI - Math.PI / 2; return `<text x="${300 + Math.cos(a) * 29}" y="${74 + Math.sin(a) * 29}" font-size="9" text-anchor="middle" fill="#334155">${i === 0 ? 13 : i}</text>`; }).join('')}<line x1="300" y1="70" x2="300" y2="48" stroke="#111" stroke-width="3"/><line x1="300" y1="70" x2="316" y2="76" stroke="#111" stroke-width="3"/></g>
      <g data-o="triangle"><rect x="430" y="30" width="120" height="110" fill="#fff" stroke="#57534e" stroke-width="4"/><path d="M490 48 L535 125 L445 125 Z" fill="none" stroke="#1e293b" stroke-width="3"/><path d="M490 62 L522 117 M458 117 L506 117 M474 90 L490 62" stroke="#1e293b" stroke-width="3"/><path d="M445 125 L458 117 M535 125 L522 117 M490 48 L490 62" stroke="#1e293b" stroke-width="3"/></g>
      <g data-o="porte"><rect x="560" y="130" width="70" height="120" fill="#92400e" stroke="#451a03" stroke-width="4"/><rect x="566" y="145" width="6" height="14" fill="#a8a29e"/><rect x="566" y="215" width="6" height="14" fill="#a8a29e"/><circle cx="574" cy="190" r="5" fill="#fde047"/></g>
      <g data-o="bureau"><rect x="140" y="200" width="250" height="16" fill="#78350f"/><rect x="150" y="216" width="12" height="70" fill="#78350f"/><rect x="368" y="216" width="12" height="70" fill="#78350f"/></g>
      <g data-o="ecran"><rect x="200" y="140" width="80" height="55" rx="4" fill="#0f172a"/><rect x="206" y="146" width="68" height="40" fill="#22d3ee" opacity=".5"/><rect x="232" y="195" width="16" height="6" fill="#334155"/></g>
      <g data-o="lampe"><path d="M330 200 L330 160 L350 145" stroke="#334155" stroke-width="4" fill="none"/><path d="M340 140 L370 140 L362 160 L348 160 Z" fill="#f59e0b"/><path d="M348 160 L300 200 L390 200 L362 160 Z" fill="#fef3c7" opacity=".5"/></g>
      <g data-o="plante"><rect x="420" y="225" width="30" height="28" fill="#c2410c"/><path d="M435 225 C420 195 425 180 435 175 C445 180 450 195 435 225" fill="#16a34a"/><ellipse cx="400" cy="252" rx="26" ry="5" fill="#000" opacity=".35"/></g>
      <g data-o="tasse"><g class="re-morph"><rect class="re-a" x="245" y="182" width="16" height="18" rx="3" fill="#f8fafc" stroke="#475569" stroke-width="2"/><rect class="re-b" x="243" y="180" width="20" height="20" fill="#f43f5e" stroke="#475569" stroke-width="2"/></g></g>
      <g data-o="chaise"><rect x="70" y="210" width="50" height="10" fill="#1e293b"/><rect x="70" y="170" width="10" height="45" fill="#1e293b"/><rect x="74" y="220" width="6" height="40" fill="#1e293b"/><rect x="112" y="220" width="6" height="40" fill="#1e293b"/></g>
      <g data-o="pot"><rect x="500" y="170" width="24" height="22" fill="#7c3aed"/><circle cx="512" cy="162" r="11" fill="#22c55e"/></g>
      <g data-o="etagere"><rect x="20" y="160" width="40" height="6" fill="#78350f"/><rect x="24" y="140" width="8" height="20" fill="#dc2626"/><rect x="34" y="144" width="8" height="16" fill="#2563eb"/><rect x="44" y="138" width="8" height="22" fill="#16a34a"/></g>`,
      erreurs: { horloge: 'Une horloge à 13 heures : impossible.', triangle: 'Le triangle de Penrose : un objet qu\'on peut dessiner mais pas construire.', porte: 'Les gonds et la poignée sont du même côté : cette porte ne peut pas s\'ouvrir.', plante: 'L\'ombre de la plante part vers la lampe au lieu de s\'en éloigner.', tasse: 'La tasse se transforme en cube rouge, puis redevient tasse.', pot: 'Le pot de fleurs flotte en l\'air, sans rien pour le tenir.' } },
    { nom: 'La salle des serveurs', fond: '#1e293b',
      svg: `<rect x="0" y="0" width="640" height="360" fill="#1e293b"/><rect x="0" y="270" width="640" height="90" fill="#334155"/>
      <g data-o="fen1"><rect x="40" y="30" width="90" height="70" fill="#7dd3fc" stroke="#64748b" stroke-width="5"/><circle cx="105" cy="55" r="10" fill="#fde047"/></g>
      <g data-o="fen2"><rect x="520" y="30" width="90" height="70" fill="#0b1026" stroke="#64748b" stroke-width="5"/><circle cx="545" cy="55" r="9" fill="#e2e8f0"/><circle cx="580" cy="80" r="1.5" fill="#fff"/><circle cx="595" cy="45" r="1.5" fill="#fff"/></g>
      ${[0, 1, 2].map(i => `<g data-o="${i === 1 ? 'rack-glitch' : 'rack' + i}"><g class="${i === 1 ? 're-glitch' : ''}"><rect x="${170 + i * 110}" y="110" width="80" height="160" fill="#0f172a" stroke="#475569" stroke-width="3"/>${Array.from({ length: 7 }, (_, j) => `<rect x="${178 + i * 110}" y="${120 + j * 21}" width="64" height="14" fill="#1e293b"/><circle cx="${232 + i * 110}" cy="${127 + j * 21}" r="2.5" fill="${j % 3 ? '#22c55e' : '#38bdf8'}"/>`).join('')}</g></g>`).join('')}
      <g data-o="cable"><path d="M500 260 C510 280 540 290 560 300" stroke="#f59e0b" stroke-width="5" fill="none"/><rect x="556" y="296" width="14" height="10" fill="#a8a29e"/><rect x="585" y="292" width="18" height="22" rx="3" fill="#475569"/><circle cx="591" cy="301" r="1.8" fill="#0f172a"/><circle cx="597" cy="301" r="1.8" fill="#0f172a"/></g>
      <g data-o="ecran"><rect x="40" y="150" width="110" height="70" fill="#020617" stroke="#475569" stroke-width="3"/><text x="95" y="182" font-size="13" fill="#4ade80" text-anchor="middle" transform="scale(-1,1) translate(-190,0)">SERVEUR OK</text><text x="95" y="202" font-size="10" fill="#4ade80" text-anchor="middle" transform="scale(-1,1) translate(-190,0)">température 21°</text></g>
      <g data-o="fourche"><rect x="40" y="235" width="110" height="30" fill="#f8fafc"/><path d="M52 242 H110 M52 250 H120 M52 258 H110 M110 242 C125 242 125 250 120 250 M110 258 C125 258 125 250 120 250 M52 242 v16" stroke="#0f172a" stroke-width="2" fill="none"/><path d="M120 246 H140 M120 254 H140" stroke="#0f172a" stroke-width="2"/></g>
      <g data-o="flaque"><ellipse cx="300" cy="320" rx="70" ry="14" fill="#38bdf8" opacity=".35"/><path d="M290 312 h20 v-2 h-6 v-6 h-8 v6 h-6z" fill="#fde047" opacity=".7" transform="scale(1,-1) translate(0,-626)"/></g>
      <g data-o="extincteur"><rect x="610" y="200" width="18" height="50" rx="6" fill="#dc2626"/><rect x="613" y="190" width="12" height="10" fill="#111"/></g>
      <g data-o="clim"><rect x="250" y="30" width="140" height="40" rx="6" fill="#e2e8f0"/><path d="M262 58 H378" stroke="#94a3b8" stroke-width="3"/></g>`,
      erreurs: { fen2: 'Une fenêtre montre le plein jour, l\'autre la nuit étoilée, dans la même pièce.', 'rack-glitch': 'Le rack du milieu se déforme et tremble, comme une texture mal chargée.', cable: 'Ce serveur est allumé alors que sa prise est débranchée.', ecran: 'Le texte de l\'écran est écrit à l\'envers, comme dans un miroir.', fourche: 'Une fourche impossible : trois dents d\'un côté, deux de l\'autre.', flaque: 'La flaque reflète une lampe jaune qui n\'existe nulle part dans la salle.' } },
  ];
  H.view('reality-error', {
    title: 'Reality Error', icon: 'reality-error', sub: 'Trouver ce qui ne devrait pas exister', zone: 'Anomalies',
    render(v) {
      const st = () => Object.assign({ sc: 0, trouves: {}, fautes: 0, finis: {}, sansFaute: {} }, lire('h51-reality', {}));
      const sv = s => ecrire('h51-reality', s);
      const draw = msg => {
        const s = st(), S = SCENES[s.sc], tr = s.trouves[s.sc] || [], nE = Object.keys(S.erreurs).length, fini = tr.length === nE;
        v.innerHTML = tete('reality-error', '👾 Reality Error', 'Le monde a des bugs. Des textures se déforment, des portes impossibles apparaissent, des objets changent de forme. Trouve tout ce qui ne devrait pas exister. Attention : chaque clic sur un objet normal compte comme une erreur.') + bulle(msg) + `
          <div class="seg" style="flex-wrap:wrap;margin-bottom:8px">${SCENES.map((x, i) => `<button data-sc="${i}" class="${i === s.sc ? 'on' : ''}">${x.nom} ${s.finis[i] ? '✔' : ''}</button>`).join('')}</div>
          <div class="re-cadre ${fini ? 'fini' : ''}"><svg viewBox="0 0 640 360" class="re-svg">${S.svg}</svg><div class="re-hud">Anomalies : <b>${tr.length} / ${nE}</b> · Clics à tort : <b>${s.fautes}</b></div></div>
          <div class="card"><h3>🧾 Rapport d'anomalies</h3>${tr.length ? `<ul class="re-liste">${tr.map(k => `<li>✔ ${S.erreurs[k]}</li>`).join('')}</ul>` : '<p class="hint">Rien de signalé pour l\'instant. Observe longtemps : certaines anomalies ne se montrent que par moments.</p>'}${fini ? `<div class="rc-fin"><b>✔ Scène corrigée.</b> ${s.sc < SCENES.length - 1 && !s.finis[s.sc + 1] ? '<button class="btn primary" id="re-suiv">➡️ Scène suivante</button>' : ''}</div>` : ''}</div>` + liens([['department-anomalies', '🧿 Department of Anomalies'], ['realite-augmentee', '🥽 Réalité augmentée'], ['infinite-corridor', '🌀 Infinite Corridor']]);
        go(v);
        const svg = H.$('.re-svg', v);
        tr.forEach(k => { const g = H.$(`[data-o="${k}"]`, svg); if (g) { g.classList.add('re-trouve'); const b = g.getBBox(); g.insertAdjacentHTML('beforeend', `<rect class="re-cerne" x="${b.x - 6}" y="${b.y - 6}" width="${b.width + 12}" height="${b.height + 12}" rx="8"/>`); } });
        H.$$('[data-o]', svg).forEach(g => g.onclick = e => {
          e.stopPropagation(); const k = g.dataset.o, s2 = st(), t = s2.trouves[s2.sc] || [];
          if (t.includes(k)) return;
          if (S.erreurs[k]) { t.push(k); s2.trouves[s2.sc] = t; K$.gagner(`re-${s2.sc}-${k}`, 1);
            if (t.length === nE) { s2.finis[s2.sc] = 1; if (!s2.fautes) s2.sansFaute[s2.sc] = 1; log(`Reality Error : « ${S.nom} » corrigée`); earn('erreur-realite'); if (SCENES.every((_, i) => s2.finis[i])) { K$.gagner('re-tout', 5); if (SCENES.every((_, i) => s2.sansFaute[i])) earn('oeil-anomalie'); } }
            sv(s2); if (t.length === nE) finAnomalies(); draw(['ok', '✔ ' + S.erreurs[k]]); }
          else { s2.fautes++; sv(s2); g.classList.add('re-non'); setTimeout(() => g.classList.remove('re-non'), 500); const b = H.$('.re-hud b:last-child', v); if (b) b.textContent = s2.fautes; }
        });
        H.$$('[data-sc]', v).forEach(b => b.onclick = () => { const s2 = st(); s2.sc = +b.dataset.sc; s2.fautes = 0; sv(s2); draw(); });
        const su = H.$('#re-suiv', v); if (su) su.onclick = () => { const s2 = st(); s2.sc++; s2.fautes = 0; sv(s2); draw(); };
      };
      draw();
    },
  });
})();
