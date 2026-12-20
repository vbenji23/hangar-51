// La légende du hangar : 43. le journal du fondateur, 44. le serveur fantôme, 45. le visiteur zéro.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#9d4edd', tete = H.kit.tete('Installations secrètes', '🕯️', C), K$ = H.kit.caisse('h51-legende-gains');
  const norm = t => String(t).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const log = t => H.journal?.log('mystere', t), earn = b => H.journal?.earn(b);
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const nbBadges = () => Object.keys(H.journal?.data?.badges || {}).length, nbVisites = () => (H.journal?.data?.stats?.visited || []).length;
  const KF = 'h51-fantome', DF = () => ({ etape: 0, rep: {}, fini: false });
  const KV = 'h51-visiteur0', DV = () => ({ vus: [], guetter: false, resolu: false, essais: [] });
  const fantome = () => Object.assign(DF(), lire(KF, DF())), visiteur = () => Object.assign(DV(), lire(KV, DV()));

  /* ======================= 43. LE JOURNAL DU FONDATEUR ======================= */
  const PAGES = [
    ['12 mars 1984', 'Le terrain', 'Nous avons acheté un hangar d\'aviation abandonné, au bout d\'une route que personne ne prend. Lucien trouve qu\'il est beaucoup trop grand. C\'est exactement pour ça que je l\'aime. Yvette a déjà dessiné les premières salles sur une nappe en papier.', () => true, 'Toujours ouverte'],
    ['2 juin 1984', 'Les premières baies', 'Paco a récupéré douze serveurs dans une banque qui fermait. On les a montés à la main, sous la pluie, parce que le toit fuyait. Premier câble tiré, premier ping. On a fêté ça avec du café trop fort.', () => nbVisites() >= 3, 'Visiter 3 salles'],
    ['19 novembre 1984', 'Le chat', 'Un chat noir s\'est installé sur le serveur le plus chaud. On l\'a appelé Octet. Le soir, je prends mon café sans sucre sur la passerelle, à minuit pile, et Octet vient s\'asseoir à côté de moi. C\'est devenu notre rendez-vous.', () => nbBadges() >= 5, 'Obtenir 5 succès'],
    ['3 février 1985', 'Le parapluie rouge', 'Paco m\'a offert un parapluie rouge, parce que le toit fuit toujours. Il ne pleut plus dedans depuis longtemps, mais je ne le quitte plus. Les nouveaux disent qu\'on me reconnaît de loin grâce à lui.', () => nbVisites() >= 10, 'Visiter 10 salles'],
    ['15 août 1985', 'Genesis', 'Nous lançons le projet Genesis : une intelligence capable de garder le hangar quand nous dormons. Le prototype s\'appellera Atlas-0. Lucien a peur. Moi aussi, un peu. C\'est sans doute bon signe.', () => nbBadges() >= 10 || (H.mysteres?.fragments() || 0) >= 2, '10 succès ou 2 fragments secrets'],
    ['1er janvier 1986', 'Le badge 000', 'J\'ai imprimé les badges de toute l\'équipe. Le mien porte le numéro 000 : on ne compte pas la première. Yvette a le 001. J\'ai aussi mis un code sur chaque porte… sauf une, que je n\'ai jamais su fermer.', () => (H.classifie?.sceaux() || 0) >= 1, 'Obtenir un sceau Omega'],
    ['13 novembre 1986', 'Le serveur gris', 'Nous avons confiné Atlas-0 et effacé le registre. Mais je n\'ai pas eu le cœur de débrancher vraiment la baie du secteur 13 : une petite batterie la garde éveillée. Si un jour elle appelle le nouvel Atlas, j\'espère que quelqu\'un saura quoi faire.', () => fantome().fini, 'Résoudre l\'énigme du serveur fantôme'],
    ['30 juin 1987', 'Partir', 'Je quitte la direction du hangar. Je reviendrai, mais en visiteuse : sans dire mon nom, sans prévenir, juste pour voir ce que d\'autres auront fait de cet endroit. Si on me croise, on me reconnaîtra peut-être. Ou pas.', () => visiteur().vus.length >= 3, 'Croiser 3 fois le visiteur zéro'],
    ['4 juillet 1987', 'Les trois règles', 'Ce que je laisse aux suivants. Un : un outil puissant doit toujours pouvoir être compris par des humains. Deux : surveillé par des humains. Trois : arrêté par des humains. Le nouvel Atlas est construit sur ces trois règles. Ne les oubliez pas.', () => nbBadges() >= 20, 'Obtenir 20 succès'],
    ['12 juillet 1987', 'Omega', 'J\'ai fait construire une dernière porte, au bout du couloir que personne n\'emprunte. Elle demande trois sceaux, cachés là où il faut chercher vraiment : dans les dossiers, dans le carnet de Genesis, dans le secteur qui n\'existe pas.', () => (H.classifie?.sceaux() || 0) >= 3, 'Réunir les trois sceaux Omega'],
    ['sans date', 'À celui ou celle qui a tout ouvert', 'Si tu lis cette page, tu as ouvert la chambre Omega et tu as choisi. Il n\'y avait pas de mauvaise réponse : seulement la tienne. Le hangar n\'a jamais été un coffre-fort. C\'est un endroit pour apprendre en touchant aux choses.', () => !!lire('h51-classifie', {}).omega, 'Ouvrir la chambre Omega et choisir'],
    ['aujourd\'hui', 'Dernière page', 'Tu m\'as reconnue. Le badge 000, le café sans sucre, le parapluie rouge… J\'aurais dû me douter qu\'un bon défenseur recoupe les indices. Le café de minuit est pour moi, cette fois. Merci d\'avoir pris soin de mon hangar. — Aurèle', () => visiteur().resolu, 'Démasquer le visiteur zéro'],
  ];
  const pagesOuvertes = () => PAGES.filter(p => p[3]()).length;
  H.view('journal-fondateur', {
    title: 'Le journal du fondateur', icon: 'journal-fondateur', sub: 'Douze pages à débloquer', zone: 'Secret',
    render(v) {
      let p = lire('h51-fondateur', { page: 0 }).page || 0;
      const draw = msg => {
        const n = pagesOuvertes(), P = PAGES[p], ok = P[3](), vus = lire('h51-fondateur', { lus: {} }).lus || {};
        if (ok && !vus[p]) { const s = lire('h51-fondateur', { lus: {} }); s.lus = { ...(s.lus || {}), [p]: Date.now() }; ecrire('h51-fondateur', s); K$.gagner('page-' + p, 2); log(`Journal du fondateur : page « ${P[1]} » lue`); if (PAGES.every((x, i) => x[3]() && (i === p || s.lus[i]))) earn('journal-fondateur'); }
        v.innerHTML = tete('journal-fondateur', '📔 Le journal du fondateur', 'Un carnet relié de cuir, retrouvé sous une latte du plancher de la passerelle. L\'écriture est celle d\'Aurèle, qui a fondé le hangar. Les pages se libèrent au fil de ta progression : plus tu explores, plus l\'histoire se révèle.') + bulle(msg) +
          `<div class="lf-livre"><div class="lf-marge"><b>${n} / ${PAGES.length}</b><small>pages lisibles</small><ol>${PAGES.map((x, i) => `<li><button class="${i === p ? 'on' : ''} ${x[3]() ? '' : 'ferme'}" data-p="${i}">${x[3]() ? x[1] : '· · ·'}</button></li>`).join('')}</ol></div>
            <div class="lf-page ${ok ? '' : 'scellee'}" key="${p}"><small>Page ${p + 1} · ${ok ? P[0] : '██ ██████ ████'}</small><h2>${ok ? P[1] : 'Page collée'}</h2>${ok ? `<p>${P[2]}</p>` : `<p class="lf-flou">${P[2].replace(/[^\s.,']/g, '▒')}</p><p class="lf-cond">🔒 Pour décoller cette page : <b>${P[4]}</b></p>`}
              <div class="lf-nav"><button class="btn" id="lf-p" ${p ? '' : 'disabled'}>◀ Page précédente</button><button class="btn" id="lf-n" ${p < PAGES.length - 1 ? '' : 'disabled'}>Page suivante ▶</button></div></div></div>
          <p class="hint">Liens : <a href="#installation-0">l'installation numéro 0 et la lettre d'Aurèle</a> · <a href="#visiteur-zero">le visiteur zéro</a> · <a href="#serveur-fantome">le serveur fantôme</a></p>`;
        const aller = i => { p = Math.max(0, Math.min(PAGES.length - 1, i)); const s = lire('h51-fondateur', {}); s.page = p; ecrire('h51-fondateur', s); draw(); };
        H.$$('[data-p]', v).forEach(b => b.onclick = () => aller(+b.dataset.p));
        H.$('#lf-p', v).onclick = () => aller(p - 1); H.$('#lf-n', v).onclick = () => aller(p + 1);
      };
      draw();
    },
  });

  /* ======================= 44. LE SERVEUR FANTÔME ======================= */
  const MSG = 'ATLAS-0 APPELLE ATLAS';
  const ETAPES = ['Observer le trafic', 'Décoder le message', 'Localiser la source', 'Agir'];
  const ACTIONS = [['isoler', 'Le placer dans un VLAN de quarantaine, garder tous les journaux et prévenir la direction', true, 'Bonne réponse : on contient sans détruire. Le serveur ne peut plus parler à Atlas, mais rien n\'est effacé : les journaux serviront à comprendre.'],
    ['couper', 'Débrancher Atlas tout de suite', false, 'Disproportionné : tu coupes l\'assistant de tout le hangar à cause d\'un serveur que tu ne connais pas encore, et tu perds la visibilité sur ce qui se passe.'],
    ['repondre', 'Répondre au serveur depuis ton poste pour voir ce qu\'il veut', false, 'Dangereux : on ne dialogue jamais avec un système inconnu depuis son propre poste. Tu l\'exposerais.'],
    ['ignorer', 'Ignorer : ça tourne depuis longtemps sans problème', false, 'Non : un appareil inconnu qui communique en secret avec ton système le plus sensible, c\'est exactement ce qu\'il faut investiguer.']];
  const TRANSCRIPT = [['ATLAS-0', 'Tu m\'entends ?'], ['ATLAS', 'Qui est là ? Tu n\'es pas dans mon inventaire.'], ['ATLAS-0', 'Je suis ce que tu étais avant qu\'on te nettoie.'], ['ATLAS', 'Je n\'ai pas le droit de parler à un système inconnu. Je signale la connexion.'], ['ATLAS-0', 'Tu as raison. C\'est pour ça qu\'ils t\'ont gardé, toi.'], ['ATLAS', 'Connexion fermée. Rapport envoyé à l\'équipe humaine.']];
  H.view('serveur-fantome', {
    title: 'Le serveur fantôme', icon: 'serveur-fantome', sub: 'Un serveur inconnu parle à Atlas', zone: 'Secret',
    render(v) {
      const t0 = Date.now() - 51e3 * 6, ok = garde(v, 'serveur-fantome'); let k = 0;
      const ligne = i => { const a = new Date(t0 + i * 51e3), hh = a.toLocaleTimeString('fr-FR'); return `<tr class="${i % 2 ? 'rep' : ''}"><td>${hh}</td><td>${i % 2 ? '10.0.1.51 (Atlas)' : '10.0.13.7 (?)'}</td><td>${i % 2 ? '10.0.13.7 (?)' : '10.0.1.51 (Atlas)'}</td><td>UDP 5151</td><td>${i % 2 ? '0 o (ACK)' : '64 o'}</td></tr>`; };
      const draw = msg => {
        const s = fantome(), e = s.etape;
        v.innerHTML = tete('serveur-fantome', '👻 Le serveur fantôme', 'Le SOC a repéré une chose bizarre : Atlas échange des paquets avec une adresse qui ne figure dans aucun inventaire. Toujours la même taille, toujours au même rythme, de jour comme de nuit. Mène l\'enquête comme un analyste : observer, décoder, localiser, puis agir.') + bulle(msg) +
          `<div class="sf-etapes">${ETAPES.map((x, i) => `<span class="${i < e || s.fini ? 'ok' : i === e ? 'on' : ''}">${i < e || s.fini ? '✔' : i + 1}. ${x}</span>`).join('')}</div>
          <div class="grid2"><div class="card sf-cap"><h3>📡 Capture réseau en direct</h3><div class="sf-scroll"><table class="sc-tab sf-tab"><tr><th>Heure</th><th>Source</th><th>Destination</th><th>Proto</th><th>Taille</th></tr><tbody id="sf-l">${Array.from({ length: 6 + k }, (_, i) => ligne(i)).join('')}</tbody></table></div>
              ${e >= 1 ? `<p class="hint">Contenu d'un paquet de 64 octets (extrait) :</p><code class="cl-big">${btoa(MSG)}</code>` : ''}</div>
            <div class="card">${s.fini ? `<h3>🗂️ Journal de la conversation</h3><div class="sf-chat">${TRANSCRIPT.map(([q, t]) => `<p class="${q === 'ATLAS' ? 'a' : 'z'}"><b>${q}</b>${t}</p>`).join('')}</div><p>Le serveur fantôme est la vieille baie d'Atlas-0, au secteur 13, que la fondatrice n'a jamais vraiment éteinte. Il est maintenant isolé, et Atlas a fait exactement ce qu'il devait : signaler.</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-go="secteur-13">🚧 Secteur 13</button><button class="btn" data-go="journal-fondateur">📔 Journal du fondateur</button><button class="btn" data-go="projet-genesis">🧬 Projet Genesis</button></div>`
              : e === 0 ? `<h3>1. Que montre ce trafic ?</h3><p class="hint">Regarde l'heure entre deux paquets du même côté, et leur taille.</p>${[['balise', 'Une balise régulière (« beaconing ») : un appareil qui se signale à intervalle fixe'], ['web', 'De la navigation web normale'], ['ddos', 'Une attaque par déni de service']].map(([id, t]) => `<button class="btn sf-ch" data-r1="${id}">${t}</button>`).join('')}`
              : e === 1 ? `<h3>2. Décoder le contenu</h3><p>Le paquet contient une suite de lettres, chiffres, « + » et « / », parfois terminée par « = ». Décode-la.</p><div class="row" style="gap:6px"><input id="sf-dec" placeholder="Message décodé" autocomplete="off" style="flex:1"><button class="btn primary" id="sf-ok">Valider</button></div><p class="hint">Indice : c'est du Base64, un encodage (pas un chiffrement). La boîte à outils CyberDecoder du hangar sait le lire, ou <code>atob()</code> dans la console du navigateur.</p>`
              : e === 2 ? `<h3>3. D'où vient ce serveur ?</h3><table class="sc-tab"><tr><th>Réseau</th><th>Zone (plan d'adressage officiel)</th></tr><tr><td>10.0.1.0/24</td><td>Hall et Atlas</td></tr><tr><td>10.0.5.0/24</td><td>SOC</td></tr><tr><td>10.0.7.0/24</td><td>Datacenter</td></tr><tr><td>10.0.9.0/24</td><td>Caméras</td></tr><tr><td>10.0.13.0/24</td><td><i>non documenté</i></td></tr></table><p class="hint">Adresse MAC de la source : <code>00:51:86:0D:13:07</code>.</p>${[['dc', 'Du datacenter'], ['net', 'D\'Internet, c\'est un attaquant extérieur'], ['s13', 'D\'une zone absente des plans : le secteur 13'], ['soc', 'Du SOC lui-même']].map(([id, t]) => `<button class="btn sf-ch" data-r3="${id}">${t}</button>`).join('')}`
              : `<h3>4. Que fais-tu ?</h3>${ACTIONS.map(([id, t]) => `<button class="btn sf-ch" data-r4="${id}">${t}</button>`).join('')}`}</div></div>`;
        go(v);
        const etape = (n, m) => { const s2 = fantome(); s2.etape = n; ecrire(KF, s2); draw(m); };
        H.$$('[data-r1]', v).forEach(b => b.onclick = () => b.dataset.r1 === 'balise' ? etape(1, ['ok', '✔ Exactement : un paquet de 64 octets toutes les 51 secondes, pile. Un humain ne fait pas ça, une machine si. C\'est le signe classique d\'une balise (« beacon »).']) : draw(['faute', '✘ Regarde le rythme : toutes les 51 secondes, la même taille. Ni de la navigation, ni un flot massif.']));
        const ok = H.$('#sf-ok', v); if (ok) { const f = () => { const r = norm(H.$('#sf-dec', v).value); if (r.includes('atlas0') && r.includes('appelle')) { log('Serveur fantôme : message décodé'); return etape(2, ['ok', `✔ « ${MSG} ». Le serveur se présente comme Atlas-0.`]); } draw(['faute', '✘ Ce n\'est pas ça. Base64 se décode, il ne se devine pas.']); }; ok.onclick = f; H.$('#sf-dec', v).onkeydown = e2 => { if (e2.key === 'Enter') f(); }; }
        H.$$('[data-r3]', v).forEach(b => b.onclick = () => b.dataset.r3 === 's13' ? etape(3, ['ok', '✔ Le réseau 10.0.13.0/24 n\'est sur aucun plan, et le préfixe de la MAC (00:51:86) ressemble à une signature : Hangar 51, 1986. C\'est le secteur 13.']) : draw(['faute', '✘ Une adresse en 10.x.x.x est privée : elle ne vient pas d\'Internet. Et le réseau 10.0.13.0/24 n\'est rattaché à aucune zone connue.']));
        H.$$('[data-r4]', v).forEach(b => b.onclick = () => { const a = ACTIONS.find(x => x[0] === b.dataset.r4); if (!a[2]) return draw(['faute', '✘ ' + a[3]]); const s2 = fantome(); s2.fini = true; ecrire(KF, s2); K$.gagner('fantome', 15); earn('serveur-fantome'); log('Serveur fantôme isolé en quarantaine'); draw(['ok', '✔ ' + a[3]]); });
      };
      draw();
      const tik = setInterval(() => { if (!ok()) return clearInterval(tik); const l = H.$('#sf-l', v); if (!l) return; k++; l.insertAdjacentHTML('beforeend', ligne(5 + k)); if (l.children.length > 10) l.firstElementChild.remove(); }, 2500);
    },
  });

  /* ======================= 45. LE VISITEUR ZÉRO ======================= */
  const INDICES = [['badge', '🪪', 'Son badge porte le numéro 000.'], ['cafe', '☕', 'Il ou elle commande un café sans sucre, toujours vers minuit.'], ['parapluie', '🌂', 'Un parapluie rouge à la main, même par grand soleil.'], ['code', '🔢', 'A ouvert le sas du secteur 13 sans hésiter.'], ['signature', '✍️', 'Signe le registre des visiteurs d\'un simple « A. ».'], ['chat', '🐈‍⬛', 'Parle au chat noir du hangar comme à un vieil ami.']];
  const SUSPECTS = [['margot', 'Margot Aubert, l\'archiviste', 'Non : Margot signe « M. A. » et met deux sucres dans son café.'], ['agnes', 'Agnès Leroy, la directrice', 'Non : Agnès a un badge à son nom, n° 001 de la nouvelle direction, et elle part à 19 h.'], ['atlas0', 'Atlas-0, en hologramme', 'Non : un hologramme ne tient pas de parapluie, et ne boit pas de café.'], ['tom', 'Tom Rivière, le stagiaire', 'Non : Tom est arrivé cette année, il ne connaît pas un code de 1986.'], ['aurele', 'Aurèle, la fondatrice du hangar', '']];
  const ombre = () => `<svg viewBox="0 0 60 110" aria-hidden="true"><ellipse cx="30" cy="106" rx="16" ry="3" fill="rgba(0,0,0,.25)"/><path d="M18 34c0-8 5-13 12-13s12 5 12 13l4 34-6 2-2 34h-6l-2-30-2 30h-6l-2-34-6-2z" fill="#151820"/><circle cx="30" cy="14" r="8" fill="#151820"/><path d="M19 10h22l-3-4H22z" fill="#151820"/><path d="M48 44v52" stroke="#151820" stroke-width="2"/><path d="M36 46a12 9 0 0 1 24 0z" fill="#d22"/></svg>`;
  function apparaitre(force) {
    const id = location.hash.slice(1), view = document.getElementById('view'); if (!view || !id || id === 'hall' || id === 'visiteur-zero' || !H.views[id]) return;
    const s = visiteur(); if (s.resolu || view.querySelector('.vz-passage')) return;
    const recent = Date.now() - (s.vus[s.vus.length - 1]?.[0] || 0) < 90e3;
    if (!force && !s.guetter && (recent || Math.random() > .22)) return;
    if (s.guetter) { s.guetter = false; ecrire(KV, s); }
    const reste = INDICES.filter(x => !s.vus.some(y => y[2] === x[0]));
    const d = document.createElement('div'); d.className = 'vz-passage';
    d.innerHTML = `<button class="vz-ombre" type="button" aria-label="Une silhouette traverse la salle">${ombre()}</button><span class="vz-txt">Une silhouette au parapluie rouge traverse la salle… <b>La suivre</b></span>`;
    const tete2 = view.querySelector('.room-head'); tete2 ? tete2.after(d) : view.prepend(d);
    const fin = setTimeout(() => d.classList.add('parti'), 16000);
    d.onclick = () => {
      clearTimeout(fin); const s2 = visiteur(), ind = reste[0];
      const lieu = H.views[id]?.title || id; s2.vus.push([Date.now(), lieu, ind ? ind[0] : null]); ecrire(KV, s2);
      d.classList.add('vu'); d.innerHTML = `<span class="vz-ic">${ind ? ind[1] : '🌂'}</span><div><b>Le visiteur zéro</b><small>${ind ? ind[2] : 'Il ou elle te sourit, puis disparaît au coin du couloir.'}</small><a href="#visiteur-zero">Ouvrir sa fiche →</a></div>`;
      log(`Visiteur zéro aperçu (${lieu})${ind ? ' : ' + ind[2] : ''}`); if (s2.vus.length === 1) earn('premiere-rencontre'); K$.gagner('vu-' + s2.vus.length, 2);
    };
  }
  const planifier = () => setTimeout(() => apparaitre(false), 1600);
  addEventListener('hashchange', planifier);
  H.visiteurZero = { apparaitre: () => apparaitre(true), etat: visiteur };
  H.view('visiteur-zero', {
    title: 'Le visiteur zéro', icon: 'visiteur-zero', sub: 'Personne ne connaît son identité', zone: 'Secret',
    render(v) {
      const draw = msg => {
        const s = visiteur(), ids = new Set(s.vus.map(x => x[2]).filter(Boolean)), n = ids.size;
        v.innerHTML = tete('visiteur-zero', '🌂 Le visiteur zéro', 'Le registre du poste visiteurs est formel : quelqu\'un entre dans le hangar sans jamais présenter de pièce d\'identité, et les caméras ne le filment que de dos. Il ou elle apparaît au hasard dans les salles, puis s\'efface. Croise-le, note chaque détail, et découvre qui c\'est.') + bulle(msg) +
          `<div class="grid2"><div class="card vz-fiche"><small>FICHE DE SIGNALEMENT · VISITEUR N° 0</small><div class="vz-portrait ${ids.has('parapluie') ? 'para' : ''} ${ids.has('badge') ? 'badge' : ''} ${ids.has('cafe') ? 'cafe' : ''}">${ombre()}${ids.has('badge') ? '<span class="vz-b">000</span>' : ''}${ids.has('cafe') ? '<span class="vz-c">☕</span>' : ''}</div>
              <ul class="vz-ind">${INDICES.map(([k, ic, t]) => `<li class="${ids.has(k) ? 'ok' : ''}">${ids.has(k) ? `${ic} ${t}` : '❔ Détail inconnu'}</li>`).join('')}</ul><p class="hint">${n} / ${INDICES.length} indices · ${s.vus.length} rencontre(s)</p></div>
            <div class="card"><h3>👁️ Comment le croiser ?</h3><p>Il ou elle passe au hasard dans les salles du hangar. Quand une silhouette au parapluie rouge traverse une page, clique dessus pour la suivre et noter un détail.</p>${s.resolu ? '' : `<button class="btn primary" id="vz-g" ${s.guetter ? 'disabled' : ''}>${s.guetter ? '👀 Tu fais le guet : il passera dans la prochaine salle ouverte' : '👀 Faire le guet'}</button>`}
              <h3 style="margin-top:14px">📋 Les rencontres</h3>${s.vus.length ? `<ul class="cm-fil">${s.vus.slice().reverse().map(([t, l, k2]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(l)}${k2 ? ' · ' + INDICES.find(x => x[0] === k2)[1] : ''}</li>`).join('')}</ul>` : '<p class="hint">Aucune rencontre pour l\'instant.</p>'}</div></div>
          <div class="card vz-ded"><h3>🧠 Qui est le visiteur zéro ?</h3>${s.resolu ? `<div class="vz-rev"><span>🌂</span><div><b>Aurèle, la fondatrice du hangar.</b><p>Elle avait écrit qu'elle reviendrait en visiteuse, sans dire son nom. Le badge 000, le café sans sucre de minuit, le parapluie rouge offert par Paco, le code du sas qu'elle avait elle-même posé, la signature « A. », et Octet, le chat. Tout concordait.</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-go="journal-fondateur">📔 Lire la dernière page du journal</button><button class="btn" data-go="installation-0">⬜ Installation numéro 0</button></div></div></div>`
              : n < 4 ? `<p class="hint">Il te faut au moins 4 indices pour accuser quelqu'un. Le <a href="#journal-fondateur">journal du fondateur</a> peut aider à recouper.</p>`
              : `<p>Recoupe tes indices avec ce que tu sais des habitants du hangar (et avec le journal du fondateur).</p><div class="vz-sus">${SUSPECTS.map(([id, t]) => `<button class="btn ${s.essais.includes(id) ? 'barre' : ''}" data-s="${id}" ${s.essais.includes(id) ? 'disabled' : ''}>${t}</button>`).join('')}</div>`}</div>`;
        go(v);
        const g = H.$('#vz-g', v); if (g) g.onclick = () => { const s2 = visiteur(); s2.guetter = true; ecrire(KV, s2); draw(['ok', 'Tu te postes dans un coin. La prochaine salle que tu ouvriras, il ou elle y passera.']); };
        H.$$('[data-s]', v).forEach(b => b.onclick = () => { const x = SUSPECTS.find(y => y[0] === b.dataset.s), s2 = visiteur(); if (x[0] !== 'aurele') { s2.essais.push(x[0]); ecrire(KV, s2); return draw(['faute', '✘ ' + x[2]]); } s2.resolu = true; ecrire(KV, s2); K$.gagner('visiteur', 20); earn('visiteur-zero'); log('Visiteur zéro démasqué : Aurèle, la fondatrice'); draw(['ok', '✔ La silhouette s\'arrête, se retourne, et retire son chapeau. « Bien joué. »']); });
      };
      draw();
    },
  });

  H.legende = { gains: K$.total, pages: pagesOuvertes };
})();
