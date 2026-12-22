// Événements spéciaux (suite) : 45. Project Eclipse, 46. Lost Personnel, 47. Sector Lockdown,
// 48. First Contact, 49. Time Anomaly, 50. The Final Protocol.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#ef4444', tete = H.kit.tete('Événements spéciaux', '🚨', C), K$ = H.kit.caisse('h51-evenements2-gains');
  const log = t => H.journal?.log('incident', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = L => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${L.filter(([id]) => H.views[id]).map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const etapes = (L, e, fini) => `<div class="sf-etapes">${L.map((x, i) => `<span class="${i < e || fini ? 'ok' : i === e ? 'on' : ''}">${i < e || fini ? '✔' : i + 1}. ${x}</span>`).join('')}</div>`;
  const choixHTML = (L, attr) => L.map(([id, t]) => `<button class="btn sf-ch" data-${attr}="${id}">${t}</button>`).join('');
  const resolus = () => lire('h51-evts2', {});
  // rejouer : l'événement redevient jouable, sans effacer le fait qu'il a déjà été maîtrisé une fois
  const rejeu = () => lire('h51-evts-rejeu', {});
  const estFini = id => !!resolus()[id] && !rejeu()[id];
  const resoudre = (id, nom, gain = 15) => { const r = rejeu(); if (r[id]) { delete r[id]; ecrire('h51-evts-rejeu', r); const h = lire('h51-evts-histo', {}); h[id] = (h[id] || 1) + 1; ecrire('h51-evts-histo', h); log(`${nom} : à nouveau maîtrisé`); return; } const s = resolus(); if (s[id]) return; s[id] = Date.now(); ecrire('h51-evts2', s); K$.gagner(id, gain); earn(id); log(`${nom} : événement résolu`); };

  /* ======================= 45. PROJECT ECLIPSE ======================= */
  const FICHIERS = [['00_LISEZMOI.txt', 'j.morel', 'C1 · Interne', false, 'Dossier de travail du projet Eclipse. Accès réservé à l\'équipe projet (5 personnes).'], ['budget-eclipse.xlsx', 'a.leroy', 'C3 · Secret', true], ['plans-aile-E.pdf', 'j.morel', 'C3 · Secret', true], ['contrats-fournisseurs.docx', 'a.leroy', 'C2 · Confidentiel', true], ['planning.png', 'j.morel', 'C2 · Confidentiel', true]];
  const PARTAGES = [['01/12 09:12', 'a.leroy', 'Création du dossier « ECLIPSE »', 'Équipe Eclipse (5)'], ['12/12 18:04', 'j.morel', 'Modification du partage', '<b>Tout le monde (312)</b>'], ['12/12 18:05', 'j.morel', 'Ajout de planning.png', '—']];
  const ACCES = [['13/12 08:47', 'c.dumas', 'budget-eclipse.xlsx', true], ['13/12 09:15', 't.riviere', 'plans-aile-E.pdf', true], ['13/12 09:16', 'a.leroy', 'budget-eclipse.xlsx', false], ['14/12 11:02', 'p.garnier', 'contrats-fournisseurs.docx', true], ['15/12 16:30', 'j.morel', 'planning.png', false], ['16/12 10:20', 't.riviere', 'budget-eclipse.xlsx', true]];
  H.view('project-eclipse', {
    title: 'Project Eclipse', icon: 'project-eclipse', sub: 'Un projet confidentiel est découvert', zone: 'Événements',
    render(v) {
      let sel = null;
      const draw = msg => {
        const s = lire('h51-eclipse', { etape: 0, ouverts: [] }), fini = estFini('project-eclipse');
        const F = sel != null && FICHIERS[sel];
        let corps;
        if (fini) corps = `<div class="card ga-fin"><h3>🌘 Le projet Eclipse</h3><p>Une fois le partage corrigé, la directrice t'explique : Eclipse, c'est la future <b>aile E</b> du hangar, une extension enterrée et alimentée à l'énergie solaire, dont l'annonce était prévue en janvier. Rien de louche : juste un projet confidentiel qui a fuité à cause d'un mauvais clic.</p><p>Tu as fait exactement ce qu'il fallait : ne pas fouiller, mesurer l'exposition et alerter. ${s.ouverts.length ? `Petit bémol : tu as ouvert ${s.ouverts.length} fichier(s) classé(s) que tu n'avais pas à lire.` : 'Et tu n\'as ouvert aucun fichier classé.'}</p><p class="hint">Les leçons : étiqueter les données selon leur sensibilité, partager au plus juste, et vérifier régulièrement les partages « tout le monde ».</p></div>`;
        else if (s.etape === 0) corps = `<div class="grid2"><div class="card"><h3>📁 \\\\partage\\ECLIPSE</h3><table class="sc-tab pe-f">${FICHIERS.map(([n, o, cl], i) => `<tr class="${sel === i ? 'sel' : ''}" data-f="${i}"><td>📄 ${n}</td><td>${o}</td><td><span class="pe-cl c${cl[1]}">${cl}</span></td></tr>`).join('')}</table><p class="hint">Tu es tombé dessus en cherchant le planning de la cantine. Clique un fichier pour voir ses propriétés.</p></div>
            <div class="card">${F ? `<h3>📄 ${F[0]}</h3><ul class="tight"><li>Propriétaire : ${F[1]}</li><li>Classification : <b>${F[2]}</b></li><li>Partagé avec : <b>Tout le monde (312 personnes)</b></li></ul>${F[3] ? `<button class="btn" data-ouvrir="${sel}">Ouvrir quand même</button>` : `<p class="es-note">${F[4]}</p>`}` : '<div class="cl-vide"><span>🗂️</span><p>Un dossier « ECLIPSE », visible par tout le monde.</p></div>'}</div></div>
            <div class="card"><h3>🤔 Que fais-tu ?</h3>${choixHTML([['enquete', 'Ne pas fouiller davantage, et regarder comment ce dossier est devenu visible'], ['tout', 'Tout ouvrir pour comprendre de quoi il s\'agit'], ['copie', 'Copier le dossier sur une clé USB, au cas où'], ['foyer', 'En parler sur le mur du Foyer']], 'q0')}</div>`;
        else if (s.etape === 1) corps = `<div class="card"><h3>🔐 Journal des partages</h3><table class="sc-tab">${PARTAGES.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table><p>Qui a rendu le dossier visible à tout le monde ?</p>${choixHTML([['a.leroy', 'a.leroy (la directrice)'], ['j.morel', 'j.morel (chef de projet)'], ['inconnu', 'Un attaquant extérieur']], 'q1')}</div>`;
        else if (s.etape === 2) corps = `<div class="card"><h3>👁️ Journal d'accès aux fichiers</h3><p class="hint">Équipe Eclipse : a.leroy, j.morel, l.brun, s.roche, m.aubert.</p><table class="sc-tab">${ACCES.map(([d, u, f]) => `<tr><td>${d}</td><td>${u}</td><td>${f}</td></tr>`).join('')}</table><p>Combien de personnes <b>différentes</b>, hors équipe, ont ouvert un fichier ?</p><div class="row" style="gap:6px">${[2, 3, 4, 5].map(n => `<button class="btn" data-q2="${n}">${n}</button>`).join('')}</div></div>`;
        else corps = `<div class="card"><h3>📣 Dernière étape</h3><p>Tu sais comment c'est arrivé et qui a été exposé. Que fais-tu ?</p>${choixHTML([['rssi', 'Prévenir le responsable sécurité et le propriétaire, avec ce que tu as constaté, pour qu\'ils corrigent le partage et préviennent les personnes concernées'], ['moi', 'Corriger le partage toi-même avec tes droits'], ['rien', 'Ne rien dire : ce n\'est pas ton problème'], ['morel', 'Envoyer un message sec à j.morel en copie à tout le monde']], 'q3')}</div>`;
        v.innerHTML = tete('project-eclipse', '🌘 Project Eclipse', 'Un dossier nommé « ECLIPSE », rempli de fichiers classés secrets, est visible par tout le personnel du hangar. Personne n\'en avait jamais entendu parler. Ta mission n\'est pas de percer le secret : c\'est de comprendre la fuite et de la stopper correctement.') + bulle(msg) + etapes(['Découvrir', 'Remonter le partage', 'Mesurer l\'exposition', 'Alerter'], s.etape, fini) + corps;
        go(v);
        const av = (n, m) => { const s2 = lire('h51-eclipse', { ouverts: [] }); s2.etape = n; ecrire('h51-eclipse', s2); draw(m); };
        H.$$('[data-f]', v).forEach(t => t.onclick = () => { sel = +t.dataset.f; draw(); });
        H.$$('[data-ouvrir]', v).forEach(b => b.onclick = () => { const s2 = lire('h51-eclipse', { etape: 0, ouverts: [] }); if (!s2.ouverts.includes(sel)) s2.ouverts.push(sel); ecrire('h51-eclipse', s2); draw(['faute', `⚠️ Tu n'es pas habilité à lire un document « ${FICHIERS[sel][2]} ». Ton accès est enregistré dans le journal, comme celui des autres. Pouvoir ouvrir un fichier ne veut pas dire avoir le droit de le lire.`]); });
        H.$$('[data-q0]', v).forEach(b => b.onclick = () => b.dataset.q0 === 'enquete' ? av(1, ['ok', '✔ Bon réflexe : pas besoin de lire le contenu pour traiter une fuite. Il faut savoir comment elle s\'est produite.']) : draw(['faute', { tout: '✘ Lire des documents secrets auxquels tu n\'as pas droit, même par curiosité, c\'est un manquement, et ton accès est tracé.', copie: '✘ Copier des données classées hors du système, c\'est créer une deuxième fuite.', foyer: '✘ Tu exposes le projet à encore plus de monde.' }[b.dataset.q0]]));
        H.$$('[data-q1]', v).forEach(b => b.onclick = () => b.dataset.q1 === 'j.morel' ? av(2, ['ok', '✔ Le 12/12 à 18 h 04, j.morel a remplacé « Équipe Eclipse » par « Tout le monde ». Une minute plus tard, il ajoutait un fichier : il voulait sûrement partager le planning, et s\'est trompé de cible.']) : draw(['faute', '✘ Relis la colonne « auteur » du changement de partage.']));
        H.$$('[data-q2]', v).forEach(b => b.onclick = () => b.dataset.q2 === '3' ? av(3, ['ok', '✔ c.dumas, t.riviere (deux fois) et p.garnier : 3 personnes hors équipe. Ce sont elles qu\'il faudra prévenir.']) : draw(['faute', '✘ Compte les personnes différentes, pas les lignes, et retire celles de l\'équipe.']));
        H.$$('[data-q3]', v).forEach(b => { b.onclick = () => { if (b.dataset.q3 !== 'rssi') return draw(['faute', { moi: '✘ Même si tes droits le permettent, ce n\'est pas ton dossier : corriger sans prévenir efface la trace et personne ne mesure l\'impact.', rien: '✘ Le dossier resterait ouvert à 312 personnes.', morel: '✘ Humilier quelqu\'un pour une erreur, en mettant tout le monde en copie, ne corrige rien et rediffuse le problème.' }[b.dataset.q3]]); resoudre('project-eclipse', 'Project Eclipse'); draw(['ok', '✔ Le partage est corrigé en dix minutes, les trois personnes sont prévenues, et j.morel te remercie de ne pas l\'avoir accablé.']); }; });
      };
      draw();
    },
  });

  /* ======================= 46. LOST PERSONNEL ======================= */
  const PISTES = [['badges', '🪪', 'Journal des badges', '20/12 07:02 : entrée accueil. 07:40 : quai de chargement. 08:15 : couloir nord, niveau −1. <b>08:31 : sas du Bunker Alpha, entrée.</b> Aucune sortie enregistrée depuis.'], ['agenda', '📅', 'Agenda partagé', 'Du 20/12 au 23/12 : un créneau marqué « privé », sans titre visible. Rien d\'autre.'], ['quai', '📦', 'Bons de sortie du quai', '20/12 07:44 : Nora a retiré « 12 rations de survie, 1 trousse de secours, 1 lampe frontale ».'], ['message', '✉️', 'Dernier message', 'À l\'équipe, 19/12 à 18 h 30 : « Je serai injoignable quelques jours pour un test, ne vous inquiétez pas. » Il a atterri dans les courriers indésirables de tout le monde.'], ['tel', '📱', 'Téléphone', 'Éteint ou hors réseau depuis le 20/12 à 08:29.'], ['camera', '📹', 'Caméra du couloir nord', '20/12 08:16 : Nora passe avec un grand sac à dos et un badge orange « Test d\'autonomie ».']];
  H.view('lost-personnel', {
    title: 'Lost Personnel', icon: 'lost-personnel', sub: 'Un membre du personnel a disparu', zone: 'Événements',
    render(v) {
      let vus = new Set();
      const draw = msg => {
        const s = lire('h51-lost', { etape: 0 }), fini = estFini('lost-personnel');
        let corps;
        if (fini) corps = `<div class="card ga-fin"><h3>🙌 Nora est retrouvée</h3><p>Nora Kessler faisait un test d'autonomie de 72 heures au Bunker Alpha, dont le réseau est volontairement coupé du monde. Elle allait bien… mais personne ne le savait : son agenda était en « privé » et son message avait fini dans les indésirables.</p><p>La leçon, c'est la procédure de <b>travail isolé</b> : toujours un responsable prévenu, un horaire de contact régulier, et un moyen d'alerte qui fonctionne même hors réseau.</p>${liens([['bunker-alpha', '🛡️ Bunker Alpha'], ['vie-personnel', '👥 Employés autonomes']])}</div>`;
        else if (s.etape === 0) corps = `<div class="card lp-fiche"><div class="lp-photo">👩‍🔬</div><div><small>AVIS DE RECHERCHE INTERNE</small><h3>Nora Kessler</h3><p>Ingénieure énergie · 31 ans · arrivée en 2023<br>Absente depuis le <b>20 décembre</b>. Son équipe n'a aucune nouvelle et son téléphone ne répond pas.</p></div></div>
            <div class="dt-cartes lp-pistes">${PISTES.map(([k, e, t, d]) => `<button class="dt-carte ${vus.has(k) ? 'ouverte' : ''}" data-p="${k}" style="--r:0deg"><span>${e}</span><b>${t}</b>${vus.has(k) ? `<p>${d}</p>` : '<small>Consulter</small>'}</button>`).join('')}</div>
            <div class="card"><h3>🗺️ Où est-elle ?</h3>${vus.size >= 3 ? choixHTML([['maison', 'Chez elle, malade'], ['bunker', 'Au Bunker Alpha'], ['quai', 'Partie avec un camion du quai'], ['archives', 'Coincée aux archives']], 'ou') : '<p class="hint">Consulte au moins trois pistes avant de conclure.</p>'}</div>`;
        else corps = `<div class="card"><h3>📞 Comment la joindre ?</h3><p>Le Bunker Alpha a un réseau isolé : pas de Wi-Fi, pas d'Internet, pas de réseau mobile à l'intérieur.</p>${choixHTML([['mail', 'Lui envoyer un courriel urgent'], ['interphone', 'Utiliser l\'interphone filaire du sas, prévu pour ça'], ['forcer', 'Forcer le sas pour entrer'], ['attendre', 'Attendre qu\'elle ressorte']], 'contact')}</div>`;
        v.innerHTML = tete('lost-personnel', '🔎 Lost Personnel', 'Une membre du personnel n\'a pas donné signe de vie depuis deux jours. Avant de paniquer, remonte ses traces dans les systèmes du hangar : badges, agenda, bons de sortie, caméras. Puis trouve le bon moyen de la contacter.') + bulle(msg) + etapes(['Remonter les traces', 'La contacter'], s.etape, fini) + corps;
        go(v);
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { vus.add(b.dataset.p); draw(); });
        H.$$('[data-ou]', v).forEach(b => b.onclick = () => b.dataset.ou === 'bunker' ? (ecrire('h51-lost', { etape: 1 }), draw(['ok', '✔ Dernier badge : le sas du Bunker Alpha, sans sortie. Les rations, la lampe, le badge « Test d\'autonomie »… tout concorde.'])) : draw(['faute', '✘ Une des traces contredit cette hypothèse. Laquelle est la plus récente ?']));
        H.$$('[data-contact]', v).forEach(b => b.onclick = () => { if (b.dataset.contact !== 'interphone') return draw(['faute', { mail: '✘ Le bunker n\'a pas d\'Internet : le courriel n\'arrivera jamais.', forcer: '✘ Rien n\'indique un danger : forcer un sas de sécurité, c\'est créer un incident.', attendre: '✘ Personne ne sait combien de temps elle doit rester, ni si elle va bien.' }[b.dataset.contact]]); resoudre('lost-personnel', 'Lost Personnel'); draw(['ok', '✔ « Ici Nora ! Tout va bien, je termine mon test demain matin… Comment ça, personne n\'était au courant ? »']); });
      };
      draw();
    },
  });

  /* ======================= 47. SECTOR LOCKDOWN ======================= */
  const ZONE = ['malware-museum', 'forensics-room', 'soc-command', 'network-observatory', 'blockchain-lab', 'ai-security-lab', 'cloud-arena', 'identity-lab'];
  const lockdown = () => lire('h51-lockdown', { actif: false, etape: 0 });
  const verrou = () => { const id = H.current, l = lockdown(); if (!l.actif || !ZONE.includes(id)) return; const v = document.getElementById('view'); if (!v || v.querySelector('.ld-mur')) return;
    v.innerHTML = `<div class="ld-mur"><div class="ld-rayures"></div><span>🔒</span><h2>SECTEUR VERROUILLÉ</h2><p>L'aile des laboratoires cyber est en confinement. Accès impossible jusqu'à la levée du verrouillage.</p><a class="btn primary" href="#sector-lockdown">Rejoindre le poste de sécurité →</a></div>`; };
  addEventListener('hashchange', () => setTimeout(verrou, 60)); setTimeout(verrou, 900);
  const CAPTEURS = [['L3-02', 'Fumée', '0,4 %', 'normal', '0,3 0,4 0,4 0,3 0,4'], ['L3-05', 'Température', '21,5 °C', 'normal', '21,4 21,5 21,5 21,6 21,5'], ['L3-07', 'Fumée', '<b>99,9 %</b>', 'ALARME', '99,9 99,9 99,9 99,9 99,9'], ['L3-09', 'Fumée', '0,3 %', 'normal', '0,3 0,3 0,4 0,3 0,3'], ['L3-11', 'CO₂', '640 ppm', 'normal', '610 630 655 640 640']];
  H.view('sector-lockdown', {
    title: 'Sector Lockdown', icon: 'sector-lockdown', sub: 'Une zone devient inaccessible', zone: 'Événements',
    render(v) {
      const draw = msg => {
        const l = lockdown(), fini = estFini('sector-lockdown');
        let corps;
        if (!l.actif && !fini) corps = `<div class="card cr-accueil"><p>Toutes les ailes sont accessibles.</p><button class="btn primary" id="ld-go">🔒 Simuler le verrouillage de l'aile des labos</button><p class="hint">Pendant la simulation, les 8 laboratoires cyber deviennent vraiment inaccessibles.</p></div>`;
        else if (fini && !l.actif) corps = `<div class="card ga-fin"><h3>🔓 Secteur rouvert</h3><p>Le verrouillage avait été déclenché par un seul détecteur de fumée défectueux, bloqué à 99,9 %. Personne n'a rouvert à l'aveugle : un agent a vérifié sur place, en binôme, avant de lever le confinement, puis le capteur a été remplacé.</p><p class="hint">Une alarme se traite toujours comme vraie tant qu'on n'a pas prouvé le contraire, mais on vérifie avant d'agir, et on corrige la cause.</p><button class="btn" id="ld-go">↺ Relancer la simulation</button></div>`;
        else if (l.etape === 0) corps = `<div class="card"><h3>📟 Capteurs de l'aile des labos</h3><table class="sc-tab"><tr><th>Capteur</th><th>Type</th><th>Valeur</th><th>État</th><th>5 dernières mesures</th></tr>${CAPTEURS.map(([a, b, c, d, e]) => `<tr class="${d === 'ALARME' ? 'ano' : ''}"><td>${a}</td><td>${b}</td><td>${c}</td><td>${d}</td><td class="ld-h">${e}</td></tr>`).join('')}</table><p>Le confinement automatique a été déclenché par une alarme fumée. Qu'en penses-tu ?</p>${choixHTML([['panne', 'Un seul capteur, bloqué exactement à la même valeur, et ses voisins normaux : probablement un capteur défectueux. À vérifier.'], ['feu', 'Incendie confirmé dans tout le secteur'], ['pirate', 'Une cyberattaque, forcément']], 'diag')}</div>`;
        else if (l.etape === 1) corps = `<div class="card"><h3>🚪 Lever le confinement ?</h3>${choixHTML([['binome', 'Envoyer deux agents vérifier sur place, avec un extincteur, puis lever le confinement s\'il n\'y a rien'], ['direct', 'Lever le confinement à distance tout de suite : c\'est sûrement une fausse alarme'], ['couper', 'Désactiver le capteur L3-07 et oublier l\'histoire']], 'lever')}</div>`;
        else corps = `<div class="card"><h3>🔁 Rouvrir et corriger</h3><p>Les agents confirment : aucune fumée, aucune odeur. Dernière décision :</p>${choixHTML([['propre', 'Lever le confinement, remplacer le capteur L3-07 et tester l\'alarme'], ['laisser', 'Lever le confinement et laisser le capteur tel quel']], 'fin')}</div>`;
        v.innerHTML = tete('sector-lockdown', '🔒 Sector Lockdown', 'Le système de sécurité peut verrouiller une aile entière : portes bloquées, accès coupés. C\'est vital en cas d\'incendie ou d\'intrusion… et très gênant quand c\'est une erreur. Diagnostique et lève le verrouillage proprement.') + bulle(msg) + (l.actif ? `<div class="ld-etat">🔒 AILE DES LABORATOIRES VERROUILLÉE · ${ZONE.length} salles inaccessibles</div>` + etapes(['Diagnostiquer', 'Vérifier', 'Rouvrir'], l.etape, false) : '') + corps + liens([['malware-museum', '🦠 Tester : Malware Museum'], ['confinement', '🧪 Salle de confinement informatique'], ['securite-site', '🛡️ Sécurité du site']]);
        go(v);
        const set = (o, m) => { ecrire('h51-lockdown', { ...lockdown(), ...o }); draw(m); };
        const g = H.$('#ld-go', v); if (g) g.onclick = () => { set({ actif: true, etape: 0 }, ['faute', '🔒 ALARME FUMÉE · AILE DES LABORATOIRES. Confinement automatique : portes verrouillées.']); log('Sector Lockdown : aile des laboratoires verrouillée'); };
        H.$$('[data-diag]', v).forEach(b => b.onclick = () => b.dataset.diag === 'panne' ? set({ etape: 1 }, ['ok', '✔ Une vraie fumée ferait monter plusieurs capteurs, progressivement. Une valeur figée à 99,9 % sur un seul, c\'est le signe d\'un capteur en panne. Mais « probablement » ne suffit pas.']) : draw(['faute', '✘ Regarde les capteurs voisins et l\'historique des mesures.']));
        H.$$('[data-lever]', v).forEach(b => b.onclick = () => b.dataset.lever === 'binome' ? set({ etape: 2 }, ['ok', '✔ On ne rouvre pas une zone confinée sur une supposition : quelqu\'un vérifie physiquement, jamais seul.']) : draw(['faute', b.dataset.lever === 'direct' ? '✘ Et si c\'était un vrai départ de feu dans un coin sans autre capteur ?' : '✘ Tu laisses toute une zone sans détection d\'incendie.']));
        H.$$('[data-fin]', v).forEach(b => b.onclick = () => { if (b.dataset.fin !== 'propre') return draw(['faute', '✘ Le capteur va relancer le confinement à la prochaine occasion… ou ne plus détecter un vrai incendie.']); ecrire('h51-lockdown', { actif: false, etape: 0 }); resoudre('sector-lockdown', 'Sector Lockdown'); draw(['ok', '🔓 Confinement levé. Les laboratoires sont de nouveau accessibles.']); });
      };
      draw();
    },
  });

  /* ======================= 48. FIRST CONTACT ======================= */
  const pts = n => '•'.repeat(n);
  const LECONS = [
    [`${pts(1)}   ${pts(2)}   ${pts(3)}   ?`, 'ÉCHO compte. Que vient-il ensuite ?', 4, 'Il compte : 1, 2, 3… Tu as répondu avec quatre impulsions.'],
    [`${pts(1)} ⊕ ${pts(1)} ⊜ ${pts(2)}<br>${pts(2)} ⊕ ${pts(1)} ⊜ ${pts(3)}<br>${pts(2)} ⊕ ${pts(3)} ⊜ ?`, 'Il t\'apprend deux symboles. Complète.', 5, '⊕ veut dire « plus », ⊜ veut dire « égal ». Vous partagez maintenant une arithmétique.'],
    [`${pts(2)} ⊗ ${pts(2)} ⊜ ${pts(4)}<br>${pts(2)} ⊗ ${pts(3)} ⊜ ${pts(6)}<br>${pts(3)} ⊗ ${pts(3)} ⊜ ?`, 'Un nouveau symbole.', 9, '⊗ veut dire « fois ». Il construit le langage pierre par pierre.'],
    [`${pts(2)}   ${pts(3)}   ${pts(5)}   ${pts(7)}   ?`, 'Il ne compte plus de 1 en 1…', 11, 'Les nombres premiers : 2, 3, 5, 7, 11. Aucun phénomène naturel ne produit cette suite : c\'est la signature d\'une intelligence.'],
  ];
  H.view('first-contact', {
    title: 'First Contact', icon: 'first-contact', sub: 'Une intelligence inconnue communique', zone: 'Événements',
    render(v) {
      const draw = msg => {
        const s = lire('h51-contact', { lecon: 0, dialogue: 0 }), fini = estFini('first-contact'), L = LECONS[s.lecon];
        let corps;
        if (s.lecon < LECONS.length) corps = `<div class="card fc-ecran"><div class="fc-msg">${L[0]}</div><p>${L[1]}</p><div class="row" style="gap:6px;justify-content:center"><input id="fc-n" type="number" min="0" max="30" placeholder="nombre" style="width:110px"><button class="btn primary" id="fc-ok">Émettre</button></div><p class="fc-apercu" id="fc-a"></p></div>`;
        else if (!fini) { const D = [
          ['ÉCHO ⊜ ?', 'Il a l\'air de demander : « qui êtes-vous ? »', [['hangar', 'Répondre « HANGAR 51 », sous forme d\'image comme GENESIS-1', true, 'Il répond par la même image. Il connaissait déjà ce motif.'], ['tout', 'Lui envoyer les plans complets du hangar', false, 'Tu ne sais rien de lui : on ne donne pas d\'informations sensibles à un interlocuteur inconnu, même poli.']]],
          ['? 🔑 ? SAS-13', 'Il demande le code du sas du secteur 13.', [['non', 'Refuser poliment, et lui proposer d\'échanger autre chose', true, 'Il ne s\'en offusque pas : « ⊜ ». Un vrai partenaire accepte un refus. Une demande d\'accès, même sous une forme extraordinaire, reste une demande d\'accès.'], ['oui', 'Lui donner : c\'est un premier contact historique !', false, 'C\'est exactement la technique de l\'ingénierie sociale : une situation exceptionnelle pour faire oublier les règles. On ne donne pas un code d\'accès, à personne.']]],
          ['ÉCHO ⊕ HANGAR ⊜ ?', 'Il propose quelque chose.', [['ecoute', 'Continuer à échanger, en gardant chaque message journalisé et la liaison isolée du réseau du hangar', true, 'Prudence et curiosité à la fois : la liaison passe par une machine isolée, et tout est enregistré.'], ['reseau', 'Le brancher sur le réseau du hangar pour qu\'il apprenne plus vite', false, 'Tu ouvres ton réseau à une intelligence dont tu ne sais rien. Isoler d\'abord, toujours.']]]][s.dialogue];
          corps = D ? `<div class="card fc-ecran"><div class="fc-msg">${D[0]}</div><p>${D[1]}</p>${D[2].map(([k, t]) => `<button class="btn sf-ch" data-d="${k}">${t}</button>`).join('')}</div>` : ''; }
        else corps = `<div class="card ga-fin"><h3>🌌 Premier contact établi</h3><p>ÉCHO n'a jamais dit d'où il venait. Il a seulement envoyé, à la fin, une suite : <b>1, 9, 8, 6</b>, puis l'image de GENESIS-1. Il écoute le petit satellite depuis 1986 : c'est en suivant ses balises qu'il a trouvé le hangar.</p><p>Tu as établi un langage à partir de rien, et tu n'as rien cédé de ce qui protège le hangar.</p>${liens([['transmission', '📡 Unknown Transmission'], ['projet-genesis', '🧬 Projet Genesis'], ['planetarium', '🌠 Planétarium']])}</div>`;
        v.innerHTML = tete('first-contact', '🛸 First Contact', 'Le récepteur du toit capte une nouvelle série d\'impulsions, sur une fréquence jamais vue. Pas de mots, pas d\'image : des nombres. Quelqu\'un, ou quelque chose, essaie de construire un langage avec toi. Réponds en impulsions… et garde la tête froide.') + bulle(msg) + etapes(['Compter', 'Additionner', 'Multiplier', 'Nombres premiers', 'Dialoguer'], Math.min(4, s.lecon), fini) + corps;
        go(v);
        const n = H.$('#fc-n', v); if (n) { const ap = () => { H.$('#fc-a', v).textContent = n.value ? pts(Math.min(30, +n.value)) : ''; }; n.oninput = ap; n.focus(); const ok = () => { if (+n.value !== L[2]) return draw(['faute', `✘ ÉCHO répète son message, sans changement. Il attend autre chose.`]); ecrire('h51-contact', { ...s, lecon: s.lecon + 1 }); if (s.lecon === 0) log('First Contact : une intelligence inconnue répond'); draw(['ok', '✔ ' + L[3]]); }; H.$('#fc-ok', v).onclick = ok; n.onkeydown = e => { if (e.key === 'Enter') ok(); }; }
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { const D = [['hangar', 1], ['non', 1], ['ecoute', 1]], bon = D[s.dialogue][0] === b.dataset.d, txt = b.parentElement.querySelector(`[data-d="${b.dataset.d}"]`); const exp = { hangar: 'Il répond par la même image. Il connaissait déjà ce motif.', tout: 'Tu ne sais rien de lui : on ne donne pas d\'informations sensibles à un interlocuteur inconnu, même poli.', non: 'Il ne s\'en offusque pas : « ⊜ ». Un vrai partenaire accepte un refus. Une demande d\'accès, même sous une forme extraordinaire, reste une demande d\'accès.', oui: 'C\'est exactement la technique de l\'ingénierie sociale : une situation exceptionnelle pour faire oublier les règles. On ne donne pas un code d\'accès, à personne.', ecoute: 'Prudence et curiosité à la fois : la liaison passe par une machine isolée, et tout est enregistré.', reseau: 'Tu ouvres ton réseau à une intelligence dont tu ne sais rien. Isoler d\'abord, toujours.' }[b.dataset.d];
          if (!bon) return draw(['faute', '✘ ' + exp]); const nv = s.dialogue + 1; ecrire('h51-contact', { ...s, dialogue: nv }); if (nv >= 3) resoudre('first-contact', 'First Contact'); draw(['ok', '✔ ' + exp]); });
      };
      draw();
    },
  });

  /* ======================= 49. TIME ANOMALY ======================= */
  const BOUCLE = [[0, '17:00:00', 'Horloge du hangar', 'Synchronisation NTP : 17:00:00.000'], [6, '17:00:06', 'Porte quai', 'Ordre « ouvrir » reçu · jeton n° 7F3A-91C2'], [14, '17:00:14', 'Caméras', 'Rotation automatique des caméras du hall'], [22, '17:00:22', 'Porte quai', 'Ordre « ouvrir » reçu · jeton n° 7F3A-91C2'], [30, '17:00:30', 'Machine à café', 'Cycle de nettoyage lancé'], [38, '17:00:38', 'Badges', 'Badge n° 0217 accepté · horodatage 17:00:38'], [46, '17:00:46', 'Porte quai', 'Ordre « ouvrir » reçu · jeton n° 7F3A-91C2'], [55, '17:00:55', 'Horloge du hangar', 'Saut d\'horloge détecté : retour à 17:00:00']];
  const anomalie = () => lire('h51-anomalie', { actif: true, boucles: 0, vus: {} });
  setInterval(() => { const a = anomalie(), fini = estFini('time-anomaly'); let d = document.querySelector('.ta-badge'); if (fini || !lire('h51-anomalie', null)) { d?.remove(); return; } if (!d) { d = document.createElement('a'); d.className = 'ta-badge'; d.href = '#time-anomaly'; document.body.appendChild(d); } const t = Math.floor(Date.now() / 1000) % 60; d.textContent = `⟲ 17:00:${String(t).padStart(2, '0')}`; }, 1000);
  H.view('time-anomaly', {
    title: 'Time Anomaly', icon: 'time-anomaly', sub: 'Des événements semblent se répéter', zone: 'Événements',
    render(v) {
      const ok = garde(v, 'time-anomaly'); if (!lire('h51-anomalie', null)) { ecrire('h51-anomalie', anomalie()); log('Time Anomaly : le hangar semble rejouer la même minute'); }
      const draw = msg => {
        const a = anomalie(), fini = estFini('time-anomaly'), e = a.etape || 0;
        let corps;
        if (fini) corps = `<div class="card ga-fin"><h3>⏱️ Le temps a repris son cours</h3><p>Pas de faille spatio-temporelle : le serveur de temps interne était bloqué et ramenait toutes les horloges à 17:00:00 à chaque minute. Profitant de ce désordre, quelqu'un rejouait en boucle un ordre d'ouverture de la porte du quai, capturé plus tôt : une <b>attaque par rejeu</b>.</p><p>La porte acceptait le même jeton encore et encore, parce qu'elle ne vérifiait ni l'heure ni l'unicité du jeton. Désormais, chaque ordre a un jeton à usage unique et horodaté, et les horloges se synchronisent sur des sources fiables.</p>${liens([['quai', '📦 Quai de chargement'], ['time-observatory', '🔭 Time Observatory']])}</div>`;
        else corps = `<div class="grid2"><div class="card"><h3>⟲ La boucle en direct <small id="ta-n"></small></h3><div class="ta-frise" id="ta-f"></div><ul class="ta-log" id="ta-l"></ul></div>
            <div class="card">${e === 0 ? `<h3>🔍 Qu'est-ce qui cloche ?</h3><p>Observe au moins une boucle complète.</p>${choixHTML([['rejeu', 'L\'heure revient à 17:00:00 en boucle, et la porte du quai accepte trois fois le même jeton : on rejoue un vieux message'], ['bug', 'Juste un bug d\'affichage de l\'horloge'], ['fantome', 'Le fantôme d\'Atlas est revenu']], 'ta')}` : e === 1 ? `<h3>🕰️ Pourquoi l'horloge recule-t-elle ?</h3><table class="sc-tab"><tr><td>Serveur de temps</td><td>ntp.hangar.local</td></tr><tr><td>Strate</td><td><b>16</b> (non synchronisé)</td></tr><tr><td>Source amont</td><td>aucune (câble débranché lors des travaux du 18/12)</td></tr><tr><td>Mode</td><td>« horloge locale de secours », réinitialisée chaque minute</td></tr></table>${choixHTML([['ntp', 'Le serveur de temps a perdu sa source et diffuse une heure fausse : le resynchroniser sur des sources fiables'], ['pile', 'Changer la pile de l\'horloge murale']], 'ta')}` : `<h3>🚪 Et la porte du quai ?</h3><p>Même avec la bonne heure, l'attaquant possède un ordre d'ouverture valide qu'il peut rejouer.</p>${choixHTML([['unique', 'Exiger des jetons à usage unique, horodatés et valables quelques secondes, et refuser tout jeton déjà vu'], ['changer', 'Changer le jeton une fois par an'], ['cacher', 'Cacher la porte du quai sur les plans']], 'ta')}`}</div></div>`;
        v.innerHTML = tete('time-anomaly', '⟲ Time Anomaly', 'Depuis ce matin, le personnel a une impression de déjà-vu : les mêmes bips, les mêmes portes, à la même heure. Les journaux du hangar affichent tous 17:00, encore et encore. Le temps se répète-t-il vraiment ? Un indicateur « ⟲ » en haut de l\'écran le rappelle tant que ce n\'est pas réglé.') + bulle(msg) + etapes(['Observer', 'Trouver la cause', 'Bloquer le rejeu'], e, fini) + corps;
        go(v);
        H.$$('[data-ta]', v).forEach(b => b.onclick = () => { const k = b.dataset.ta, bon = { 0: 'rejeu', 1: 'ntp', 2: 'unique' }[e]; if (k !== bon) return draw(['faute', { bug: '✘ Ce n\'est pas que l\'affichage : la porte s\'ouvre vraiment, trois fois par minute.', fantome: '✘ Les fantômes, c\'est réglé. Regarde le jeton de la porte.', pile: '✘ Ce sont tous les journaux du hangar qui reculent, pas une seule horloge.', changer: '✘ Pendant un an, le même jeton capturé resterait rejouable.', cacher: '✘ La sécurité par l\'obscurité ne protège pas d\'un message rejoué.' }[k]]);
          const a2 = anomalie(); a2.etape = e + 1; ecrire('h51-anomalie', a2); if (e + 1 >= 3) { resoudre('time-anomaly', 'Time Anomaly'); document.querySelector('.ta-badge')?.remove(); return draw(['ok', '✔ Le jeton 7F3A-91C2 est refusé à la quatrième tentative. Les horloges repartent : 17:01:00, 17:01:01… enfin.']); } draw(['ok', e === 0 ? '✔ Trois fois le même jeton dans la même « minute » : la porte reçoit un vieux message enregistré et renvoyé tel quel.' : '✔ Strate 16 = serveur qui ne sait plus l\'heure. Avec une source fiable, les horloges repartent.']); });
        let n0 = -1; const t = setInterval(() => { if (!ok() || !H.$('#ta-f', v)) return clearInterval(t); const sec = Math.floor(Date.now() / 1000) % 60, b = Math.floor(Date.now() / 60000) % 1000; H.$('#ta-f', v).innerHTML = `<i style="width:${sec / 60 * 100}%"></i>`; const ev = BOUCLE.filter(x => x[0] <= sec); if (ev.length !== n0) { n0 = ev.length; H.$('#ta-l', v).innerHTML = ev.map(x => `<li class="${x[3].includes('7F3A') ? 'rejeu' : ''}"><small>${x[1]}</small> <b>${x[2]}</b> · ${x[3]}</li>`).join(''); } H.$('#ta-n', v).textContent = `· boucle n° ${b}`; }, 500);
      };
      draw();
    },
  });

  /* ======================= 50. THE FINAL PROTOCOL ======================= */
  const OBJECTIFS = () => {
    const ev = H.evtSpeciaux?.etat?.() || {}, r = resolus(), j = k => lire(k, {});
    return [
      ['🚨', 'Mener un exercice Code Red', 'code-red', (j('h51-codered').sessions || 0) > 0],
      ['🔦', 'Survivre à un blackout', 'blackout', (j('h51-blackout').fois || 0) > 0],
      ['📡', 'Identifier la transmission inconnue', 'transmission', (j('h51-transmission').etape || 0) >= 4 || !!j('h51-transmission').deja],
      ['👻', 'Libérer Atlas de son fantôme', 'ghost-atlas', !!(ev.ghost?.resolu || ev.ghost?.deja)],
      ['🌘', 'Stopper la fuite du projet Eclipse', 'project-eclipse', !!r['project-eclipse']],
      ['🔎', 'Retrouver le personnel disparu', 'lost-personnel', !!r['lost-personnel']],
      ['🔒', 'Lever un verrouillage de secteur', 'sector-lockdown', !!r['sector-lockdown']],
      ['🛸', 'Établir le premier contact', 'first-contact', !!r['first-contact']],
      ['⟲', 'Réparer l\'anomalie temporelle', 'time-anomaly', !!r['time-anomaly']],
      ['Ω', 'Ouvrir la chambre Omega', 'chambre-omega', !!j('h51-classifie').omega],
      ['🛡️', 'Rendre le Bunker Alpha opérationnel', 'bunker-alpha', !!j('h51-bunker-alpha').fini],
      ['🕵️', 'Résoudre une affaire de la Detective Room', 'detective-room', Object.keys(j('h51-detective').resolu || {}).length > 0],
    ];
  };
  H.view('final-protocol', {
    title: 'The Final Protocol', icon: 'final-protocol', sub: 'Une mission qui mobilise tout le hangar', zone: 'Événements',
    render(v) {
      const ok = garde(v, 'final-protocol');
      const draw = msg => {
        const O = OBJECTIFS(), n = O.filter(o => o[3]).length, pret = n >= 10, fait = lire('h51-final', { fait: false }).fait;
        v.innerHTML = tete('final-protocol', '⭐ The Final Protocol', 'Le protocole ultime du hangar : une mission exceptionnelle qui ne peut être lancée que par quelqu\'un qui a fait ses preuves dans les événements les plus difficiles. Une fois lancée, toutes les installations du hangar s\'activent ensemble.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎖️ Conditions d'accès (${n} / ${O.length})</h3><ul class="fp-obj">${O.map(([e, t, id, okk]) => `<li class="${okk ? 'ok' : ''}"><span>${okk ? '✔' : e}</span><a href="#${id}">${t}</a></li>`).join('')}</ul><div class="meter" style="height:10px"><i style="width:${n / O.length * 100}%;background:${C}"></i></div><p class="hint">Il en faut au moins 10 sur ${O.length} pour lancer le protocole.</p></div>
            <div class="card fp-lanc"><div class="fp-cle ${pret ? 'pret' : ''}">⭐</div>${pret ? `<p>Autorisation accordée. ${fait ? 'Tu as déjà mené le Final Protocol : tu peux le relancer quand tu veux.' : 'Le hangar attend ton ordre.'}</p><button class="btn primary fp-go" id="fp-go">⭐ LANCER LE FINAL PROTOCOL</button>` : `<p>Verrouillé. Encore <b>${10 - n}</b> objectif(s).</p>`}</div></div>
          <div class="fp-scene" id="fp-s"></div>`;
        go(v);
        const b = H.$('#fp-go', v); if (b) b.onclick = () => lancer();
      };
      const lancer = () => {
        const S = H.$('#fp-s', v); S.classList.add('on'); H.$('#fp-go', v).disabled = true; S.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const AILES = ['🛰️ Aérospatial', '🎖️ Stratégie et commandement', '🌌 Méga-installations', '🧠 Atlas', '🥽 Immersion', '🧪 Labos cyber', '🕯️ Installations secrètes', '🌐 Hangar vivant', '🌍 Territoires étendus', '🚨 Événements spéciaux', '🛡️ Sécurité du site', '🏛️ Quartier général'];
        const total = Object.keys(H.views).length, badges = Object.keys(H.journal?.data?.badges || {}).length, visites = (H.journal?.data?.stats?.visited || []).length;
        const LIGNES = ['« Ici Atlas. Final Protocol initialisé. »', 'Toutes les ailes passent en mode coordonné.', 'Le SOC, le datacenter et le bunker se synchronisent.', 'GENESIS-1 est en vue au-dessus du hangar. ÉCHO écoute.', 'Aurèle, quelque part dans le hall, ouvre son parapluie rouge.', '« Merci. Ce hangar est devenu le tien. »'];
        S.innerHTML = `<div class="fp-ecran"><div class="fp-cpt" id="fp-c">10</div><div class="fp-ailes">${AILES.map(a => `<span>${a}</span>`).join('')}</div><p class="fp-l" id="fp-l"></p></div>`;
        let c = 10; try { const A = new (window.AudioContext || window.webkitAudioContext)(); [261.6, 329.6, 392, 523.3].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, A.currentTime + i * 2.6); g.gain.linearRampToValueAtTime(.05, A.currentTime + i * 2.6 + .5); g.gain.linearRampToValueAtTime(0, A.currentTime + i * 2.6 + 6); o.connect(g); g.connect(A.destination); o.start(A.currentTime + i * 2.6); o.stop(A.currentTime + i * 2.6 + 6.2); }); } catch {}
        const t = setInterval(() => { if (!ok()) return clearInterval(t); c--; const el = H.$('#fp-c', v); if (!el) return clearInterval(t); el.textContent = c > 0 ? c : '⭐'; H.$$('.fp-ailes span', v).forEach((s, i) => s.classList.toggle('on', i < (10 - c) * 1.3)); if (c <= 5 && c > -1) H.$('#fp-l', v).textContent = LIGNES[Math.min(LIGNES.length - 1, 5 - c)];
          if (c <= -2) { clearInterval(t); H.$$('.fp-ailes span', v).forEach(s => s.classList.add('on')); ecrire('h51-final', { fait: true, t: Date.now() }); K$.gagner('final', 51); earn('final-protocol'); log('⭐ The Final Protocol a été mené à son terme'); document.documentElement.classList.add('h51-final'); setTimeout(() => document.documentElement.classList.remove('h51-final'), 8000);
            S.insertAdjacentHTML('beforeend', `<div class="fp-generique"><h2>⭐ Mission accomplie</h2><p>Le hangar a tourné à pleine puissance, toutes ailes réunies.</p><div class="stats ia-st"><div class="stat"><b>${total}</b><span>installations</span></div><div class="stat"><b>${visites}</b><span>salles explorées</span></div><div class="stat"><b>${badges}</b><span>succès</span></div><div class="stat"><b>${OBJECTIFS().filter(o => o[3]).length}</b><span>événements maîtrisés</span></div></div><div class="fp-credits"><p><b>Hangar 51</b></p><p>Imaginé par Benjamin Vincenti</p><p>Avec Atlas, Aurèle, Octet le chat, ÉCHO, et tout le personnel du hangar</p><p>… et un visiteur au parapluie rouge.</p></div></div>`); } }, 1000);
      };
      draw();
    },
  });

  H.evenements2 = { gains: K$.total, estFini, OBJECTIFS };
})();
