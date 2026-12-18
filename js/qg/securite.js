// PC Sécurité : alerte intrusion. Caméras, journal des badges et logs réseau pour retrouver l'intrus et l'arrêter.
(() => {
  const KEY = 'h51-securite', SLOT = 3 * 3600e3;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const hash = n => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x >>> 0; };
  const rnd = seed => { let x = seed || 1; return () => (x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296; };

  const EMPLOYES = [
    ['B-1042', 'Inès Moreau', 'Analyste SOC'], ['B-1107', 'Hugo Lefèvre', 'Technicien réseau'], ['B-1188', 'Sarah Benali', 'Ingénieure cloud'], ['B-1213', 'Lucas Martin', 'Agent logistique'],
    ['B-1259', 'Chloé Rivière', 'Administratrice système'], ['B-1301', 'Yanis Dupont', 'Technicien data center'], ['B-1346', 'Emma Rousseau', 'Archiviste'], ['B-1390', 'Noah Girard', 'Développeur'],
  ];
  const CIBLES = {
    datacenter: ['Data center', 'Porte du sous-sol', 'Data center (sous-sol)', 'switch-dc-01'],
    archives: ['Salle des archives', 'Porte du sous-sol', 'Archives (sous-sol)', 'nas-archives'],
    serveurs: ['Salle serveurs', 'Porte de l\'aile ouest', 'Salle serveurs (aile ouest)', 'switch-ouest-02'],
  };

  // fabrique un incident complet et cohérent à partir d'une graine
  function incident(seed) {
    const r = rnd(seed), pick = a => a[Math.floor(r() * a.length)];
    const melange = EMPLOYES.map(e => [e, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
    const conges = melange.slice(0, 2), present = melange.slice(2);
    const vole = conges[0], cibleId = pick(Object.keys(CIBLES)), cible = CIBLES[cibleId];
    const t0 = Date.now() - (18 + Math.floor(r() * 8)) * 60e3;
    const t = m => new Date(t0 + m * 60e3), hh = d => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const camPanne = cibleId === 'serveurs' ? 'Couloir ouest' : 'Escalier du sous-sol';
    const badges = [
      [t(-6), present[0], 'Porte du quai', true], [t(0), vole, 'Porte du quai', true], [t(1), present[1], 'Cafétéria', true],
      [t(3), vole, cibleId === 'serveurs' ? 'Porte de l\'aile ouest' : 'Porte du hall nord', true], [t(4), present[2], 'Quartier général', true],
      [t(6), vole, 'Bureau du directeur', false], [t(7), vole, cible[1], true], [t(9), present[3], 'Atelier réparation', true],
      [t(2), present[4], 'Porte du quai', false], [t(2.5), present[4], 'Porte du quai', true],
    ].sort((a, b) => a[0] - b[0]);
    const cams = {
      'Parking': [[t(-1), 'capuche', 'Silhouette en sweat à capuche sombre, sac à dos, longe le mur vers le quai.']],
      'Quai de chargement': [[t(-6), 'gilet', `${present[0][1]} (gilet jaune) entre par le quai.`], [t(0), 'capuche', 'Silhouette à capuche passe la porte du quai en présentant un badge.']],
      'Cafétéria': [[t(1), 'gilet', `${present[1][1]} prend un café.`]],
      'Hall nord': cibleId === 'serveurs' ? [] : [[t(3), 'capuche', 'Silhouette à capuche traverse le hall nord, tête baissée.']],
      [camPanne]: 'panne',
      'Quartier général': [[t(4), 'gilet', `${present[2][1]} rejoint son poste.`], [t(6), 'capuche', 'Silhouette à capuche tente la porte du bureau du directeur, puis repart.']],
    };
    const reseau = [
      [t(-30), 'Nouvel appareil sur le Wi-Fi invités : téléphone d\'un visiteur (enregistré à l\'accueil).', false],
      [t(1), 'Connexion VPN de ' + present[5][1] + ' depuis son domicile (habituel, le mardi).', false],
      [t(8.5), `Port 14 de ${cible[3]} : un appareil inconnu vient de se brancher (adresse MAC jamais vue, fabricant : Raspberry Pi).`, true],
      [t(9), `Cet appareil inconnu scanne le réseau depuis ${cible[3]} (requêtes vers 254 adresses).`, true],
    ];
    const zones = ['Parking', 'Quai de chargement', 'Hall nord', 'Quartier général', 'Bureau du directeur', 'Data center (sous-sol)', 'Archives (sous-sol)', 'Salle serveurs (aile ouest)'];
    return { seed, vole, conges, present, cibleId, cible, camPanne, badges, cams, reseau, zones, debut: t0, hh };
  }
  const ACTIONS = [
    ['bloquer', 'Désactiver le badge cloné, verrouiller la zone de l\'intrus et envoyer le garde avec un collègue', true, 'Le badge ne sert plus à rien, l\'intrus est bloqué dans une zone fermée, et personne n\'intervient seul.'],
    ['courant', 'Couper l\'électricité de tout le hangar', false, 'Couper le courant éteint les serveurs, les caméras… et les lecteurs de badge, qui peuvent se débloquer. On isole la menace, pas tout le site.'],
    ['seul', 'Descendre seul l\'arrêter', false, 'On n\'intervient jamais seul face à un inconnu : on verrouille, on observe et on envoie une équipe (ou on appelle la police).'],
    ['attendre', 'Attendre qu\'il reparte pour voir ce qu\'il voulait', false, 'Chaque minute, l\'appareil branché scanne et peut voler des données. On agit tout de suite.'],
  ];

  // une alerte réelle peut se déclencher une fois toutes les trois heures
  function alerte() {
    const sl = Math.floor(Date.now() / SLOT), h = hash(sl + 7777), debut = sl * SLOT + (60 + h % 90) * 60e3;
    if (Date.now() < debut || Date.now() > debut + 40 * 60e3) return null;
    const id = 'r' + sl; return load().resolus?.[id] ? null : { id, seed: h };
  }

  function camSvg(type) {
    if (type === 'panne') return `<svg viewBox="0 0 160 90" class="cam-svg"><rect width="160" height="90" fill="#222"/>${Array.from({ length: 120 }, (_, i) => `<rect x="${(i * 37) % 160}" y="${(i * 23) % 90}" width="3" height="2" fill="#${['555', '888', 'aaa', '333'][i % 4]}"/>`).join('')}<text x="80" y="50" text-anchor="middle" font-size="11" fill="#eb5757" font-family="ui-monospace,monospace">PAS DE SIGNAL</text></svg>`;
    const fig = type === 'capuche' ? '<g transform="translate(86 26)"><path d="M-12 14c0-12 6-18 12-18s12 6 12 18v8h-24z" fill="#15181c"/><path d="M-16 60V30c0-6 6-10 16-10s16 4 16 10v30z" fill="#1d2128"/><rect x="10" y="30" width="10" height="20" rx="3" fill="#2b313b"/></g>' : '<g transform="translate(86 26)"><circle cy="4" r="9" fill="#c98b5e"/><path d="M-14 60V28c0-5 5-9 14-9s14 4 14 9v32z" fill="#f2c230"/><path d="M-14 36h28" stroke="#dfe6ec" stroke-width="3"/></g>';
    return `<svg viewBox="0 0 160 90" class="cam-svg"><rect width="160" height="90" fill="#3b4148"/><path d="M0 70h160" stroke="#555b63" stroke-width="2"/><rect x="12" y="20" width="30" height="50" fill="#2b3037"/>${fig}<rect width="160" height="90" fill="url(#cam-scan)"/></svg>`;
  }

  H.view('securite', {
    title: 'PC Sécurité', icon: 'securite', sub: 'Vidéosurveillance et alertes intrusion',
    render(v) {
      const st = load(), reel = alerte();
      let I = null, mode = null;
      const accueil = () => {
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">Quartier général · accès sécurité</div><h1>PC Sécurité</h1><p>Le poste de vidéosurveillance du hangar : murs d'écrans, journal des lecteurs de badges et alertes réseau. Quand l'alarme sonne, c'est ici qu'on enquête : qui est entré, avec quel badge, où il se trouve maintenant, et que faire en premier.</p></div>${H.banner('securite', '#eb5757')}</div>
          ${reel ? `<div class="ss-alerte" role="alert"><b>🚨 ALERTE INTRUSION EN COURS</b>. Un badge a été utilisé de façon anormale. <button class="btn primary" id="sc-reel">Enquêter maintenant</button></div>` : ''}
          <div class="stats"><div class="stat"><b>${st.arrets || 0}</b><span>intrus arrêtés</span></div><div class="stat"><b>${st.exercices || 0}</b><span>enquêtes menées</span></div><div class="stat"><b>${st.parfait || 0}</b><span>enquêtes sans faute</span></div></div>
          <div class="card"><h3>🎯 Exercice d'intrusion</h3><p>Lance un incident simulé : un intrus s'est introduit dans le hangar avec un badge cloné. Croise les caméras, les badges et les logs réseau pour répondre à trois questions.</p><button class="btn primary" id="sc-exo">▶ Lancer un exercice</button>
          <p class="hint">${reel ? '' : 'Des alertes réelles se déclenchent aussi de temps en temps (au plus une toutes les trois heures) : le hangar passe alors en rouge.'}</p></div>`;
        H.$('#sc-exo', v).onclick = () => { mode = 'exo'; I = incident(Math.floor(Math.random() * 1e9)); enquete(); };
        if (reel) H.$('#sc-reel', v).onclick = () => { mode = reel.id; I = incident(reel.seed); enquete(); };
      };
      const enquete = () => {
        const rep = {}, hh = I.hh;
        v.innerHTML = `<div class="sc-sirene" aria-hidden="true"></div><div class="room-head"><div><div class="stencil" style="color:#eb5757">${mode === 'exo' ? 'Exercice' : 'ALERTE RÉELLE'} · déclenchée à ${hh(new Date(I.debut + 9 * 60e3))}</div><h1>🚨 Intrusion dans le hangar</h1><p>Le système a repéré un appareil inconnu sur le réseau. Remonte la piste avec les trois sources ci-dessous, puis réponds aux questions.</p></div></div>
          <svg width="0" height="0" style="position:absolute"><defs><pattern id="cam-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#ffffff08"/></pattern></defs></svg>
          <div class="card"><h3>📹 Caméras</h3><div class="cams">${Object.entries(I.cams).map(([z, evs]) => evs === 'panne' ? `<div class="cam"><div class="cam-t">${z} <span class="rec off">● HORS SERVICE</span></div>${camSvg('panne')}<p class="hint">Caméra en panne depuis ce matin.</p></div>` : `<div class="cam"><div class="cam-t">${z} <span class="rec">● REC</span></div>${evs.length ? camSvg(evs[evs.length - 1][1]) : `<svg viewBox="0 0 160 90" class="cam-svg"><rect width="160" height="90" fill="#3b4148"/><text x="80" y="50" text-anchor="middle" font-size="10" fill="#9aa5b1" font-family="ui-monospace,monospace">AUCUN MOUVEMENT</text></svg>`}<ul class="cam-ev">${evs.map(([d, , txt]) => `<li><b>${hh(d)}</b> ${txt}</li>`).join('')}</ul></div>`).join('')}</div></div>
          <div class="grid2"><div class="card"><h3>🪪 Journal des lecteurs de badges</h3><table class="sc-tab sc-tab-m3"><thead><tr><th>Heure</th><th>Badge</th><th>Titulaire</th><th>Porte</th><th></th></tr></thead><tbody>${I.badges.map(([d, e, p, ok]) => `<tr class="${ok ? '' : 'refus'}"><td>${hh(d)}</td><td><code>${e[0]}</code></td><td>${e[1]}</td><td>${p}</td><td>${ok ? '✔' : '✘ refusé'}</td></tr>`).join('')}</tbody></table></div>
            <div class="card"><h3>👥 Planning du personnel (aujourd'hui)</h3><ul class="ax-list">${EMPLOYES.map(e => `<li><code>${e[0]}</code> ${e[1]}, ${e[2]} : ${I.conges.includes(e) ? '<b class="sc-conge">en congés jusqu\'au 5 janvier</b>' : 'présent'}</li>`).join('')}</ul>
            <h3 style="margin-top:14px">🌐 Alertes réseau</h3><ul class="ax-list">${I.reseau.map(([d, txt, grave]) => `<li class="${grave ? 'sc-grave' : ''}"><b>${hh(d)}</b> ${txt}</li>`).join('')}</ul></div></div>
          <div class="card sc-questions"><h3>🕵️ Tes conclusions</h3>
            <label>1. Quel badge l'intrus utilise-t-il ?</label><select id="q-badge"><option value="">— choisir —</option>${EMPLOYES.map(e => `<option value="${e[0]}">${e[0]} (${e[1]})</option>`).join('')}</select>
            <label>2. Où se trouve l'intrus maintenant ?</label><select id="q-zone"><option value="">— choisir —</option>${I.zones.map(z => `<option>${z}</option>`).join('')}</select>
            <label>3. Que fais-tu en premier ?</label><div class="rp-choix">${ACTIONS.map(([id, t]) => `<label class="sc-act"><input type="radio" name="q-act" value="${id}"> ${t}</label>`).join('')}</div>
            <button class="btn primary" id="sc-go">Valider et intervenir</button> <button class="btn" id="sc-quit">Abandonner</button><div id="sc-fb"></div></div>`;
        let essais = 0;
        H.$('#sc-quit', v).onclick = () => accueil();
        H.$('#sc-go', v).onclick = () => {
          const b = H.$('#q-badge', v).value, z = H.$('#q-zone', v).value, a = (H.$('input[name="q-act"]:checked', v) || {}).value;
          const fb = H.$('#sc-fb', v);
          if (!b || !z || !a) { fb.className = 'rp-bulle rpb-info'; fb.textContent = 'Réponds aux trois questions avant d\'intervenir.'; return; }
          essais++;
          const okB = b === I.vole[0], okZ = z === I.cible[2], act = ACTIONS.find(x => x[0] === a), okA = act[2];
          if (okB && okZ && okA) {
            const s2 = load(); s2.exercices = (s2.exercices || 0) + 1; s2.arrets = (s2.arrets || 0) + 1; if (essais === 1) s2.parfait = (s2.parfait || 0) + 1; if (mode !== 'exo') { s2.resolus ||= {}; s2.resolus[mode] = Date.now(); } save(s2);
            H.journal?.log('securite', `Intrus arrêté (${I.cible[2]}, badge ${I.vole[0]} cloné)${mode === 'exo' ? ' · exercice' : ''}`); H.journal?.earn('vigile'); if (essais === 1) H.journal?.earn('sherlock'); if (s2.arrets >= 5) H.journal?.earn('chef-securite');
            H.ambiance?.announce?.(`Fin d'alerte. L'intrus a été intercepté ${I.cible[2].toLowerCase()}. Le badge ${I.vole[0]} est désactivé. Merci à l'équipe de sécurité.`);
            v.innerHTML = `<div class="card rp-fin"><div class="rp-etoiles">${'★'.repeat(essais === 1 ? 3 : essais === 2 ? 2 : 1)}<span>${'★'.repeat(essais === 1 ? 0 : essais === 2 ? 1 : 2)}</span></div><h2>Intrus intercepté</h2>
              <p>Le badge <code>${I.vole[0]}</code> est désactivé, les portes de la zone sont verrouillées, et le garde l'a intercepté avec un collègue : <b>${I.cible[2]}</b>, un Raspberry Pi branché sur le port 14 de <code>${I.cible[3]}</code>.</p>
              <div class="card" style="text-align:left"><h3>Ce qui prouvait tout</h3><ul class="ax-list"><li><b>Le badge cloné :</b> ${I.vole[1]} est en congés, pourtant son badge ouvre des portes aujourd'hui. Et les caméras montrent une silhouette à capuche, pas l'employé.</li><li><b>Le parcours :</b> quai à ${I.hh(I.badges.find(x => x[1] === I.vole && x[2] === 'Porte du quai')[0])}, tentative refusée au bureau du directeur, puis ${I.cible[1].toLowerCase()}. La caméra « ${I.camPanne} » était en panne : c'est le badge qui comble le trou.</li><li><b>La position actuelle :</b> l'alerte réseau sur <code>${I.cible[3]}</code> dit exactement où l'appareil est branché.</li><li><b>Les fausses pistes :</b> le badge refusé puis accepté au quai (une erreur de lecture d'un employé présent), le VPN habituel du mardi, le téléphone d'un visiteur enregistré.</li></ul>
              <p class="hint">Dans la vraie vie, on conserve les vidéos et les journaux (ce sont des preuves), on fait refaire les badges de toute l'équipe, et on répare la caméra en panne.</p></div>
              <div class="row" style="justify-content:center"><button class="btn primary" id="sc-retour">Retour au PC Sécurité</button></div></div>`;
            H.$('#sc-retour', v).onclick = () => H.rerender();
          } else {
            const msgs = []; if (!okB) msgs.push('🪪 Ce n\'est pas le bon badge. Cherche un badge utilisé par quelqu\'un qui ne devrait pas être là aujourd\'hui.');
            if (!okZ) msgs.push('📍 Ce n\'est pas là qu\'il est. Quelle est la dernière porte qu\'il a passée, et que disent les alertes réseau ?');
            if (!okA) msgs.push('⚠️ ' + act[3]);
            fb.className = 'rp-bulle rpb-faute'; fb.innerHTML = msgs.join('<br>');
          }
        };
      };
      accueil();
    },
  });

  // l'alerte se voit dans tout le hangar
  let derniere = null;
  setInterval(() => {
    const a = alerte(); document.documentElement.classList.toggle('alerte-intrusion', !!a);
    if (a && a.id !== derniere) { derniere = a.id; H.ambiance?.announce?.('Alerte intrusion. Un badge est utilisé de façon anormale. Équipe de sécurité au PC Sécurité, immédiatement.'); H.toast?.('🚨 <b>Alerte intrusion</b> : enquête au PC Sécurité'); }
  }, 15000);
  H.securite = { alerte, incident };
})();
