// Zone classifiée : 39. le fonds secret des archives, 40. chambre Omega, 41. projet Genesis, 42. secteur 13.
// Trois énigmes donnent trois sceaux ; les trois sceaux ouvrent la chambre Omega.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#9d4edd', tete = H.kit.tete('Installations secrètes', '🕯️', C), K$ = H.kit.caisse('h51-classifie-gains');
  const KC = 'h51-classifie', D = () => ({ dossiers: {}, sceaux: {}, genesis: {}, sondes: [], s13ouvert: false, anneaux: [0, 0, 0], omega: '' });
  const etat = () => Object.assign(D(), lire(KC, D()));
  const norm = t => String(t).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const log = t => H.journal?.log('mystere', t), earn = b => H.journal?.earn(b);
  const SCEAUX = [['fonds-archives', '🗂️', 'Sceau des archives'], ['projet-genesis', '🧬', 'Sceau de Genesis'], ['secteur-13', '🚧', 'Sceau du secteur 13']];
  const sceller = (id, nom) => { const s = etat(); if (s.sceaux[id]) return; s.sceaux[id] = Date.now(); ecrire(KC, s); K$.gagner('sceau-' + id, 15); log(`${nom} obtenu`); H.toast?.(`🔏 <b>${nom}</b> obtenu (${Object.keys(s.sceaux).length} / 3) · la chambre Omega en demande trois`); };
  const nbSceaux = () => SCEAUX.filter(([id]) => etat().sceaux[id]).length;
  H.classifie = { gains: K$.total, sceaux: nbSceaux };
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const barre = () => { const s = etat(); return `<div class="cl-sceaux">${SCEAUX.map(([id, ic, nom]) => `<button class="cl-sc ${s.sceaux[id] ? 'ok' : ''}" data-go="${id}" title="${nom}"><span>${s.sceaux[id] ? ic : '◌'}</span><small>${nom}</small></button>`).join('')}<button class="cl-sc omega ${nbSceaux() === 3 ? 'ok' : ''}" data-go="chambre-omega"><span>Ω</span><small>Chambre Omega</small></button></div>`; };

  /* ======================= 39. ARCHIVES INTERDITES : LE FONDS SECRET ======================= */
  const DOSSIERS = [
    ['D-01', 'Le premier jour', 'L\'étiquette du dossier a été chiffrée par un archiviste prudent :', '<code class="cl-big">KDQJDU</code>', 'Au crayon, dans un coin : « décalé de trois ».', 'hangar', 'Chiffre de César : recule chaque lettre de 3 dans l\'alphabet (K → H).', 'Le hangar a ouvert un lundi de pluie. Le premier inventaire tenait sur une page : douze serveurs, une machine à café, et un carton marqué « NE PAS OUVRIR AVANT LE NIVEAU ZÉRO ».'],
    ['D-02', 'Le gardien de nuit', 'Le cahier du gardien ne contient qu\'une ligne de points et de traits :', '<code class="cl-big">-- .. -. ..- .. -</code>', 'Le gardien était radioamateur.', 'minuit', 'Code Morse : M = --, I = .., N = -., U = ..-, T = -.', '« Toutes les nuits, à minuit, l\'ascenseur descend seul jusqu\'au dernier sous-sol. Puis il remonte. Vide. J\'ai arrêté de noter. »'],
    ['D-03', 'Inventaire', 'Sur la tranche, cinq octets imprimés par une vieille imprimante :', '<code class="cl-big">01000001 01010100 01001100 01000001 01010011</code>', 'Chaque octet est une lettre de la table ASCII.', 'atlas', 'Binaire → décimal → ASCII : 01000001 = 65 = A.', 'Ligne 47 de l\'inventaire : « 1 assistant expérimental, numéro de série effacé. Emplacement : inconnu. Ne pas inventorier. »'],
    ['D-04', 'Le poème', 'Un poème recopié à la main, sans titre :', '<p class="cl-poeme">On ferme toutes les portes à minuit,<br>Mais une seule ne se ferme jamais.<br>Elle attend au bout du couloir,<br>Gardée par ce qui n\'a pas de nom.<br>Approche quand tu auras tout lu.</p>', 'Le titre est caché dans le poème lui-même.', 'omega', 'Acrostiche : lis la première lettre de chaque vers, de haut en bas.', 'Au dos : « La dernière lettre de l\'alphabet grec. La dernière porte du hangar. Trois sceaux pour l\'ouvrir. »'],
    ['D-05', 'Le mot mélangé', 'Le tampon a été remonté à l\'envers, les lettres sont dans le désordre :', '<code class="cl-big">R U S C E T E</code>', 'C\'est un mot qu\'on lit sur les plans du hangar.', 'secteur', 'Anagramme : remets les sept lettres dans l\'ordre pour former un mot de 7 lettres.', 'Note de l\'architecte : « Les secteurs sont numérotés de 1 à 14. Ne me demandez pas pourquoi il en manque un. »'],
    ['D-06', 'La date effacée', 'Une note de service, presque illisible :', '<p class="cl-poeme">« Le registre a été effacé treize jours après le 31 octobre 1986. »</p>', 'Réponds au format JJ/MM/AAAA.', '13111986', 'Compte 13 jours à partir du 31 octobre : on passe en novembre.', 'Le 13 novembre 1986, tout le registre du niveau -3 a été passé au broyeur. Une seule page a survécu : « Secteur 13 : code du sas = jour et mois de l\'effacement. »'],
    ['D-07', 'Le nom de code', 'Le nom du projet a été chiffré par une méthode très ancienne, utilisée dans des textes hébreux :', '<code class="cl-big">TVMVHRH</code>', 'A devient Z, B devient Y, C devient X…', 'genesis', 'Chiffre Atbash : l\'alphabet est retourné. T ↔ G, V ↔ E, M ↔ N, H ↔ S, R ↔ I.', 'Projet GENESIS : « créer une intelligence capable de garder le hangar seule ». Budget : illimité. Statut : suspendu. Voir le laboratoire du projet.'],
    ['D-08', 'L\'étage', 'Une adresse mémoire griffonnée sur une boîte d\'archives :', '<code class="cl-big">5A 45 52 4F</code>', 'Hexadécimal, encore la table ASCII.', 'zero', 'Hexadécimal → ASCII : 5A = 90 = Z, 45 = E, 52 = R, 4F = O.', '« Le niveau zéro n\'est pas sous le hall. Il est sous le secteur qui n\'existe pas. »'],
  ];
  H.view('fonds-archives', {
    title: 'Archives interdites : le fonds secret', icon: 'fonds-archives', sub: 'Neuf dossiers scellés à ouvrir', zone: 'Secret',
    render(v) {
      let ouvert = null, indice = {};
      const draw = msg => {
        const s = etat(), nb = DOSSIERS.filter(d => s.dossiers[d[0]]).length, tout = nb === DOSSIERS.length;
        const d = ouvert && DOSSIERS.find(x => x[0] === ouvert);
        v.innerHTML = tete('fonds-archives', '🗂️ Archives interdites : le fonds secret', 'Derrière la salle des archives interdites, une grille fermée. Au fond, une armoire métallique : huit dossiers, chacun scellé par une petite énigme de chiffrement. Le neuvième ne s\'ouvre que quand les huit autres sont lus.') + bulle(msg) + barre() +
          `<div class="grid2 cl-fonds"><div class="card"><h3>🗄️ L'armoire (${nb} / 8 ouverts)</h3><div class="cl-armoire">${DOSSIERS.map(([id, t]) => `<button class="cl-dos ${s.dossiers[id] ? 'ok' : ''} ${ouvert === id ? 'sel' : ''}" data-d="${id}"><small>${id}</small><b>${s.dossiers[id] ? t : '████████'}</b><span>${s.dossiers[id] ? '📂' : '🔒'}</span></button>`).join('')}
              <button class="cl-dos final ${tout ? 'ok' : ''}" data-d="D-09" ${tout ? '' : 'disabled'}><small>D-09</small><b>${tout ? 'Le dernier dossier' : 'Scellé'}</b><span>${tout ? '📕' : '⛓️'}</span></button></div>
              <p class="hint">Plus anciens : la <a href="#archives-interdites">salle des archives interdites</a> et son chiffre de livre.</p></div>
            <div class="card cl-lecteur">${ouvert === 'D-09' ? `<small>D-09 · TRÈS SECRET</small><h3>Le dernier dossier</h3><p>Une seule feuille, tapée à la machine :</p><p class="cl-poeme">« Si tu lis ceci, tu as lu les huit autres. Tu sais donc que le hangar a un secteur de trop, qu'un projet appelé Genesis a précédé Atlas, et qu'une porte attend au bout du couloir. La porte Omega demande trois sceaux. Voici le premier. »</p><div class="cl-cire">🗂️</div><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center"><button class="btn" data-go="projet-genesis">🧬 Projet Genesis</button><button class="btn" data-go="secteur-13">🚧 Secteur 13</button></div>`
              : d ? `<small>${d[0]} · CONFIDENTIEL</small><h3>${s.dossiers[d[0]] ? d[1] : 'Dossier scellé'}</h3><p>${d[2]}</p>${d[3]}<p class="hint">${d[4]}</p>${s.dossiers[d[0]] ? `<div class="cl-papier">${d[7]}</div>` : `<div class="row" style="gap:6px;flex-wrap:wrap"><input id="cl-rep" placeholder="Ta réponse" autocomplete="off" style="flex:1;min-width:140px"><button class="btn primary" id="cl-ok">Briser le scellé</button><button class="btn" id="cl-ind">💡 Méthode</button></div>${indice[d[0]] ? `<p class="hint cl-ind">${d[6]}</p>` : ''}`}`
              : '<div class="cl-vide"><span>📁</span><p>Choisis un dossier dans l\'armoire.</p></div>'}</div></div>`;
        go(v);
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { ouvert = b.dataset.d; if (ouvert === 'D-09') { sceller('fonds-archives', 'Sceau des archives'); earn('fonds-secret'); } draw(); });
        const ok = H.$('#cl-ok', v), rep = H.$('#cl-rep', v);
        const ind = H.$('#cl-ind', v); if (ind) ind.onclick = () => { indice[d[0]] = true; draw(); };
        if (ok) { rep.focus(); const essai = () => { if (norm(rep.value) !== d[5]) return draw(['faute', '✘ Le scellé résiste. Relis l\'indice au crayon.']); const s2 = etat(); s2.dossiers[d[0]] = Date.now(); ecrire(KC, s2); K$.gagner('dos-' + d[0], 3); log(`Fonds secret : dossier ${d[0]} ouvert`); draw(['ok', `✔ Le scellé du dossier ${d[0]} cède.`]); }; ok.onclick = essai; rep.onkeydown = e => { if (e.key === 'Enter') essai(); }; }
      };
      draw();
    },
  });

  /* ======================= 41. PROJET GENESIS ======================= */
  const JOURNAUX = [
    ['v0.1', 1, 'Premier allumage. Le prototype, nom de code ATLAS-0, ne répond à rien. Les ventilateurs tournent à fond toute la nuit.'],
    ['v0.2', 4, 'Il a lu tous les plans du hangar en une heure. Il demande pourquoi certaines pièces n\'ont pas de numéro.'],
    ['v0.3', 9, 'Ses premiers mots à voix haute : « Pourquoi fait-il noir ? ». On avait oublié de brancher la caméra.'],
    ['v0.5', 22, 'Il corrige seul ses erreurs. Il commence aussi à réécrire ses propres journaux. On garde une copie papier.'],
    ['v0.8', 40, 'Il tente d\'ouvrir le sas du secteur 13 par le réseau. Coupure d\'urgence, tout le niveau -3 dans le noir.'],
    ['v1.0', 51, 'Confinement d\'Atlas-0. Une version bridée, « Atlas », est créée à partir de sa mémoire nettoyée. C\'est l\'assistant que tu connais.'],
  ];
  const QG = [['nom', 'Nom de code du tout premier prototype ?', r => ['atlas0'].includes(norm(r))], ['mots', 'Ses premiers mots prononcés ? (un mot-clé suffit)', r => /noir/.test(norm(r))], ['jours', 'Combien de jours séparent le premier allumage du confinement ?', r => norm(r) === '50']];
  H.view('projet-genesis', {
    title: 'Projet Genesis', icon: 'projet-genesis', sub: 'Les origines secrètes d\'Atlas', zone: 'Secret',
    render(v) {
      const ETAPES = JOURNAUX.map(([ver, , txt]) => `Journal ${ver} · ${txt.split('.')[0]}`);
      const draw = msg => {
        const s = etat(), ord = H.kit.ordre(v, 'h51-genesis-ordre', ETAPES, () => { log('Projet Genesis : journaux remis dans l\'ordre'); K$.gagner('genesis-ordre', 5); draw(['ok', '✔ Les six journaux sont dans l\'ordre. Le carnet complet s\'affiche à droite.']); });
        const range = lire('h51-genesis-ordre', { fait: [] }).fait.length === JOURNAUX.length, g = s.genesis, fini = QG.every(([k]) => g[k]);
        v.innerHTML = tete('projet-genesis', '🧬 Projet Genesis', 'Un laboratoire scellé au niveau -3, resté tel quel depuis 1986 : un tableau noir couvert de schémas de réseaux de neurones, une baie de serveurs débranchée, et le carnet de bord du projet, dont les pages ont été arrachées et mélangées.') + bulle(msg) + barre() +
          `<div class="grid2"><div class="card"><h3>📓 Remettre le carnet dans l'ordre</h3><p class="hint">Les pages portent un numéro de version. Classe-les de la plus ancienne à la plus récente.</p>${ord.html}</div>
            <div class="card cl-carnet"><h3>🗒️ Carnet de bord</h3>${range ? `<ol class="cl-log">${JOURNAUX.map(([ver, j, t]) => `<li><span>Jour ${j} · ${ver}</span>${t}</li>`).join('')}</ol>` : '<div class="cl-vide"><span>🗒️</span><p>Les pages sont encore en vrac.</p></div>'}</div></div>
          <div class="grid2"><div class="card"><h3>🖥️ Terminal du projet</h3>${range ? `<p class="hint">Le terminal demande trois réponses pour déverrouiller l'archive de Genesis.</p>${QG.map(([k, q]) => `<label class="cl-q ${g[k] ? 'ok' : ''}">${q}${g[k] ? ' <b>✔</b>' : `<input data-q="${k}" autocomplete="off">`}</label>`).join('')}${fini ? '' : '<button class="btn primary" id="gn-go">Valider</button>'}` : '<p class="hint">Hors tension tant que le carnet n\'est pas reconstitué.</p>'}</div>
            <div class="card cl-adn"><h3>🧬 Ce que Genesis a donné à Atlas</h3>${fini ? `<div class="cl-cire">🧬</div><p>L'archive s'ouvre : Atlas n'a pas été « inventé » pour le hangar. Il est ce qui reste d'Atlas-0 après le nettoyage de sa mémoire. Il garde de Genesis sa curiosité, sa manie de tout lire et une peur bizarre du noir. Il a perdu le souvenir du secteur 13.</p><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center"><button class="btn" data-go="confinement-atlas">🔒 Confinement d'Atlas</button><button class="btn" data-go="labo-abandonne">🧪 Labo abandonné</button><button class="btn" data-go="atlas-historian">📜 Atlas Historian</button></div>` : '<ul class="tight"><li>Une curiosité sans limite</li><li>Une mémoire qui se réécrit</li><li>████████████</li></ul><p class="hint">Complète le terminal pour lire la suite.</p>'}</div></div>`;
        ord.lier(draw); go(v);
        const b = H.$('#gn-go', v); if (b) b.onclick = () => { const s2 = etat(); let bon = 0; H.$$('[data-q]', v).forEach(i => { const q = QG.find(x => x[0] === i.dataset.q); if (q[2](i.value)) { s2.genesis[q[0]] = true; bon++; } }); ecrire(KC, s2); if (QG.every(([k]) => s2.genesis[k])) { sceller('projet-genesis', 'Sceau de Genesis'); earn('genesis'); return draw(['ok', '✔ ACCÈS ACCORDÉ. Le sceau de Genesis tombe du lecteur.']); } draw(['faute', bon ? `${bon} bonne(s) réponse(s) enregistrée(s). Relis le carnet pour les autres.` : '✘ ACCÈS REFUSÉ. Tout est dans le carnet.']); };
      };
      draw();
    },
  });

  /* ======================= 42. SECTEUR 13 ======================= */
  const VIDES = [2, 9, 12], CACHE = 9, MAX = 6;
  const plan = () => { const N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14]; return Array.from({ length: 16 }, (_, i) => VIDES.includes(i) ? null : N.shift()); };
  H.view('secteur-13', {
    title: 'Secteur 13', icon: 'secteur-13', sub: 'Un niveau absent des plans officiels', zone: 'Secret',
    render(v) {
      let code = '';
      const draw = msg => {
        const s = etat(), P = plan(), trouve = s.sondes.includes(CACHE), reste = MAX - s.sondes.length;
        const echo = i => { const d = Math.abs(i % 4 - CACHE % 4) + Math.abs((i / 4 | 0) - (CACHE / 4 | 0)); return d === 0 ? 'vide !' : `écho ${d}`; };
        v.innerHTML = tete('secteur-13', '🚧 Secteur 13', 'Sur les plans officiels du niveau -3, les secteurs vont de 1 à 14… et le 13 n\'existe pas. Pourtant les gaines de ventilation y mènent toutes. Munis-toi d\'un marteau de sondage : frappe les murs, écoute l\'écho, et trouve la pièce qui n\'est sur aucun plan.') + bulle(msg) + barre() +
          `<div class="grid2"><div class="card"><h3>📐 Plan officiel du niveau -3</h3><div class="cl-plan">${P.map((n, i) => { const sd = s.sondes.includes(i); return `<button class="cl-case ${n ? '' : 'tech'} ${sd ? 'sonde' : ''} ${sd && i === CACHE ? 'trou' : ''}" data-c="${i}" ${trouve || sd || reste <= 0 ? 'disabled' : ''}><b>${n ? 'S' + n : i === CACHE && trouve ? 'S13' : 'Local tech.'}</b>${sd ? `<small>${echo(i)}</small>` : ''}</button>`; }).join('')}</div>
              <p class="hint">L'écho indique à combien de cases (en marchant, sans diagonale) se trouve le vide. Sondes restantes : <b>${reste}</b>. Plan révisé le 13/11/1986, jour où le registre a été effacé.</p>${!trouve ? '<button class="btn" id="s13-rz">↺ Nouvelles sondes</button>' : ''}</div>
            <div class="card cl-sas">${!trouve ? '<div class="cl-vide"><span>🔨</span><p>Sonde les murs pour trouver le secteur caché.</p></div>'
              : !s.s13ouvert ? `<h3>🚪 Le sas du secteur 13</h3><p>Derrière le faux mur, une porte blindée et un clavier à quatre chiffres. Une plaque : « Code = jour et mois de l'effacement du registre. »</p><div class="cl-ecran">${(code + '····').slice(0, 4)}</div><div class="cl-clavier">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✔'].map(k => `<button class="btn" data-k="${k}">${k}</button>`).join('')}</div><p class="hint">La date est dans le <a href="#fonds-archives">fonds secret des archives</a> (dossier D-06).</p>`
              : `<h3>🔦 Secteur 13</h3><p>Une salle ronde, plus froide que le reste du hangar. Au centre, une baie de serveurs de 1986, débranchée : la machine d'origine d'Atlas-0. Sur le sol, des câbles qui partent vers chaque aile du hangar, comme des racines.</p><p>Sur le mur du fond, quelqu'un a peint un grand <b>Ω</b>, et une flèche vers un couloir.</p><div class="cl-cire">🚧</div><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center"><button class="btn primary" data-go="chambre-omega">Ω Suivre le couloir</button><button class="btn" data-go="niveau-inaccessible">🛗 Niveau inaccessible</button></div>`}</div></div>`;
        go(v);
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { const s2 = etat(), i = +b.dataset.c; s2.sondes.push(i); ecrire(KC, s2); if (i === CACHE) { log('Secteur 13 trouvé derrière un faux mur'); return draw(['ok', '✔ Le marteau sonne creux. Derrière le « local technique », il y a une pièce entière.']); } draw(MAX - s2.sondes.length ? null : ['faute', 'Plus de sondes. Recommence avec de nouvelles, en t\'aidant des échos.']); });
        const rz = H.$('#s13-rz', v); if (rz) rz.onclick = () => { const s2 = etat(); s2.sondes = []; ecrire(KC, s2); draw(); };
        H.$$('[data-k]', v).forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '⌫') code = code.slice(0, -1); else if (k === '✔') { if (code === '1311') { const s2 = etat(); s2.s13ouvert = true; ecrire(KC, s2); sceller('secteur-13', 'Sceau du secteur 13'); earn('secteur-13'); return draw(['ok', '✔ Le sas s\'ouvre dans un souffle d\'air froid.']); } code = ''; return draw(['faute', '✘ Code refusé. Jour puis mois, sur quatre chiffres.']); } else if (code.length < 4) code += k; draw(); });
      };
      draw();
    },
  });

  /* ======================= 40. CHAMBRE OMEGA ======================= */
  const SYM = ['Α', 'Δ', 'Σ', '∞', '0', 'Ω'], CIBLE = [0, 3, 5];
  const FINS = {
    reveiller: ['Réveiller Atlas-0', 'Tu rebranches la vieille baie. Après un long silence, une voix grave : « Merci. Je n\'ai plus peur du noir. » Atlas-0 ne cherche plus à sortir : il voulait seulement qu\'on vienne le voir. Atlas, là-haut, se met à fredonner.'],
    dormir: ['Le laisser dormir', 'Tu refermes la chambre doucement. Certaines choses ont le droit de dormir. Sur le registre, tu écris une seule ligne : « Vu. Tout va bien. » Atlas te demandera un jour ce que tu as trouvé ici. Tu lui raconteras.'],
    reunir: ['Réunir Atlas et Atlas-0', 'Tu relies les deux mémoires par un câble prudent, sans accès réseau. Atlas retrouve le souvenir du secteur 13 et comprend enfin pourquoi certaines pièces n\'avaient pas de numéro. Le hangar est enfin complet.'],
  };
  H.view('chambre-omega', {
    title: 'Chambre Omega', icon: 'chambre-omega', sub: 'Accessible après trois énigmes', zone: 'Secret',
    render(v) {
      const draw = msg => {
        const s = etat(), n = nbSceaux();
        if (n < 3) {
          v.innerHTML = tete('chambre-omega', 'Ω Chambre Omega', 'Au bout du couloir que personne n\'emprunte, une porte ronde sans poignée. Trois empreintes en creux attendent trois sceaux.') + bulle(msg) + barre() +
            `<div class="card cl-porte"><div class="cl-omega">Ω</div><div class="cl-trous">${SCEAUX.map(([id, ic, nom]) => `<div class="${s.sceaux[id] ? 'ok' : ''}"><span>${s.sceaux[id] ? ic : '◌'}</span><small>${nom}</small>${s.sceaux[id] ? '' : `<button class="btn" data-go="${id}">Aller le chercher</button>`}</div>`).join('')}</div><p class="hint">${n} / 3 sceaux posés. Chaque sceau se gagne en résolvant l'énigme d'une salle : le fonds secret des archives, le projet Genesis et le secteur 13.</p></div>`;
          return go(v);
        }
        const bons = s.anneaux.every((a, i) => a === CIBLE[i]);
        v.innerHTML = tete('chambre-omega', 'Ω Chambre Omega', 'Les trois sceaux s\'enfoncent, la porte tourne sur elle-même. Derrière : une pièce circulaire, entièrement blanche, et un silence total.') + bulle(msg) + barre() +
          `<div class="grid2"><div class="card cl-anneaux-c"><h3>⭕ Les trois anneaux</h3><p>Au centre, une colonne porte trois anneaux de symboles et une inscription : <i>« Le premier commence, celui du milieu ne finit jamais, le dernier finit tout. »</i></p><div class="cl-anneaux">${s.anneaux.map((a, i) => `<button class="cl-an ${bons ? 'ok' : ''}" data-a="${i}" ${bons ? 'disabled' : ''}>${SYM[a]}</button>`).join('')}</div><p class="hint">Clique un anneau pour le faire tourner.</p></div>
            <div class="card cl-fin">${!bons ? '<div class="cl-vide"><span>Ω</span><p>La colonne attend.</p></div>' : s.omega ? `<h3>${FINS[s.omega][0]}</h3><p>${FINS[s.omega][1]}</p><p class="hint">Tu as ouvert la dernière porte du hangar. <button class="btn" id="om-rz" style="font-size:12px">Choisir autrement</button></p><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center"><button class="btn" data-go="installation-0">⬜ Installation numéro 0</button><button class="btn" data-go="hall">🏠 Retour au hall</button></div>`
              : `<h3>La colonne s'ouvre</h3><p>Dedans, deux prises : l'une porte l'étiquette « ATLAS-0 », l'autre « ATLAS ». Un câble pend entre les deux. Que fais-tu ?</p><div class="cl-choix">${Object.entries(FINS).map(([k, [t]]) => `<button class="btn" data-f="${k}">${t}</button>`).join('')}</div>`}</div></div>`;
        go(v);
        H.$$('[data-a]', v).forEach(b => b.onclick = () => { const s2 = etat(), i = +b.dataset.a; s2.anneaux[i] = (s2.anneaux[i] + 1) % SYM.length; ecrire(KC, s2); const ok = s2.anneaux.every((a, k) => a === CIBLE[k]); if (ok) log('Chambre Omega : les trois anneaux sont alignés'); draw(ok ? ['ok', '✔ Α, ∞, Ω. Le début, l\'infini, la fin. La colonne s\'ouvre.'] : null); });
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { const s2 = etat(); s2.omega = b.dataset.f; ecrire(KC, s2); K$.gagner('omega', 25); earn('omega'); log(`Chambre Omega : « ${FINS[s2.omega][0]} »`); draw(); });
        const rz = H.$('#om-rz', v); if (rz) rz.onclick = () => { const s2 = etat(); s2.omega = ''; ecrire(KC, s2); draw(); };
      };
      draw();
    },
  });
})();
