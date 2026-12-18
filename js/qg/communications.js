// Installations de communication : radio longue portée, communications chiffrées, transmission satellite, antennes,
// studio de diffusion, traduction automatique, télécommunications, réception des signaux, urgence, messagerie.
(() => {
  const { lire, ecrire, hash, rng, jour, bulle, ordre, decisions, esc } = H.kit;
  const C = '#5b8def', tete = H.kit.tete('Installations de communication', '📡', C), K$ = H.kit.caisse('h51-comms-gains');
  H.comms = { gains: K$.total };
  const log = t => H.journal?.log('communication', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const fr = x => String(x).replace('.', ',');
  const allerA = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });

  /* ======================= 41. RADIO LONGUE PORTÉE ======================= */
  const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
  const enMorse = t => t.toUpperCase().split(' ').map(w => [...w].map(c => MORSE[c] || '').filter(Boolean).join(' ')).join(' / ');
  const MOTS = ['SOS', 'HANGAR', 'ATLAS', 'CYBER', 'RADIO', 'ANTENNE', 'SIGNAL', 'ALERTE'];
  const BANDES = [['80 m', 3.6, 'nuit', 'Porte loin la nuit, presque morte le jour (absorbée par la couche D).'], ['40 m', 7.1, 'nuit', 'La bande de nuit par excellence pour l\'Europe et au-delà.'], ['20 m', 14.2, 'jour', 'La reine du jour : le monde entier quand le Soleil éclaire l\'ionosphère.'], ['10 m', 28.5, 'jour', 'Ouverte seulement en journée et quand l\'activité solaire est forte.']];
  H.view('radio-longue-portee', {
    title: 'Station radio longue portée', icon: 'radio-longue-portee', sub: 'Ondes courtes, ionosphère et morse', zone: 'Communication',
    render(v) {
      const K = 'h51-radio-lp', mot = MOTS[hash('m' + jour()) % MOTS.length];
      let ac = null;
      const draw = msg => {
        const s = lire(K, { morse: '', prop: {} }), h = new Date().getHours(), nuit = h < 7 || h >= 19;
        v.innerHTML = tete('radio-longue-portee', '📻 Station radio longue portée', 'Les ondes courtes (de 3 à 30 MHz) rebondissent sur l\'ionosphère, une couche électrisée de la haute atmosphère, et peuvent faire le tour de la Terre. Mais chaque bande a ses heures. Et quand tout tombe, le bon vieux morse passe encore.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🌍 Quelle bande à quelle heure ?</h3><p>Il est ${h} h : c'est ${nuit ? 'la nuit 🌙' : 'le jour ☀️'}. Pour chaque bande, choisis quand elle porte le plus loin.</p>
              ${BANDES.map(([n, f, q, ex]) => `<div class="pd-d ${s.prop[n] ? (s.prop[n] === q ? 'bon' : 'faux') : ''}"><span><b>${n}</b> (${fr(f)} MHz)${s.prop[n] === q ? `<br><small class="hint">${ex}</small>` : ''}</span><span><button class="btn" data-pr="${n}|jour">☀️</button> <button class="btn" data-pr="${n}|nuit">🌙</button></span></div>`).join('')}
              <p class="hint">Règle simple : plus la fréquence est haute, plus il faut de soleil pour qu'elle rebondisse. Bande conseillée maintenant : <b>${nuit ? '40 m' : '20 m'}</b>.</p></div>
            <div class="card"><h3>· — · Le morse</h3><p>Message reçu ce matin (écoute-le ou lis-le) :</p><p class="jx-cesar">${enMorse(mot)}</p><button class="btn" id="rl-ec">🔊 Écouter</button>
              <div class="row" style="gap:6px;margin-top:8px"><input id="rl-m" placeholder="Le mot en clair" style="flex:1"><button class="btn primary" id="rl-go">Valider</button></div>${s.morse === jour() ? '<p>✅ Message du jour décodé.</p>' : ''}
              <details><summary>📖 Alphabet morse</summary><div class="cm-morse">${Object.entries(MORSE).map(([l, c]) => `<span><b>${l}</b> ${c}</span>`).join('')}</div></details>
              <label class="sx-l">Traducteur texte → morse<input id="rl-t" placeholder="Tape un texte"></label><p class="jx-cesar clair" id="rl-o"></p></div></div>`;
        H.$$('[data-pr]', v).forEach(b => b.onclick = () => { const [n, q] = b.dataset.pr.split('|'), s2 = lire(K, { prop: {} }); s2.prop[n] = q; ecrire(K, s2); if (BANDES.every(x => s2.prop[x[0]] === x[2]) && K$.gagner('prop', 6)) { earn('propagation'); log('Radio : propagation des bandes comprise'); return draw(['ok', '✔ Les quatre bandes sont bien placées.']); } draw(); });
        H.$('#rl-ec', v).onclick = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); let t = ac.currentTime + .1; const u = .08; for (const c of enMorse(mot)) { if (c === '.' || c === '-') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 650; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.15, t); o.start(t); t += c === '.' ? u : 3 * u; o.stop(t); g.gain.setValueAtTime(0, t); t += u; } else if (c === ' ') t += 2 * u; else t += 4 * u; } } catch {} };
        H.$('#rl-go', v).onclick = () => { if (H.$('#rl-m', v).value.trim().toUpperCase() !== mot) return draw(['faute', '✘ Ce n\'est pas le bon mot. Un espace sépare les lettres.']); const s2 = lire(K, {}); s2.morse = jour(); ecrire(K, s2); earn('morse'); K$.gagner('morse-' + jour(), 4); log(`Radio : message morse « ${mot} » décodé`); draw(['ok', `✔ Le message était ${mot}.`]); };
        H.$('#rl-t', v).oninput = e => { H.$('#rl-o', v).textContent = enMorse(e.target.value); };
      };
      draw();
    },
  });

  /* ======================= 42. COMMUNICATIONS CRYPTÉES ======================= */
  const pmod = (b, e, m) => { let r = 1n, x = BigInt(b) % BigInt(m), k = BigInt(e); const M = BigInt(m); while (k > 0n) { if (k & 1n) r = r * x % M; x = x * x % M; k >>= 1n; } return Number(r); };
  H.view('com-cryptees', {
    title: 'Centre de communications cryptées', icon: 'com-cryptees', sub: 'Échange de clés et attaque de l\'homme du milieu', zone: 'Communication',
    render(v) {
      const K = 'h51-comcrypt', P = 23, G = 5;
      let a = 6, b = 15, mitm = null;
      const nouveauMitm = () => { const r = Math.random() < .5; mitm = { actif: r, rep: null, ca: (hash('ca' + Math.random()) % 90000 + 10000), cb: 0 }; mitm.cb = r ? (hash('cb' + Math.random()) % 90000 + 10000) : mitm.ca; };
      nouveauMitm();
      const draw = msg => {
        const s = lire(K, { dh: false, mitm: 0 }), A = pmod(G, a, P), B = pmod(G, b, P), Ka = pmod(B, a, P), Kb = pmod(A, b, P);
        const fmt = n => String(n).replace(/(\d{5})/, '$1').match(/.{1,5}/g).join(' ');
        v.innerHTML = tete('com-cryptees', '🔏 Centre de communications cryptées', 'Comment deux personnes qui ne se sont jamais vues peuvent-elles se mettre d\'accord sur une clé secrète, alors que tout le monde écoute ? C\'est l\'échange de Diffie-Hellman, au cœur de HTTPS, des VPN et des messageries chiffrées. Sa faiblesse : sans vérification, un intermédiaire peut se glisser entre les deux.') + bulle(msg) +
          `<div class="card"><h3>🤝 Diffie-Hellman avec de petits nombres</h3><p class="hint">Paramètres publics : nombre premier p = ${P}, générateur g = ${G}. (En vrai, p fait plus de 600 chiffres.)</p>
            <div class="cc-dh"><div><b>👩 Alice</b><label class="sx-l">Secret a : ${a}<input type="range" min="2" max="21" value="${a}" id="dh-a"></label><p>Elle envoie A = g<sup>a</sup> mod p = <b>${A}</b></p><p>Elle calcule B<sup>a</sup> mod p = <b class="cc-cle">${Ka}</b></p></div>
              <div class="cc-canal"><span>📢 canal public</span><p>A = ${A} →</p><p>← B = ${B}</p><small>Ève voit p, g, A et B, mais pas a ni b.</small></div>
              <div><b>👨 Bob</b><label class="sx-l">Secret b : ${b}<input type="range" min="2" max="21" value="${b}" id="dh-b"></label><p>Il envoie B = g<sup>b</sup> mod p = <b>${B}</b></p><p>Il calcule A<sup>b</sup> mod p = <b class="cc-cle">${Kb}</b></p></div></div>
            <p>${Ka === Kb ? `✅ Les deux obtiennent la même clé, <b>${Ka}</b>, sans jamais l'avoir envoyée. Pour la retrouver, Ève devrait résoudre un logarithme discret : facile avec 23, impossible en pratique avec un nombre de 600 chiffres.` : ''}</p></div>
          <div class="card"><h3>🕵️ L'homme du milieu</h3><p>Si Ève intercepte l'échange, elle fait un Diffie-Hellman avec Alice <b>et</b> un autre avec Bob : chacun croit parler à l'autre. Parade : comparer à voix haute (ou en personne) une empreinte de la clé, comme le « numéro de sécurité » des messageries chiffrées.</p>
            <div class="cc-num"><div><small>Numéro de sécurité sur le téléphone d'Alice</small><b>${fmt(mitm.ca)} ${fmt(mitm.ca * 7 % 99991)}</b></div><div><small>Numéro de sécurité sur le téléphone de Bob</small><b>${fmt(mitm.cb)} ${fmt(mitm.cb * 7 % 99991)}</b></div></div>
            ${mitm.rep == null ? `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-mi="0">✅ Conversation sûre</button><button class="btn" data-mi="1">🚨 Quelqu'un est au milieu</button></div>` : `<p>${mitm.rep === mitm.actif ? '✔' : '✘'} ${mitm.actif ? 'Les numéros diffèrent : chaque téléphone a négocié sa clé avec Ève.' : 'Les numéros sont identiques : la clé est bien partagée entre Alice et Bob.'}</p><button class="btn" id="mi-n">🔁 Nouvel appel</button>`}<p class="hint">Bonnes détections : ${s.mitm}</p></div>`;
        const dhFait = () => { const s2 = lire(K, {}); if (!s2.dh) { s2.dh = true; ecrire(K, s2); earn('diffie-hellman'); K$.gagner('dh', 6); log('Communications cryptées : échange Diffie-Hellman réalisé'); } };
        H.$('#dh-a', v).oninput = e => { a = +e.target.value; dhFait(); draw(); };
        H.$('#dh-b', v).oninput = e => { b = +e.target.value; const s2 = lire(K, {}); if (!s2.dh) { s2.dh = true; ecrire(K, s2); earn('diffie-hellman'); K$.gagner('dh', 6); log('Communications cryptées : échange Diffie-Hellman réalisé'); } draw(); };
        H.$$('[data-mi]', v).forEach(x => x.onclick = () => { mitm.rep = x.dataset.mi === '1'; if (mitm.rep === mitm.actif) { const s2 = lire(K, { mitm: 0 }); s2.mitm++; ecrire(K, s2); if (s2.mitm >= 3) earn('anti-mitm'); K$.gagner('mitm-' + jour(), 4); } draw(); });
        const n = H.$('#mi-n', v); if (n) n.onclick = () => { nouveauMitm(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 43. TRANSMISSION SATELLITE ======================= */
  const ORBITES = [['leo', 'LEO, orbite basse', 550, 'Petite latence, mais il faut des centaines de satellites et l\'antenne doit suivre leur passage.'], ['meo', 'MEO, orbite moyenne', 8000, 'Compromis utilisé par certaines constellations et par le GPS (20 200 km).'], ['geo', 'GEO, orbite géostationnaire', 35786, 'Le satellite paraît immobile : une parabole fixe suffit, mais la latence est forte.']];
  H.view('transmission-satellite', {
    title: 'Salle de transmission satellite', icon: 'transmission-satellite', sub: 'Orbites, latence et bilan de liaison', zone: 'Communication',
    render(v) {
      const K = 'h51-tx-sat', D = { orb: 'geo', p: 20, g: 42, f: 12000 };
      const draw = msg => {
        const s = lire(K, D), O = ORBITES.find(x => x[0] === s.orb), lat = 2 * O[2] / 299792 * 1000 * 2;
        const fspl = 20 * Math.log10(O[2]) + 20 * Math.log10(s.f) + 32.44, recu = 10 * Math.log10(s.p) + s.g + 20 - fspl, seuil = -125, marge = recu - seuil;
        v.innerHTML = tete('transmission-satellite', '🛰️ Salle de transmission satellite', 'D\'ici partent les liaisons montantes vers les satellites. Deux questions guident tout : à quelle distance est le satellite (ce qui fixe la latence), et le signal arrivera-t-il assez fort après des milliers de kilomètres (le bilan de liaison) ? La gestion des satellites eux-mêmes se fait à la station satellite.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🌐 Choisir l'orbite</h3><div class="row" style="gap:5px;flex-wrap:wrap">${ORBITES.map(([k, n]) => `<button class="btn ${s.orb === k ? 'primary' : ''}" data-o="${k}">${n}</button>`).join('')}</div>
              <div class="stats ia-st"><div class="stat"><b>${O[2].toLocaleString('fr-FR')} km</b><span>altitude</span></div><div class="stat"><b>${Math.round(lat)} ms</b><span>aller-retour d'une requête (sol → satellite → sol, puis retour)</span></div></div><p class="hint">${O[3]} Une visioconférence devient pénible au-delà de 300 ms environ.</p>
              <svg viewBox="0 0 400 150" class="ins-svg"><rect width="400" height="150" fill="#0b1a2a"/><circle cx="200" cy="200" r="90" fill="#1f3a4f"/>${ORBITES.map(([k, , alt], i) => `<circle cx="200" cy="200" r="${100 + [12, 40, 85][i]}" fill="none" stroke="${s.orb === k ? C : '#2c3e50'}" stroke-dasharray="${s.orb === k ? '' : '4 4'}"/>`).join('')}<text x="${200 + Math.cos(-1.2) * (100 + [12, 40, 85][ORBITES.indexOf(O)])}" y="${200 + Math.sin(-1.2) * (100 + [12, 40, 85][ORBITES.indexOf(O)])}" font-size="16" text-anchor="middle">🛰️</text><text x="200" y="140" text-anchor="middle" font-size="14">📡</text></svg></div>
            <div class="card"><h3>📶 Bilan de liaison descendante</h3><label class="sx-l">Puissance de l'émetteur : <b>${s.p} W</b><input type="range" min="1" max="200" value="${s.p}" data-k="p"></label><label class="sx-l">Gain de notre parabole : <b>${s.g} dBi</b><input type="range" min="20" max="60" value="${s.g}" data-k="g"></label><label class="sx-l">Fréquence : <b>${fr(s.f / 1000)} GHz</b><input type="range" min="1500" max="30000" step="500" value="${s.f}" data-k="f"></label>
              <div class="stats ia-st"><div class="stat"><b>−${fr(fspl.toFixed(1))} dB</b><span>perte en espace libre</span></div><div class="stat"><b style="color:${marge >= 3 ? '#6fcf7f' : '#eb5757'}">${marge >= 0 ? '+' : ''}${fr(marge.toFixed(1))} dB</b><span>marge au-dessus du seuil de réception</span></div></div>
              <p class="hint">Chaque fois que la distance ou la fréquence double, on perd 6 dB. Il faut garder au moins 3 dB de marge pour la pluie, qui affaiblit surtout les hautes fréquences. Modèle simplifié (gain du satellite inclus forfaitairement).</p></div></div>`;
        H.$$('[data-o]', v).forEach(x => x.onclick = () => { const s2 = lire(K, D); s2.orb = x.dataset.o; ecrire(K, s2); const vus = lire('h51-tx-orb', {}); vus[x.dataset.o] = 1; ecrire('h51-tx-orb', vus); if (Object.keys(vus).length === 3 && K$.gagner('orbites', 4)) earn('orbites'); draw(); });
        H.$$('[data-k]', v).forEach(c => c.oninput = () => { const s2 = lire(K, D); s2[c.dataset.k] = +c.value; ecrire(K, s2); const O2 = ORBITES.find(x => x[0] === s2.orb), m = 10 * Math.log10(s2.p) + s2.g + 20 - (20 * Math.log10(O2[2]) + 20 * Math.log10(s2.f) + 32.44) + 125; if (s2.orb === 'geo' && m >= 3 && s2.f >= 10000 && K$.gagner('bilan', 8)) { earn('bilan-liaison'); log('Transmission satellite : bilan de liaison GEO bouclé avec 3 dB de marge'); return draw(['ok', '✔ Liaison géostationnaire en bande Ku avec plus de 3 dB de marge.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 44. GESTION DES ANTENNES ======================= */
  const ANT = [['omni', '📍 Antenne verticale omnidirectionnelle', 'Gain faible, écoute dans toutes les directions'], ['yagi', '🪜 Antenne Yagi', 'Directive, gain moyen, se tourne vers la cible'], ['parabole', '🥣 Parabole', 'Très directive, gain très élevé, pointage précis'], ['dipole', '➖ Dipôle filaire', 'Simple et bon marché, pour les ondes courtes']];
  const MISS = [['m1', 'Recevoir les talkies-walkies de l\'équipe partout autour du hangar', 'omni'], ['m2', 'Liaison montante vers un satellite géostationnaire', 'parabole'], ['m3', 'Relier le hangar à un relais situé à 15 km, toujours dans la même direction', 'yagi'], ['m4', 'Écouter les ondes courtes du monde entier à moindre coût', 'dipole']];
  H.view('antennes', {
    title: 'Centre de gestion des antennes', icon: 'antennes', sub: 'Choisir et pointer les antennes du toit', zone: 'Communication',
    render(v) {
      const K = 'h51-antennes', cible = 20 + hash('az' + jour()) % 320;
      const draw = msg => {
        const s = lire(K, { az: 0, choix: {}, pointe: '' }), d = Math.abs(((s.az - cible + 540) % 360) - 180), sig = Math.max(0, Math.cos(Math.min(90, d) * Math.PI / 180)) ** 6, dbm = sig > .001 ? -100 + 60 * sig : -110;
        v.innerHTML = tete('antennes', '📡 Centre de gestion des antennes', 'Le toit du hangar porte une forêt d\'antennes, chacune faite pour un usage. Une antenne ne crée pas d\'énergie : elle la concentre. Plus elle a de gain, plus elle est directive… et plus il faut la pointer précisément.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎯 Quelle antenne pour quelle mission ?</h3>${MISS.map(([id, t, bon]) => `<div class="pd-d ${s.choix[id] ? (s.choix[id] === bon ? 'bon' : 'faux') : ''}"><span>${t}</span><select data-m="${id}"><option value="">—</option>${ANT.map(([k, n]) => `<option value="${k}" ${s.choix[id] === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`).join('')}
              <ul class="cm-fil">${ANT.map(([, n, d2]) => `<li><b>${n}</b> : ${d2}</li>`).join('')}</ul></div>
            <div class="card"><h3>🧭 Pointer la Yagi vers le relais</h3><p class="hint">Le relais du jour est quelque part autour du hangar. Tourne l'antenne et cherche le signal le plus fort (au-dessus de −42 dBm).</p>
              <svg viewBox="0 0 220 220" class="an-rose"><circle cx="110" cy="110" r="100" fill="#0d1218" stroke="#2c3e50"/>${['N', 'E', 'S', 'O'].map((t, i) => `<text x="${110 + Math.sin(i * Math.PI / 2) * 88}" y="${115 - Math.cos(i * Math.PI / 2) * 88}" text-anchor="middle" fill="#9aa5b1" font-size="12">${t}</text>`).join('')}<g transform="rotate(${s.az} 110 110)"><line x1="110" y1="110" x2="110" y2="30" stroke="${C}" stroke-width="5" stroke-linecap="round"/>${[45, 60, 75].map(y => `<line x1="98" x2="122" y1="${y}" y2="${y}" stroke="${C}" stroke-width="3"/>`).join('')}</g><circle cx="110" cy="110" r="6" fill="#fff"/></svg>
              <input type="range" min="0" max="359" value="${s.az}" id="an-az" style="width:100%"><div class="stats ia-st"><div class="stat"><b>${s.az}°</b><span>azimut</span></div><div class="stat"><b style="color:${dbm > -42 ? '#6fcf7f' : dbm > -70 ? '#f2994a' : '#eb5757'}">${Math.round(dbm)} dBm</b><span>signal reçu</span></div></div>
              <div class="an-barre"><i style="width:${Math.round(sig * 100)}%"></i></div>${s.pointe === jour() ? '<p>✅ Liaison établie avec le relais.</p>' : '<button class="btn primary" id="an-ok">🔒 Verrouiller ce pointage</button>'}</div></div>`;
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { choix: {} }); s2.choix[c.dataset.m] = c.value; ecrire(K, s2); if (MISS.every(m => s2.choix[m[0]] === m[2]) && K$.gagner('ant', 6)) { earn('antenniste'); log('Antennes : chaque mission a son antenne'); return draw(['ok', '✔ Les quatre missions ont la bonne antenne.']); } draw(); });
        H.$('#an-az', v).oninput = e => { const s2 = lire(K, {}); s2.az = +e.target.value; ecrire(K, s2); draw(); };
        const ok = H.$('#an-ok', v); if (ok) ok.onclick = () => { if (dbm <= -42) return draw(['faute', `✘ Signal trop faible (${Math.round(dbm)} dBm) : continue à chercher.`]); const s2 = lire(K, {}); s2.pointe = jour(); ecrire(K, s2); earn('alignement'); K$.gagner('point-' + jour(), 4); log(`Antennes : Yagi pointée à ${s2.az}°`); draw(['ok', `✔ Relais trouvé à ${cible}°.`]); };
      };
      draw();
    },
  });

  /* ======================= 45. STUDIO DE DIFFUSION INTERNE ======================= */
  const DEPECHES = [['d1', 'Le correctif du pare-feu sera installé ce soir à 22 h, coupure de 10 minutes.', true, 'Annoncé par la DSI dans un ticket validé.'], ['d2', 'Un collègue a entendu que les mots de passe seraient tous réinitialisés demain.', false, 'Rumeur sans source : diffuser ça provoquerait des appels au support, voire du phishing opportuniste.'],
    ['d3', 'Campagne de phishing en cours : faux mails « Votre colis H51 » avec un lien.', true, 'Confirmé par le SOC, avec des exemples : à diffuser vite.'], ['d4', 'Une vidéo montre la directrice annonçant des licenciements.', false, 'Vidéo non authentifiée, voix légèrement décalée : probable deepfake. On vérifie avant tout.'],
    ['d5', 'Exercice d\'évacuation jeudi à 15 h.', true, 'Planifié par le responsable sécurité.'], ['d6', 'Le support demande par mail d\'envoyer ses codes MFA pour une migration.', false, 'Le support ne demande jamais de code MFA : c\'est une attaque, il faut la signaler et non la relayer comme une consigne.']];
  H.view('studio-diffusion', {
    title: 'Studio de diffusion interne', icon: 'studio-diffusion', sub: 'Le journal du hangar, vérifié avant l\'antenne', zone: 'Communication',
    render(v) {
      const K = 'h51-studio';
      let direct = false;
      const draw = msg => {
        const s = lire(K, { sel: {}, diff: 0, valide: false });
        v.innerHTML = tete('studio-diffusion', '🎙️ Studio de diffusion interne', 'Chaque matin, le studio diffuse le flash d\'information du hangar sur tous les écrans et dans les haut-parleurs. Une règle : ne passe à l\'antenne que ce qui est vérifié. Une fausse alerte diffusée à tout le personnel fait autant de dégâts qu\'une vraie attaque.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📰 Les dépêches du jour</h3><p class="hint">Coche celles qui peuvent passer à l'antenne.</p>${DEPECHES.map(([id, t, ok, ex]) => `<label class="rc-l ${s.valide ? (ok ? 'ia-sur' : 'ia-mort') : ''}"><input type="checkbox" data-d="${id}" ${s.sel[id] ? 'checked' : ''} ${s.valide ? 'disabled' : ''}> ${t}</label>${s.valide ? `<small class="hint">→ ${ex}</small>` : ''}`).join('')}
              ${s.valide ? '<button class="btn" id="st-rz">↺ Nouvelle conférence de rédaction</button>' : '<button class="btn primary" id="st-ok">✅ Valider le conducteur</button>'}</div>
            <div class="card st-plateau ${direct ? 'direct' : ''}"><div class="row" style="justify-content:space-between"><b>📺 Plateau</b><span class="st-onair">${direct ? '🔴 À L\'ANTENNE' : '⚫ hors antenne'}</span></div>
              <div class="st-prompteur">${s.valide ? DEPECHES.filter(d => d[2]).map(d => `<p>${d[1]}</p>`).join('') : '<p class="hint">Le prompteur se remplit quand le conducteur est validé.</p>'}</div>
              ${s.valide ? `<button class="btn primary" id="st-go">${direct ? '⏹ Rendre l\'antenne' : '🎬 Prendre l\'antenne'}</button>` : ''}<p class="hint">Flashs diffusés : ${s.diff}</p></div></div>`;
        H.$$('[data-d]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { sel: {} }); s2.sel[c.dataset.d] = c.checked; ecrire(K, s2); });
        const ok = H.$('#st-ok', v); if (ok) ok.onclick = () => { const s2 = lire(K, { sel: {} }), err = DEPECHES.filter(d => !!s2.sel[d[0]] !== d[2]).length; if (err) return draw(['faute', `✘ ${err} erreur(s) dans le conducteur : relis chaque dépêche, d'où vient-elle ?`]); s2.valide = true; ecrire(K, s2); earn('redacteur-antenne'); K$.gagner('studio', 8); log('Studio : conducteur vérifié, rumeurs écartées'); draw(['ok', '✔ Conducteur validé : trois informations sûres, trois pièges écartés.']); };
        const go = H.$('#st-go', v); if (go) go.onclick = () => { direct = !direct; if (direct) { const s2 = lire(K, {}); s2.diff = (s2.diff || 0) + 1; ecrire(K, s2); H.interphone?.annoncer?.('Flash info du studio : ' + DEPECHES.filter(d => d[2]).map(d => d[1]).join(' ')); log('Studio : flash info diffusé'); } draw(); };
        const rz = H.$('#st-rz', v); if (rz) rz.onclick = () => { const s2 = lire(K, {}); s2.sel = {}; s2.valide = false; ecrire(K, s2); direct = false; draw(); };
      };
      draw();
    },
  });

  /* ======================= 46. TRADUCTION AUTOMATIQUE ======================= */
  const GLOS = [['vulnerability', 'vulnérabilité'], ['patch', 'correctif'], ['threat', 'menace'], ['breach', 'violation de données'], ['firewall', 'pare-feu'], ['hashing', 'hachage'], ['phishing', 'hameçonnage'], ['backup', 'sauvegarde']];
  const FAUX = [['« The library is vulnerable » parle…', ['d\'une bibliothèque logicielle', 'd\'une librairie', 'd\'un livre'], 0, 'Library = bibliothèque (ici, de code). Une librairie se dit bookstore.'], ['« Eventually, the attacker gained access » veut dire…', ['L\'attaquant a fini par obtenir l\'accès', 'L\'attaquant a peut-être obtenu l\'accès', 'L\'attaquant obtiendra l\'accès'], 0, 'Eventually = finalement, et non éventuellement (possibly).'], ['« Actually, the server is down » signifie…', ['En fait, le serveur est en panne', 'Actuellement, le serveur est en panne', 'Le serveur est réellement éteint pour toujours'], 0, 'Actually = en fait. Actuellement se dit currently.'], ['Une traduction automatique d\'un rapport d\'incident…', ['Se relit toujours par un humain avant envoi', 'Peut partir directement au client', 'Est toujours parfaite sur le vocabulaire technique'], 0, 'Les outils se trompent sur les termes techniques et les noms propres, et un document confidentiel ne doit pas partir chez n\'importe quel service en ligne.']];
  H.view('traduction-auto', {
    title: 'Salle de traduction automatique', icon: 'traduction-auto', sub: 'Vocabulaire cyber anglais-français et faux amis', zone: 'Communication',
    render(v) {
      const K = 'h51-trad';
      let selEn = null, ordreFr = GLOS.map(g => g[1]).sort((x, y) => hash('fr' + x) - hash('fr' + y));
      const draw = msg => {
        const s = lire(K, { paires: {}, q: {} });
        v.innerHTML = tete('traduction-auto', '🌐 Salle de traduction automatique', 'En cybersécurité, presque toute la documentation est en anglais. La salle de traduction aide à apprivoiser le vocabulaire et à éviter les pièges. Pour traduire un texte entier, Atlas Translator s\'en charge.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔤 Relier chaque terme à sa traduction</h3><p class="hint">Clique un mot anglais, puis sa traduction française.</p><div class="tr-col"><div>${GLOS.map(([en]) => `<button class="btn ${s.paires[en] ? 'bon' : selEn === en ? 'primary' : ''}" data-en="${en}" ${s.paires[en] ? 'disabled' : ''}>${en}</button>`).join('')}</div><div>${ordreFr.map(f => `<button class="btn ${Object.values(s.paires).includes(f) ? 'bon' : ''}" data-fr="${esc(f)}" ${Object.values(s.paires).includes(f) ? 'disabled' : ''}>${f}</button>`).join('')}</div></div><p class="hint">${Object.keys(s.paires).length} / ${GLOS.length}</p><button class="btn" id="tr-rz">↺</button></div>
            <div class="card"><h3>⚠️ Les faux amis</h3>${FAUX.map(([q, ch, b, ex], i) => `<div class="cf-q"><b>${q}</b><div class="cf-ch">${ch.map((c, j) => `<button class="btn ${s.q[i] == null ? '' : j === b ? 'bon' : s.q[i] === j ? 'faux' : ''}" data-q="${i}:${j}" ${s.q[i] != null ? 'disabled' : ''}>${c}</button>`).join('')}</div>${s.q[i] != null ? `<small class="hint">${ex}</small>` : ''}</div>`).join('')}<button class="btn" data-go="atlas-translator">🤖 Ouvrir Atlas Translator</button></div></div>`;
        H.$$('[data-en]', v).forEach(x => x.onclick = () => { selEn = x.dataset.en; draw(); });
        H.$$('[data-fr]', v).forEach(x => x.onclick = () => { if (!selEn) return; const bon = GLOS.find(g => g[0] === selEn)[1] === x.dataset.fr; if (!bon) { selEn = null; return draw(['faute', '✘ Ce n\'est pas la bonne traduction.']); } const s2 = lire(K, { paires: {} }); s2.paires[selEn] = x.dataset.fr; selEn = null; ecrire(K, s2); if (Object.keys(s2.paires).length === GLOS.length && K$.gagner('glos', 6)) { earn('glossaire'); log('Traduction : glossaire cyber complété'); return draw(['ok', '✔ Glossaire complet.']); } draw(); });
        H.$('#tr-rz', v).onclick = () => { const s2 = lire(K, {}); s2.paires = {}; ecrire(K, s2); draw(); };
        H.$$('[data-q]', v).forEach(x => x.onclick = () => { const [i, j] = x.dataset.q.split(':').map(Number), s2 = lire(K, { q: {} }); s2.q[i] = j; ecrire(K, s2); if (FAUX.every((f, k) => s2.q[k] === f[2]) && K$.gagner('faux', 6)) earn('faux-amis'); draw(); });
        allerA(v);
      };
      draw();
    },
  });

  /* ======================= 47. TÉLÉCOMMUNICATIONS ======================= */
  const FRAUDES = [['f1', 'Un appel du « service technique de l\'opérateur » demande le code reçu par SMS pour « vérifier la ligne » de la directrice.', 'refuser', 'C\'est le début d\'une prise de contrôle de la ligne (SIM swap) : ce code permet de transférer le numéro. On ne le donne jamais.'],
    ['f2', 'Le standard téléphonique (IPBX) a passé 400 appels vers des numéros surtaxés à l\'étranger cette nuit.', 'bloquer', 'Fraude au standard : un compte SIP au mot de passe faible a été piraté. On bloque l\'international la nuit et on change les mots de passe.'],
    ['f3', 'Un fournisseur appelle pour changer son RIB et dit que « c\'est urgent, sinon livraison bloquée ».', 'rappeler', 'Arnaque au changement de RIB : on rappelle le fournisseur au numéro connu du contrat, jamais à celui donné dans l\'appel.'],
    ['f4', 'Léa demande le transfert de sa ligne vers son nouveau téléphone, via le ticket interne validé par son responsable.', 'traiter', 'Demande légitime, passée par le bon circuit.']];
  const NOEUDS_T = { H51: [110, 60], CentreA: [260, 30], CentreB: [260, 140], Paris: [420, 30], Lyon: [420, 140], Marseille: [560, 90] };
  const LIENS = [['H51', 'CentreA', 2], ['H51', 'CentreB', 3], ['CentreA', 'Paris', 1], ['CentreA', 'CentreB', 2], ['CentreB', 'Lyon', 3], ['Paris', 'Lyon', 2], ['Paris', 'Marseille', 1], ['Lyon', 'Marseille', 3]];
  H.view('telecom', {
    title: 'Centre de télécommunications', icon: 'telecom', sub: 'Routage des appels et fraudes téléphoniques', zone: 'Communication',
    render(v) {
      const K = 'h51-telecom';
      let chemin = ['H51'];
      const draw = msg => {
        const s = lire(K, { ok: 0 }), libre = LIENS.map(l => [...l]), dernier = chemin[chemin.length - 1];
        const d = decisions(v, 'h51-telecom-fraudes', FRAUDES.map(([id, t, b, ex]) => [id, t, b, ex]), [['traiter', '✅ Traiter normalement'], ['refuser', '⛔ Refuser et signaler'], ['bloquer', '🧱 Bloquer et enquêter'], ['rappeler', '📞 Rappeler au numéro connu']], () => { earn('anti-fraude'); K$.gagner('fraude', 8); log('Télécoms : quatre situations de fraude bien gérées'); });
        v.innerHTML = tete('telecom', '☎️ Centre de télécommunications', 'Le centre gère les lignes du hangar et le standard. Un appel traverse plusieurs centraux ; chaque lien n\'a qu\'un nombre limité de circuits libres. Et le téléphone reste un outil d\'attaque redoutable : prise de contrôle de la ligne, fraude au standard, faux fournisseur.') + bulle(msg) +
          `<div class="card"><h3>🔀 Acheminer un appel du hangar vers Marseille</h3><p class="hint">Clique les centraux un par un en suivant les liens. Le chiffre sur un lien = circuits libres. Évite ceux à 1, déjà presque saturés : il faut des liens à 2 circuits libres au moins.</p>
            <svg viewBox="0 0 620 180" class="ins-svg te-res"><rect width="620" height="180" fill="#0d1218"/>${libre.map(([a, b, c]) => { const [x1, y1] = NOEUDS_T[a], [x2, y2] = NOEUDS_T[b], dans = chemin.some((n, i) => (chemin[i + 1] === b && n === a) || (chemin[i + 1] === a && n === b)); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${dans ? C : c < 2 ? '#eb5757' : '#3a4552'}" stroke-width="${dans ? 5 : 2}"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 5}" fill="#cfd8dc" font-size="12" text-anchor="middle">${c}</text>`; }).join('')}
              ${Object.entries(NOEUDS_T).map(([n, [x, y]]) => `<g data-n="${n}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="18" fill="${chemin.includes(n) ? C : '#262c35'}" stroke="#4a5260"/><text x="${x}" y="${y + 33}" fill="#e6edf3" font-size="11" text-anchor="middle">${n}</text></g>`).join('')}</svg>
            <p>Chemin : <b>${chemin.join(' → ')}</b> ${dernier === 'Marseille' ? '✅ Appel établi.' : ''}</p><button class="btn" id="te-rz">↺ Raccrocher</button> <span class="hint">Appels établis : ${s.ok}</span></div>
          <div class="card"><h3>🚨 Fraudes téléphoniques</h3>${d.html}</div>`;
        d.lier(draw);
        H.$$('[data-n]', v).forEach(g => g.onclick = () => { const n = g.dataset.n, l = LIENS.find(([a, b]) => (a === dernier && b === n) || (b === dernier && a === n)); if (dernier === 'Marseille' || chemin.includes(n)) return; if (!l) return draw(['faute', `✘ Pas de lien direct entre ${dernier} et ${n}.`]); if (l[2] < 2) return draw(['faute', `✘ Le lien ${l[0]}-${l[1]} n'a plus qu'un circuit libre : risque de saturation, prends un autre chemin.`]); chemin.push(n); if (n === 'Marseille') { const s2 = lire(K, { ok: 0 }); s2.ok++; ecrire(K, s2); earn('standardiste'); K$.gagner('route-' + jour(), 4); log('Télécoms : appel acheminé vers Marseille'); return draw(['ok', '✔ Appel établi sans saturer le réseau.']); } draw(); });
        H.$('#te-rz', v).onclick = () => { chemin = ['H51']; draw(); };
      };
      draw();
    },
  });

  /* ======================= 48. RÉCEPTION DES SIGNAUX ======================= */
  const SIGS = [['fm', 98.5, 'Radio FM (broadcast)', 'Large porteuse continue, toujours présente.'], ['ads', 1090, 'ADS-B des avions', 'Petites salves très brèves : les avions diffusent leur position.'], ['gps', 1575.42, 'GPS L1', 'Sous le bruit de fond : on ne le voit presque pas sans traitement.'], ['wifi', 2412, 'Wi-Fi canal 1', 'Bloc large de 20 MHz qui clignote au rythme du trafic.'], ['brouilleur', 1575.2, 'Brouilleur GPS', 'Porteuse forte et continue pile sur la fréquence GPS : à signaler, le brouillage est illégal.']];
  H.view('reception-signaux', {
    title: 'Station de réception des signaux', icon: 'reception-signaux', sub: 'Analyseur de spectre et identification', zone: 'Communication',
    render(v) {
      const K = 'h51-reception', brouille = hash('br' + jour()) % 2 === 0;
      let raf = 0;
      const liste = SIGS.filter(x => x[0] !== 'brouilleur' || brouille);
      const draw = msg => {
        const s = lire(K, { id: {}, jour: '' }); if (s.jour !== jour()) { s.id = {}; s.jour = jour(); ecrire(K, s); }
        v.innerHTML = tete('reception-signaux', '📶 Station de réception des signaux', 'Une radio logicielle (SDR) écoute une large bande de fréquences et l\'affiche en « chute d\'eau » : le temps défile vers le bas, chaque trait lumineux est un émetteur. Identifier ce qu\'on reçoit, c\'est la base pour repérer un émetteur anormal, comme un brouilleur.') + bulle(msg) +
          `<div class="card"><div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:6px">${liste.map(x => `<button class="btn ${s.id[x[0]] ? 'bon' : ''}" data-f="${x[0]}">${fr(x[1])} MHz</button>`).join('')}</div><canvas id="rs-c" width="600" height="220" class="rs-cv"></canvas><p class="hint">Chaque bouton règle le récepteur sur une fréquence où il se passe quelque chose aujourd'hui.</p></div>
          <div class="card" id="rs-id"><p class="hint">Choisis une fréquence pour l'identifier.</p></div>`;
        const cv = H.$('#rs-c', v), ctx = cv.getContext('2d'); let freq = null;
        const ligne = () => { const img = ctx.getImageData(0, 0, 600, 219); ctx.putImageData(img, 0, 1); for (let x = 0; x < 600; x++) { let p = Math.random() * .25; const S = freq && SIGS.find(z => z[0] === freq), dx = x - 300;
            if (S) { if (S[0] === 'fm' && Math.abs(dx) < 30) p += .8 - Math.abs(dx) / 40; if (S[0] === 'ads' && Math.abs(dx) < 6 && Math.random() < .15) p += .9; if (S[0] === 'gps' && Math.abs(dx) < 60) p += .05; if (S[0] === 'wifi' && Math.abs(dx) < 120 && Math.random() < .5) p += .45; if (S[0] === 'brouilleur' && Math.abs(dx) < 4) p += 1; if (S[0] === 'brouilleur' && Math.abs(dx) < 60) p += .05; }
            const c = Math.min(1, p); ctx.fillStyle = `hsl(${240 - c * 220},90%,${10 + c * 50}%)`; ctx.fillRect(x, 0, 1, 1); } };
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 600, 220);
        const anim = () => { if (!v.isConnected || !ici('reception-signaux')) return; ligne(); raf = requestAnimationFrame(anim); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(anim);
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { freq = b.dataset.f; H.$$('[data-f]', v).forEach(x => x.classList.toggle('primary', x === b)); const S = SIGS.find(z => z[0] === freq), s2 = lire(K, { id: {} });
          H.$('#rs-id', v).innerHTML = `<h3>📻 ${fr(S[1])} MHz</h3>${s2.id[freq] ? `<p>✔ <b>${S[2]}</b> : ${S[3]}</p>` : `<p>Qu'est-ce que c'est ?</p><div class="row" style="gap:5px;flex-wrap:wrap">${SIGS.filter(x => x[0] !== 'brouilleur' || brouille).sort((x, y) => hash(x[0]) - hash(y[0])).map(x => `<button class="btn" data-r="${x[0]}">${x[2]}</button>`).join('')}</div>`}`;
          H.$$('[data-r]', v).forEach(r => r.onclick = () => { const s3 = lire(K, { id: {} }); if (r.dataset.r !== freq) { H.$('#rs-id', v).insertAdjacentHTML('beforeend', '<p class="hint">✘ Pas ça : observe la forme du signal.</p>'); return; } s3.id[freq] = 1; ecrire(K, s3); if (freq === 'brouilleur') { earn('chasseur-brouilleur'); log('Réception : brouilleur GPS repéré'); } if (liste.every(x => s3.id[x[0]]) && K$.gagner('spectre-' + jour(), 6)) { earn('spectre'); log('Réception : tous les signaux du jour identifiés'); } b.classList.add('bon'); b.click(); }); });
      };
      draw();
    },
  });

  /* ======================= 49. COMMUNICATIONS D'URGENCE ======================= */
  const MOYENS = [['p', 'Messagerie et téléphonie de l\'entreprise'], ['a', 'Téléphones mobiles personnels et groupe SMS'], ['c', 'Radios talkies-walkies et radio longue portée'], ['e', 'Téléphone satellite et messager à pied']];
  H.view('com-urgence', {
    title: 'Salle de communications d\'urgence', icon: 'com-urgence', sub: 'Plan PACE et communication de crise', zone: 'Communication',
    render(v) {
      const K = 'h51-com-urgence';
      const draw = msg => {
        const s = lire(K, { pace: {} }), okP = MOYENS.every(([k]) => s.pace[k] === k);
        const o = ordre(v, 'h51-com-urg-ordre', ['Alerter : prévenir la cellule de crise par le moyen principal', 'Basculer sur le moyen secondaire si le principal ne répond pas', 'Envoyer un premier message court : ce qui se passe, quoi faire, prochain point', 'Tenir des points réguliers à heure fixe', 'Informer l\'extérieur (clients, autorités) avec un message validé', 'Annoncer la fin de crise et faire le retour d\'expérience'], () => { K$.gagner('crise-com', 6); earn('crise-com'); });
        v.innerHTML = tete('com-urgence', '🚨 Salle de communications d\'urgence', 'Pendant une cyberattaque, la messagerie de l\'entreprise est souvent la première à tomber… ou à être lue par l\'attaquant. Le plan PACE prévoit quatre niveaux de moyens : Principal, Alternatif, Contingent, Urgence. Pour joindre les secours en Europe : le 112.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🧩 Construire le plan PACE</h3><p class="hint">Range les moyens du plus courant au plus robuste.</p>${['P : Principal', 'A : Alternatif', 'C : Contingent', 'E : Urgence'].map((n, i) => { const k = 'pace'[i]; return `<div class="pd-d ${s.pace[k] ? (s.pace[k] === k ? 'bon' : 'faux') : ''}"><b>${n}</b><select data-pc="${k}"><option value="">—</option>${MOYENS.map(([m, t]) => `<option value="${m}" ${s.pace[k] === m ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`; }).join('')}
              <p class="hint">${okP ? '✅ Plan cohérent : si l\'attaquant tient le réseau, on parle par des moyens qu\'il ne contrôle pas.' : 'Le moyen d\'urgence doit marcher même sans électricité ni réseau.'}</p></div>
            <div class="card"><h3>📣 Déroulé de la communication de crise</h3>${o.html}</div></div>
          <div class="card"><h3>📝 Modèle de premier message</h3><pre class="lb-code" style="white-space:pre-wrap">[CRISE – ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}] Incident informatique en cours.
Ce que vous devez faire : ne pas allumer les postes éteints, ne pas utiliser la messagerie habituelle.
Canal à utiliser : groupe SMS « H51 crise ».
Prochain point : dans 1 heure.</pre></div>`;
        o.lier(draw);
        H.$$('[data-pc]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { pace: {} }); s2.pace[c.dataset.pc] = c.value; ecrire(K, s2); if (MOYENS.every(([k]) => s2.pace[k] === k) && K$.gagner('pace', 6)) { earn('plan-pace'); log('Urgence : plan PACE construit'); return draw(['ok', '✔ Plan PACE complet.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 50. CENTRE DE MESSAGERIE ======================= */
  const MAILS = [['m1', 'facturation@fournisseur-net.fr', 'Facture de novembre', 'pass', 'pass', 'pass', 'livrer', 'Les trois contrôles passent : courrier légitime.'],
    ['m2', 'securite@banque-exemple.fr', 'Votre compte va être bloqué', 'fail', 'none', 'fail', 'rejeter', 'SPF et DMARC en échec avec une politique « reject » publiée par la banque : usurpation, on rejette.'],
    ['m3', 'agnes@h51.local', 'Virement urgent et confidentiel', 'fail', 'none', 'fail', 'quarantaine', 'Le message prétend venir de notre directrice mais part d\'un serveur extérieur : arnaque au président, quarantaine et alerte au SOC.'],
    ['m4', 'newsletter@salon-cyber.fr', 'Programme du salon', 'pass', 'fail', 'pass', 'livrer', 'DKIM a échoué (message modifié par une liste de diffusion), mais SPF aligné : DMARC passe, on livre.'],
    ['m5', 'support@h51-livraison.co', 'Votre colis H51', 'pass', 'pass', 'pass', 'quarantaine', 'Tout « passe » car l\'attaquant a configuré son propre domaine : SPF/DKIM/DMARC prouvent l\'origine, pas l\'honnêteté. Domaine imitant le nôtre, signalé par le SOC : quarantaine.']];
  H.view('centre-messagerie', {
    title: 'Centre de messagerie interne', icon: 'centre-messagerie', sub: 'Serveur de mail, SPF, DKIM et DMARC', zone: 'Communication',
    render(v) {
      const draw = msg => {
        const badge = x => `<span class="cm-auth ${x}">${x === 'pass' ? '✔' : x === 'fail' ? '✘' : '—'}</span>`;
        const d = decisions(v, 'h51-centre-mess', MAILS.map(([id, de, obj, spf, dkim, dm, b, ex]) => [id, `<b>✉️ ${obj}</b><br><small>De : <code>${de}</code></small><br><small>SPF ${badge(spf)} · DKIM ${badge(dkim)} · DMARC ${badge(dm)}</small>`, b, ex]), [['livrer', '📥 Livrer'], ['quarantaine', '🗃️ Quarantaine'], ['rejeter', '⛔ Rejeter']], () => { earn('dmarc'); K$.gagner('dmarc', 10); log('Centre de messagerie : file de réception triée sans erreur'); });
        v.innerHTML = tete('centre-messagerie', '📨 Centre de messagerie interne', 'Les serveurs de messagerie du hangar : chaque courriel entrant est contrôlé avant d\'arriver dans une boîte. SPF vérifie que le serveur expéditeur est autorisé par le domaine, DKIM qu\'une signature n\'a pas été cassée, et DMARC dit quoi faire si ça échoue. Les échanges entre collègues et Atlas se lisent dans la messagerie interne.') + bulle(msg) +
          `<div class="card"><h3>📬 File d'attente du serveur</h3>${d.html}</div><div class="row" style="gap:6px"><button class="btn" data-go="messagerie">💬 Messagerie interne</button><button class="btn" data-go="centre-courrier">📮 Centre de courrier</button></div>`;
        d.lier(draw); allerA(v);
      };
      draw();
    },
  });
})();
