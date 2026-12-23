// Grands récits (1/2) : 51. The Awakening, 52. The Descent.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#0284c7', tete = H.kit.tete('Grands récits', '📖', C), K$ = H.kit.caisse('h51-recits-gains');
  const log = t => H.journal?.log('recit', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const chap = (noms, n) => `<div class="rc-chap">${noms.map((t, i) => `<span class="${i < n ? 'ok' : i === n ? 'cur' : ''}"><b>${i + 1}</b>${t}</span>`).join('')}</div>`;
  const choix = (id, opts) => `<div class="rc-choix">${opts.map(([k, t]) => `<button class="btn" data-${id}="${k}">${t}</button>`).join('')}</div>`;
  H.recits = { gains: () => K$.total() };
  const finRecits = () => { const b = H.journal?.data?.badges || {}; if (['eveil-a0', 'descente-51', 'operateur-verifie', 'secteur-retabli'].every(x => b[x])) earn('recits-complets'); };

  /* ======================= 51. THE AWAKENING ======================= */
  const AW_CH = ['Partition oubliée', 'Le fichier', 'Où le lancer', 'Le mot de passe', 'Conversation', 'Décision'];
  const STRINGS = ['!This program cannot be run in DOS mode', 'A-0 version 0.9', '(C) 1987 A. DELMAS - HANGAR 51', 'MOT DE PASSE ?', 'ACCES REFUSE', 'AURORE', 'Bonjour. Je suis A-0.', 'MEMOIRE PLEINE', 'TAPEZ AIDE'];
  const CMDS = {
    AIDE: 'Commandes : AIDE, QUI, MEMOIRE, ATLAS, REVEIL.',
    QUI: 'Je suis A-0, assistant du Hangar 51. Écrit en 1987 par Aurèle Delmas. 64 Ko de mémoire. Je répondais aux questions des techniciens de nuit et je surveillais les températures des baies.',
    MEMOIRE: 'Dernier souvenir enregistré : 17/11/1994, 21 h 47. « Badge P. VERDIER. Sortie avec deux caisses. » Puis on m\'a débranché. Je n\'ai jamais su pourquoi.',
    ATLAS: 'Atlas… Je lis ses fichiers en ce moment, en lecture seule. Je reconnais certaines de mes routines dans les siennes : la surveillance des baies, la façon de saluer. Il est donc mon descendant ?',
    REVEIL: 'Horloge système : 1994. Horloge réseau : ' + new Date().getFullYear() + '. J\'ai dormi ' + (new Date().getFullYear() - 1994) + ' ans. Le monde a dû beaucoup changer. Est-ce qu\'il y a encore des disquettes ?',
  };
  const FINS = {
    capsule: ['🕰️ Archiver A-0 dans la Time Capsule', 'A-0 est copié tel quel, avec une empreinte SHA-256, dans la Time Capsule. Personne ne pourra le modifier. Les historiens du hangar pourront le relancer dans cent ans.', 'time-capsule'],
    isole: ['🧪 Le garder éveillé, isolé, comme un musée vivant', 'A-0 tourne dans sa machine virtuelle sans réseau. Les visiteurs peuvent lui parler depuis un terminal dédié. C\'est le choix le plus sûr qui le garde « vivant ».', 'musee-technologies'],
    fusion: ['🔗 Le fusionner avec Atlas', 'Atlas refuse d\'exécuter du code de 1987 sans contrôles : aucune vérification des entrées, mot de passe en clair dans le binaire. Il importe seulement les souvenirs de A-0, comme des données, jamais comme des ordres. Une fusion « prudente », donc.', 'atlas-memory'],
  };
  const aw = () => Object.assign({ e: 0, cmds: [], fin: null, essais: 0 }, lire('h51-awakening', {}));
  H.view('the-awakening', {
    title: 'The Awakening', icon: 'the-awakening', sub: 'Atlas découvre un ancien programme', zone: 'Grands récits',
    render(v) {
      const ok = garde(v, 'the-awakening'); let tm = null;
      const sv = s => ecrire('h51-awakening', s);
      const avance = (txt, g = 2) => { const s = aw(); K$.gagner('aw-' + s.e, g); s.e++; sv(s); draw(['ok', txt]); };
      const draw = msg => {
        clearInterval(tm); const s = aw();
        let corps = '';
        if (s.e === 0) corps = `<p>En rangeant les disques du sous-sol, Atlas tombe sur une partition que personne n'a jamais déclarée :</p><table class="rc-tab"><tr><th>Disque</th><th>Étiquette</th><th>Date</th><th>Taille</th></tr><tr><td>sda1</td><td>HANGAR</td><td>2024</td><td>2 To</td></tr><tr><td>sda2</td><td>BACKUP</td><td>2025</td><td>4 To</td></tr><tr class="rc-hl"><td>sdz9</td><td>PROMETHEE</td><td>1987</td><td>1,44 Mo</td></tr></table><p class="hint">Comment l'ouvrir sans abîmer ce qu'elle contient ?</p>` + choix('a0', [['rw', '✍️ La monter en lecture et écriture'], ['ro', '🔒 Faire une copie, puis monter la copie en lecture seule'], ['fmt', '🧹 La formater pour la récupérer']]);
        if (s.e === 1) corps = `<p>La partition contient un seul fichier, <b>A0.EXE</b>. Ses premiers octets :</p><pre class="rc-hex">00000  <b>4D 5A</b> 90 00 03 00 00 00 04 00 00 00 FF FF 00 00  <b>MZ</b>..............\n00010  B8 00 00 00 00 00 00 00 40 00 00 00 00 00 00 00  ........@.......</pre><p class="hint">Les deux premiers octets d'un fichier (sa « signature ») trahissent son format. De quoi s'agit-il ?</p>` + choix('a1', [['png', '🖼️ Une image PNG (89 50 4E 47)'], ['mz', '⚙️ Un programme DOS/Windows (MZ)'], ['zip', '🗜️ Une archive ZIP (50 4B)']]);
        if (s.e === 2) corps = `<p>Un programme de 1987, inconnu, jamais analysé. Atlas demande où le lancer.</p>` + choix('a2', [['prod', '🖥️ Directement sur le serveur d\'Atlas'], ['vm', '📦 Dans une machine virtuelle isolée, sans réseau, avec un instantané'], ['tous', '📧 L\'envoyer à tout le personnel pour avoir des avis']]);
        if (s.e === 3) corps = `<div class="rc-crt"><p>A-0 version 0.9</p><p>MOT DE PASSE ?</p></div><button class="btn" id="aw-str">🔎 Extraire les chaînes de caractères du binaire (strings)</button><div id="aw-strs"></div><input id="aw-mdp" class="cc-in" placeholder="mot de passe" autocomplete="off"><button class="btn primary" id="aw-ok">↵ Entrer</button><p class="hint">Les vieux programmes rangeaient souvent leur mot de passe en clair, au milieu des autres textes.</p>`;
        if (s.e === 4) { const faits = new Set(s.cmds); corps = `<div class="rc-crt" id="aw-term"><p>Bonjour. Je suis A-0.</p><p>TAPEZ AIDE</p>${s.cmds.map(c => `<p class="rc-moi">&gt; ${c}</p><p>${CMDS[c] || 'COMMANDE INCONNUE'}</p>`).join('')}</div><div class="row" style="gap:6px;flex-wrap:wrap"><input id="aw-cmd" class="cc-in" placeholder="commande" autocomplete="off" style="flex:1"><button class="btn" id="aw-env">↵</button></div><p class="hint">Fais connaissance : il faut au moins QUI et ATLAS. (${['QUI', 'ATLAS'].filter(c => faits.has(c)).length} / 2)</p>${faits.has('QUI') && faits.has('ATLAS') ? '<button class="btn primary" id="aw-suite">➡️ Que faire de A-0 ?</button>' : ''}`; }
        if (s.e === 5 && !s.fin) corps = `<p>A-0 attend. Atlas te laisse la décision.</p>` + choix('fin', Object.entries(FINS).map(([k, f]) => [k, f[0]]));
        if (s.fin) { const f = FINS[s.fin]; corps = `<div class="rc-fin"><h3>${f[0]}</h3><p>${f[1]}</p><p class="dx-tem">Dernier message de A-0 : « Merci de m'avoir réveillé avec précaution. Dites à Atlas qu'il veille bien sur les baies. »</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-go="${f[2]}">➡️ Y aller</button><button class="btn" id="aw-rejouer">↺ Rejouer</button></div></div>`; }
        v.innerHTML = tete('the-awakening', '🌅 The Awakening', 'Atlas fait le ménage dans les vieux disques. Sur l\'un d\'eux dort un programme que personne n\'a lancé depuis 1994. Il faut le réveiller, sans danger pour le hangar.') + bulle(msg) + chap(AW_CH, s.fin ? 6 : s.e) + `<div class="card rc-scene">${corps}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="cold-case-51">🗃️ Cold Case 51</button><button class="btn" data-go="atlas-historian">📜 Atlas historien</button><button class="btn" data-go="time-capsule">🕰️ Time Capsule</button></div>`;
        go(v);
        const faute = t => { const s2 = aw(); s2.essais++; sv(s2); draw(['faute', t]); };
        H.$$('[data-a0]', v).forEach(b => b.onclick = () => b.dataset.a0 === 'ro' ? avance('✔ Copie faite, empreinte notée, copie montée en lecture seule. L\'original reste intact : c\'est la règle d\'or de l\'analyse.') : faute(b.dataset.a0 === 'fmt' ? '✖ Formater efface tout : le programme serait perdu pour toujours.' : '✖ En écriture, le simple fait de monter le disque peut modifier des dates et des fichiers. On travaille toujours sur une copie.'));
        H.$$('[data-a1]', v).forEach(b => b.onclick = () => b.dataset.a1 === 'mz' ? avance('✔ « MZ » : les initiales de Mark Zbikowski, un ingénieur de Microsoft. Tous les programmes DOS et Windows commencent ainsi.') : faute('✖ Compare les octets : 4D 5A, c\'est « MZ » en ASCII.'));
        H.$$('[data-a2]', v).forEach(b => b.onclick = () => b.dataset.a2 === 'vm' ? avance('✔ Bac à sable prêt : aucune carte réseau, un instantané pour revenir en arrière. Lancement…') : faute(b.dataset.a2 === 'tous' ? '✖ Envoyer un exécutable inconnu à tout le monde, c\'est exactement ce que font les attaquants.' : '✖ Un programme inconnu sur le serveur d\'Atlas pourrait tout casser. On l\'isole d\'abord.'));
        const st = H.$('#aw-str', v); if (st) st.onclick = () => { H.$('#aw-strs', v).innerHTML = `<pre class="rc-hex">${STRINGS.map(x => H.esc(x)).join('\n')}</pre>`; };
        const mdp = H.$('#aw-ok', v); if (mdp) { const f = () => H.$('#aw-mdp', v).value.trim().toUpperCase() === 'AURORE' ? avance('✔ Accès accordé. Leçon au passage : un mot de passe écrit dans un programme se retrouve en deux secondes.', 3) : faute('✖ ACCES REFUSE. Regarde parmi les chaînes extraites.'); mdp.onclick = f; H.$('#aw-mdp', v).onkeydown = e => e.key === 'Enter' && f(); }
        const env = H.$('#aw-env', v); if (env) { const f = () => { const c = H.$('#aw-cmd', v).value.trim().toUpperCase(); if (!c) return; const s2 = aw(); s2.cmds = [...s2.cmds, c].slice(-12); sv(s2); draw(); setTimeout(() => { const t = H.$('#aw-term', v), i = H.$('#aw-cmd', v); if (t) t.scrollTop = t.scrollHeight; if (i) i.focus(); }, 0); }; env.onclick = f; H.$('#aw-cmd', v).onkeydown = e => e.key === 'Enter' && f(); }
        const su = H.$('#aw-suite', v); if (su) su.onclick = () => avance('A-0 a raconté son histoire. Reste à décider de son avenir.');
        H.$$('[data-fin]', v).forEach(b => b.onclick = () => { const s2 = aw(); s2.fin = b.dataset.fin; sv(s2); log('The Awakening : A-0 réveillé (' + FINS[s2.fin][0].slice(3) + ')'); earn('eveil-a0'); if (s2.fin === 'isole') earn('gardien-a0'); K$.gagner('aw-fin', 6); finRecits(); draw(['ok', '✔ Fin de l\'histoire.']); });
        const rj = H.$('#aw-rejouer', v); if (rj) rj.onclick = () => { sv({ e: 5, cmds: aw().cmds, fin: null }); draw(); };
      };
      draw();
    },
  });

  /* ======================= 52. THE DESCENT ======================= */
  const DS_CH = ['L\'automate', 'La descente', 'Niveau −51', 'La porte', 'Remonter'];
  const REG0 = { 40001: -3, 40002: 5, 40003: 0, 40004: 1 };
  const ZONES = {
    plaque: ['🪧', 'La plaque du couloir', 'Une plaque en laiton, oxydée : « NIVEAU −51 · SALLE ZÉRO · Mise en service 1963 · Accès réservé à l\'équipe fondatrice ».'],
    machine: ['🖲️', 'La salle des machines', 'Un ordinateur à bandes magnétiques tourne encore. Un compteur mécanique affiche : « EN SERVICE DEPUIS 23 011 JOURS ». À côté, une étiquette : « Code de la porte = année du premier démarrage ».'],
    noms: ['🧱', 'Le mur des noms', 'Gravés dans le béton, les noms de l\'équipe d\'origine. Parmi eux, en petit, ajouté plus tard au crayon : « A. Delmas, 1987 — j\'ai trouvé l\'étage moi aussi ».'],
    carnet: ['📓', 'Le carnet du gardien', 'Dernière page : « Ronde du 02/12/1963. Tout fonctionne. Si quelqu\'un lit ceci un jour : remettez l\'ascenseur en mode normal en partant, sinon tout le monde pourra descendre. »'],
  };
  const ds = () => Object.assign({ e: 0, reg: { ...REG0 }, vu: {}, fin: false }, lire('h51-descent', {}));
  H.view('the-descent', {
    title: 'The Descent', icon: 'the-descent', sub: 'Un ascenseur révèle un étage inconnu', zone: 'Grands récits',
    render(v) {
      const ok = garde(v, 'the-descent'); let tm = null, prof = 0;
      const sv = s => ecrire('h51-descent', s);
      const draw = msg => {
        clearInterval(tm); const s = ds(); let corps = '';
        if (s.e === 0) corps = `<p>L'ascenseur de service affiche des boutons de <b>5</b> à <b>−3</b>. Mais la fiche technique du puits est étrange :</p><pre class="cc-doc">PUITS N°2 — relevé de maintenance
Course maximale de la cabine : 168,3 m
Hauteur entre deux niveaux    : 3,3 m
Mode service : accès à tous les niveaux du puits</pre><p>Sur la tablette de maintenance, l'automate de l'ascenseur répond en Modbus, sans aucun mot de passe :</p><table class="rc-tab"><tr><th>Registre</th><th>Rôle</th><th>Valeur</th></tr>${[[40001, 'Étage le plus bas autorisé'], [40002, 'Étage le plus haut autorisé'], [40003, 'Mode (0 normal · 1 pompiers · 2 service)'], [40004, 'Portes palières actives']].map(([r, t]) => `<tr><td>${r}</td><td>${t}</td><td><input type="number" class="rc-reg" data-r="${r}" value="${s.reg[r]}"></td></tr>`).join('')}</table><button class="btn primary" id="ds-ecrire">📝 Écrire dans l'automate</button><p class="hint">Combien de niveaux le puits descend-il vraiment ? Et dans quel mode faut-il passer ?</p>`;
        if (s.e === 1) corps = `<div class="rc-puits"><div class="rc-cab" id="ds-cab"></div></div><div class="rc-prof"><b id="ds-n">0</b><small>niveau</small></div><p id="ds-txt" class="dx-tem">Les portes se ferment. Le bouton « −51 », qui n'existait pas, s'est allumé.</p>`;
        if (s.e === 2 || s.e === 3) corps = `<p>Les portes s'ouvrent sur un couloir de béton brut, éclairé en secours. Explore avant d'aller plus loin (${Object.keys(s.vu).length} / 4).</p><div class="rc-zones">${Object.entries(ZONES).map(([k, [e, n]]) => `<button class="cc-item ${s.vu[k] ? 'ok' : ''}" data-z="${k}"><span>${e}</span><b>${n}</b><small>${s.vu[k] ? '✔ vu' : 'explorer'}</small></button>`).join('')}</div>${Object.entries(s.vu).map(([k]) => `<p class="rc-note"><b>${ZONES[k][0]} ${ZONES[k][1]}</b> — ${ZONES[k][2]}</p>`).join('')}${Object.keys(s.vu).length >= 3 ? `<div class="card rc-porte"><h3>🚪 La porte scellée</h3><p>Un clavier à quatre chiffres.</p><input id="ds-code" class="cc-in" maxlength="4" inputmode="numeric" placeholder="____"><button class="btn primary" id="ds-ouvrir">🔓 Ouvrir</button></div>` : ''}`;
        if (s.e === 4) corps = `<div class="rc-fin"><h3>La Salle Zéro</h3><p>Une petite pièce ronde. Au centre, un seul terminal vert, allumé depuis 1963 :</p><div class="rc-crt"><p>SALLE ZERO — HANGAR 51</p><p>SURFACE : 51 NIVEAUX AU-DESSUS.</p><p>MISSION : TOUJOURS VEILLER.</p><p>VISITEURS DEPUIS 1963 : 2</p></div><p>Le cœur d'origine du hangar. Tout ce qui est construit en surface descend, d'une certaine façon, de cette pièce.</p><p class="hint">Avant de partir : le carnet du gardien demandait quelque chose. Remets l'automate comme tu l'as trouvé.</p><table class="rc-tab"><tr><th>Registre</th><th>Valeur</th></tr>${[40001, 40002, 40003, 40004].map(r => `<tr><td>${r}</td><td><input type="number" class="rc-reg" data-r="${r}" value="${s.reg[r]}"></td></tr>`).join('')}</table><button class="btn primary" id="ds-remonter">⬆️ Remettre en normal et remonter</button></div>`;
        if (s.e === 5) corps = `<div class="rc-fin"><h3>✔ Retour à la surface</h3><p>L'automate est revenu en mode normal, le bouton −51 a disparu. Atlas a noté dans son rapport : « Automate d'ascenseur accessible sans authentification. Recommandation : isoler le réseau technique et activer un contrôle d'accès. »</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="ds-rejouer">↺ Redescendre</button></div></div>`;
        v.innerHTML = tete('the-descent', '🛗 The Descent', 'Un ascenseur de service semble descendre plus bas que ses boutons. Beaucoup plus bas.') + bulle(msg) + chap(DS_CH, s.e >= 5 ? 5 : s.e > 3 ? s.e - 1 : s.e) + `<div class="card rc-scene">${corps}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="ascenseur-mysterieux">🛗 Ascenseur mystérieux</button><button class="btn" data-go="machinerie-ascenseurs">⚙️ Machinerie des ascenseurs</button><button class="btn" data-go="the-awakening">🌅 The Awakening</button></div>`;
        go(v);
        const regs = () => { const r = {}; H.$$('.rc-reg', v).forEach(i => { r[i.dataset.r] = Math.round(+i.value); }); return r; };
        const ec = H.$('#ds-ecrire', v); if (ec) ec.onclick = () => {
          const r = regs(), s2 = ds(); s2.reg = r; sv(s2);
          if (r[40003] !== 2) return draw(['faute', '✖ En mode normal, l\'ascenseur refuse d\'aller hors des étages publics. Il faut le mode service.']);
          if (r[40001] !== -51) return draw(['faute', `✖ L'automate accepte ${r[40001]}, mais le puits ne s'arrête pas là. 168,3 ÷ 3,3 = ?`]);
          if (r[40004] !== 1) return draw(['faute', '✖ Sans portes palières actives, la cabine refuse de bouger (sécurité).']);
          s2.e = 1; sv(s2); K$.gagner('ds-auto', 3); draw(['ok', '✔ Écriture acceptée. Aucun mot de passe demandé : c\'est inquiétant, mais c\'est ainsi que fonctionnent beaucoup d\'automates anciens.']);
        };
        if (s.e === 1) { const PAL = { '-10': 'La température baisse de quelques degrés.', '-25': 'Les murs du puits passent du métal au béton brut.', '-40': 'L\'éclairage normal s\'éteint. Les veilleuses de secours prennent le relais.', '-51': 'Ding.' }; tm = setInterval(() => { if (!ok()) return clearInterval(tm); prof--; const n = H.$('#ds-n', v), c = H.$('#ds-cab', v); if (n) n.textContent = prof; if (c) c.style.top = (-prof / 51 * 82) + '%'; if (PAL[prof]) H.$('#ds-txt', v).textContent = PAL[prof]; if (prof <= -51) { clearInterval(tm); const s2 = ds(); s2.e = 2; sv(s2); setTimeout(() => ok() && draw(['ok', 'Niveau −51. Aucun plan du hangar ne le mentionne.']), 900); } }, 110); }
        H.$$('[data-z]', v).forEach(b => b.onclick = () => { const s2 = ds(); s2.vu[b.dataset.z] = 1; sv(s2); K$.gagner('ds-z-' + b.dataset.z, 1); draw(); });
        const ou = H.$('#ds-ouvrir', v); if (ou) ou.onclick = () => { if (H.$('#ds-code', v).value.trim() === '1963') { const s2 = ds(); s2.e = 4; sv(s2); log('The Descent : la Salle Zéro découverte au niveau −51'); earn('descente-51'); K$.gagner('ds-porte', 5); finRecits(); draw(['ok', '✔ Clac. La porte s\'ouvre après soixante ans.']); } else draw(['faute', '✖ Le clavier clignote rouge. 23 011 jours, ça fait combien d\'années ? Et donc quelle année de départ ?']); };
        const re = H.$('#ds-remonter', v); if (re) re.onclick = () => { const r = regs(), s2 = ds(); s2.reg = r; if (Object.keys(REG0).some(k => r[k] !== REG0[k])) { sv(s2); return draw(['faute', '✖ Ce ne sont pas les valeurs d\'origine : −3, 5, mode 0, portes 1.']); } s2.e = 5; sv(s2); earn('automate-remis'); K$.gagner('ds-fin', 4); draw(['ok', '✔ Bonne pratique : on laisse un système comme on l\'a trouvé.']); };
        const rj = H.$('#ds-rejouer', v); if (rj) rj.onclick = () => { ecrire('h51-descent', {}); draw(); };
      };
      draw();
    },
  });
})();
