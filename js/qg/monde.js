// Trois concepts : le monde connecté (les événements se propagent d'une installation à l'autre),
// l'écosystème autonome (employés, machines, systèmes et Atlas vivent et interagissent),
// le multivers cyber (six univers de simulation avec leurs infrastructures et leurs incidents). Tout est fictif.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#00d4c8';
  const tete = (id, t, p, c = C) => `<div class="room-head"><div><div class="stencil" style="color:${c}">🌐 Hangar 51 vivant</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, c)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const EMP = () => H.employes?.EMP || [];
  const nomE = id => EMP().find(e => e[0] === id)?.[1] || id;
  const KG = 'h51-monde-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  const M = H.monde = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };

  // petits effets partagés
  function messageA(emp, txt, reponse) { const k = 'h51-messagerie', s = lire(k, { fils: {}, vu: {} }), f = s.fils[emp] ||= []; f.push({ cle: 'mc' + Date.now() + Math.random(), t: Date.now(), de: emp, txt }); if (reponse) f.push({ cle: 'mr' + Date.now() + Math.random(), t: Date.now() + 1, de: 'atlas', txt: reponse }); if (f.length > 60) f.splice(0, f.length - 60); ecrire(k, s); }
  function noteRens(titre, ents) { const k = 'h51-renseignement', s = lire(k, { notes: [] }); if (s.notes.some(n => n.titre === titre)) return; s.notes.push({ titre, ents }); ecrire(k, s); }

  /* ======================= A. LE MONDE CONNECTÉ ======================= */
  const NOEUDS = [
    ['meteo', '🌦️ Ciel et météo', 90, 60], ['energie', '⚡ Énergie', 250, 140], ['climat', '❄️ Refroidissement', 420, 80], ['serveurs', '🖥️ Serveurs', 590, 140],
    ['reseau', '📶 Réseau', 590, 300], ['soc', '🛡️ SOC et sécurité', 420, 360], ['rens', '🕵️ Renseignement', 250, 420], ['quai', '📦 Quai', 90, 330],
    ['equipe', '👥 Équipe', 250, 280], ['atlas', '◉ Atlas', 420, 220], ['secours', '🚑 Secours', 730, 220], ['finances', '💶 Finances', 730, 400],
  ];
  const LIENS = [['meteo', 'energie'], ['energie', 'climat'], ['climat', 'serveurs'], ['serveurs', 'reseau'], ['reseau', 'soc'], ['soc', 'rens'], ['quai', 'soc'], ['quai', 'rens'], ['soc', 'equipe'], ['equipe', 'atlas'], ['atlas', 'soc'], ['atlas', 'serveurs'], ['serveurs', 'secours'], ['energie', 'secours'], ['reseau', 'finances'], ['secours', 'finances'], ['equipe', 'energie'], ['meteo', 'equipe']];
  function indicateurs() {
    const pan = (H.maintenance?.pannes() || []).map(m => m[0]), inc = H.incidents?.ouverts() || [], ri = H.reseau?.incident(), A = H.reseau?.audit() || [];
    const P = H.atlasPredict?.() || [], temp = P.filter(p => p.cat.includes('Serveurs')), tmoy = temp.length ? temp.reduce((a, p) => a + p.score, 0) / temp.length : 0;
    const orage = !!H.exterior?.orage?.(), pres = EMP().filter(e => H.employes?.present(e)).length;
    const cl = x => Math.max(0, Math.min(100, Math.round(x)));
    return {
      meteo: cl(orage ? 35 : ['pluie', 'neige', 'brouillard'].includes(H.exterior?.meteo?.()) ? 70 : 95),
      energie: cl(100 - (pan.includes('onduleur') ? 35 : 0) - (orage ? 15 : 0) - pan.length * 4),
      climat: cl(100 - (pan.includes('clim') ? 40 : 0) - tmoy * .4),
      serveurs: cl(100 - tmoy * .5 - (pan.includes('clim') ? 20 : 0)),
      reseau: cl(100 - (ri ? 45 : 0) - A.length * 7),
      soc: cl(100 - inc.length * 8 - inc.filter(i => i.prio === 'P1').length * 12 - (ri ? 15 : 0)),
      rens: cl(55 + Math.min(45, (lire('h51-renseignement', { notes: [] }).notes.length) * 9)),
      quai: cl(100 - Math.min(60, (H.quai?.waiting?.() || 0) * 3)),
      equipe: cl(40 + pres * 8 - inc.length * 3),
      atlas: cl(90 - (lire('h51-atlas', { engine: 'offline' }).engine === 'offline' ? 10 : 0)),
      secours: cl(60 + Object.keys(lire('h51-secours', { verif: {} }).verif || {}).length * 6),
      finances: cl(50 + Math.min(50, (H.boutique?.solde?.() || 0) / 20)),
    };
  }
  const coul = x => x >= 75 ? '#6fcf7f' : x >= 50 ? '#f2c94c' : x >= 30 ? '#f2994a' : '#eb5757';
  const KMO = 'h51-monde';
  const REGLES = {
    orage: ['⛈️ Orage sur le hangar', ['meteo', 'energie', 'climat', 'serveurs'], 'Risque de microcoupures : l\'onduleur prend le relais, la climatisation peine, les serveurs chauffent.', s => { messageA('karim', 'Orage au-dessus du hangar. Je surveille l\'onduleur et le groupe électrogène.', 'Merci Karim, je préviens le SOC si une machine décroche.'); }],
    'panne-clim': ['❄️ Climatisation en panne', ['climat', 'serveurs', 'atlas', 'secours'], 'Sans refroidissement, la température des baies grimpe ; Atlas Predict relève le risque et le centre de secours se tient prêt.', () => messageA('lea', 'La clim est tombée : la salle serveurs va chauffer vite.', 'Bien vu Léa. Je surveille les températures et je prépare un délestage.')],
    'panne-onduleur': ['🔋 Onduleur défaillant', ['energie', 'serveurs', 'secours', 'finances'], 'Sans onduleur, la moindre coupure arrête les serveurs. Le secours vérifie le groupe, la direction prévoit l\'achat de batteries.', () => messageA('agnes', 'On me signale l\'onduleur. Je débloque le budget pour les batteries.', 'Merci Agnès, Karim est prévenu.')],
    'reseau-debut': ['📶 Incident réseau', ['reseau', 'soc', 'equipe', 'atlas', 'finances'], 'L\'incident réseau déclenche l\'alerte au SOC, mobilise l\'équipe, et chaque minute d\'arrêt coûte de l\'argent.', s => { messageA('ines', `Alerte réseau : ${s.reseau}. Je prends la main sur la détection.`, 'Reçu Inès. La console réseau et l\'Autopilot sont prêts.'); noteRens(`Incident réseau : ${s.reseau}`, [s.reseau.replace(/^\S+\s/, '')]); }],
    'reseau-fin': ['✅ Réseau rétabli', ['reseau', 'soc', 'equipe'], 'Le réseau est maîtrisé : le SOC baisse le niveau d\'alerte et l\'équipe souffle.', () => messageA('hugo', 'Réseau rétabli ! On fait un retour d\'expérience demain ?', 'Excellente idée Hugo, je prépare la chronologie.')],
    'colis': ['📦 Colis suspect intercepté', ['quai', 'soc', 'rens'], 'Le quai signale un colis piégé : le SOC l\'analyse et le renseignement l\'ajoute à ses pistes.', () => { messageA('tom', 'Encore un colis louche au quai, je l\'ai mis de côté pour le SOC.', 'Parfait Tom, ne l\'ouvre surtout pas.'); noteRens('Colis piégés interceptés au quai', ['colis piégé', 'quai']); }],
    'mission-os': ['🖥️ Mission H51 OS réussie', ['soc', 'rens', 'equipe'], 'L\'enquête sur le poste de la comptabilité nourrit le renseignement et rassure l\'équipe.', () => noteRens('Enquête poste compta (H51 OS)', ['203.0.113.66', 'svch0st.exe', 'pc-compta-07'])],
    nuit: ['🌃 La nuit tombe', ['meteo', 'equipe', 'soc'], 'L\'équipe de jour rentre, Margot prend son poste aux archives, le SOC passe en veille de nuit.', () => {}],
  };
  function moteurMonde() {
    try {
      const s = lire(KMO, { prec: null, cascades: [], actif: true, dernierEv: Date.now() });
      if (!s.actif) return;
      const pan = (H.maintenance?.pannes() || []).map(m => m[0]), ri = H.reseau?.incident(), now = { orage: !!H.exterior?.orage?.(), pan, reseau: ri ? ri.nom : null, ph: H.exterior?.phase?.() || '' };
      const fire = (id, ctx = {}) => { const r = REGLES[id]; if (!r) return; s.cascades.unshift({ t: Date.now(), id, titre: r[0], chaine: r[1], txt: r[2] }); s.cascades = s.cascades.slice(0, 40); try { r[3]({ ...now, ...ctx }); } catch {} H.journal?.log('monde', `Monde connecté : ${r[0]} → ${r[1].length} installations touchées`); };
      const p = s.prec;
      if (p) {
        if (now.orage && !p.orage) fire('orage');
        if (pan.includes('clim') && !p.pan.includes('clim')) fire('panne-clim');
        if (pan.includes('onduleur') && !p.pan.includes('onduleur')) fire('panne-onduleur');
        if (now.reseau && !p.reseau) fire('reseau-debut');
        if (!now.reseau && p.reseau) fire('reseau-fin');
        if (now.ph === 'nuit' && p.ph && p.ph !== 'nuit') fire('nuit');
      }
      const E = (H.journal?.data?.events || []).filter(e => e.t > (s.dernierEv || 0));
      if (E.some(e => e.type === 'quai' && /suspect/i.test(e.text || ''))) fire('colis');
      if (E.some(e => e.type === 'h51os' && /mission/.test(e.text || ''))) fire('mission-os');
      if (E.length) s.dernierEv = Math.max(...E.map(e => +new Date(e.t)));
      s.prec = now; ecrire(KMO, s);
    } catch {}
  }
  setTimeout(moteurMonde, 7000); setInterval(moteurMonde, 15000);
  const SIMS = [['orage', '⛈️ Un orage éclate'], ['ver', '🪱 Un ver attaque le réseau (réel)'], ['colis', '📦 Un colis piégé arrive au quai'], ['panne-clim', '❄️ La climatisation lâche']];
  H.view('monde-connecte', {
    title: 'Le monde connecté', icon: 'monde-connecte', sub: 'Les événements d\'une salle influencent les autres', zone: 'Hangar vivant',
    render(v) {
      let anim = null;
      const svg = (I, chaine = []) => `<svg viewBox="0 0 820 480" class="ins-svg mc-svg"><defs><radialGradient id="mc-g"><stop offset="0" stop-color="#00d4c8" stop-opacity=".25"/><stop offset="1" stop-color="#00d4c8" stop-opacity="0"/></radialGradient></defs><rect width="820" height="480" fill="#050b10"/>${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 137) % 820}" cy="${(i * 71) % 480}" r=".8" fill="#00d4c8" opacity=".35"/>`).join('')}
        ${LIENS.map(([a, b]) => { const A = NOEUDS.find(n => n[0] === a), B = NOEUDS.find(n => n[0] === b), on = chaine.includes(a) && chaine.includes(b) && Math.abs(chaine.indexOf(a) - chaine.indexOf(b)) === 1; return `<line x1="${A[2]}" y1="${A[3]}" x2="${B[2]}" y2="${B[3]}" stroke="${on ? '#ff4fd8' : '#00d4c855'}" stroke-width="${on ? 4 : 1.5}" class="${on ? 'mc-flux' : ''}"/>`; }).join('')}
        ${NOEUDS.map(([id, nom, x, y]) => { const val = I[id], on = chaine.includes(id); return `<g transform="translate(${x},${y})"><circle r="46" fill="url(#mc-g)"/><circle r="30" fill="#0b1820" stroke="${coul(val)}" stroke-width="${on ? 5 : 3}" class="${on ? 'mc-pulse' : ''}"/><text y="5" text-anchor="middle" fill="#e6edf3" font-size="15" font-weight="800">${val}</text><text y="48" text-anchor="middle" fill="#9fe7e2" font-size="11">${nom}</text></g>`; }).join('')}</svg>`;
      const draw = (msg, chaine = []) => {
        const I = indicateurs(), s = lire(KMO, { cascades: [], actif: true }), glob = Math.round(Object.values(I).reduce((a, x) => a + x, 0) / Object.keys(I).length);
        v.innerHTML = tete('monde-connecte', '🌐 Le monde connecté', 'Toutes les installations du hangar forment un seul monde. Chaque nœud a une santé (0 à 100) calculée à partir de l\'état réel des modules, et les liens montrent qui influence qui : un orage fatigue l\'énergie, qui fatigue le refroidissement, qui fait chauffer les serveurs… Quand un événement se produit, la cascade est tracée ici et ses conséquences arrivent dans les autres salles (messages, renseignement, alertes).') + bulle(msg) +
          `<div class="stats"><div class="stat"><b style="color:${coul(glob)}">${glob}/100</b><span>santé du monde</span></div><div class="stat"><b>${s.cascades.length}</b><span>cascades enregistrées</span></div><div class="stat"><b>${Object.values(I).filter(x => x < 50).length}</b><span>nœuds fragiles</span></div></div>
          <div class="card" id="mc-carte">${svg(I, chaine)}</div>
          <div class="grid2"><div class="card"><h3>🧪 Provoquer un événement</h3><p class="hint">Regarde l'onde se propager. Le ver déclenche un vrai incident sur le réseau du hangar ; les autres sont des répétitions qui envoient seulement les messages et les notes.</p><div class="ins-ch">${SIMS.map(([k, n]) => `<button class="btn" data-sim="${k}">${n}</button>`).join('')}</div><label class="row" style="gap:4px;margin:8px 0 0"><input type="checkbox" id="mc-actif" ${s.actif ? 'checked' : ''}> propagation automatique des vrais événements</label></div>
            <div class="card"><h3>📜 Cascades récentes</h3><ul class="cm-fil">${s.cascades.slice(0, 12).map(c => `<li><small>${new Date(c.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small> <b>${esc(c.titre)}</b><br><span class="hint" style="margin:0">${c.chaine.map(id => NOEUDS.find(n => n[0] === id)?.[1]).join(' → ')}</span></li>`).join('') || '<li class="hint">Aucune cascade pour l\'instant. Le monde est calme.</li>'}</ul></div></div>`;
        H.$$('[data-sim]', v).forEach(b => b.onclick = () => {
          const k = b.dataset.sim; let r = REGLES[k === 'ver' ? 'reseau-debut' : k];
          if (k === 'ver' && !H.reseau?.simuler('ver')) return draw(['faute', 'Un incident réseau est déjà en cours.']);
          const s2 = lire(KMO, { cascades: [] }); s2.cascades.unshift({ t: Date.now(), id: k, titre: r[0] + (k === 'ver' ? '' : ' (simulation)'), chaine: r[1], txt: r[2] }); if (k === 'ver') s2.prec = { ...(s2.prec || { pan: [] }), reseau: H.reseau.incident()?.nom }; ecrire(KMO, s2);
          try { r[3]({ reseau: H.reseau?.incident()?.nom || 'ver' }); } catch {}
          H.journal?.log('monde', `Monde connecté : cascade « ${r[0]} »`); H.journal?.earn('effet-papillon');
          clearInterval(anim); let i = 1; draw(['ok', `🌊 ${esc(r[2])}`], r[1].slice(0, 1));
          anim = setInterval(() => { i++; const c = H.$('#mc-carte', v); if (!c || i > r[1].length) return clearInterval(anim); c.innerHTML = svg(indicateurs(), r[1].slice(0, i)); }, 700);
        });
        H.$('#mc-actif', v).onchange = e => { const s2 = lire(KMO, {}); s2.actif = e.target.checked; ecrire(KMO, s2); };
      };
      draw(); H.journal?.earn('monde-vu');
    },
  });

  /* ======================= B. L'ÉCOSYSTÈME AUTONOME ======================= */
  const KEC = 'h51-ecosysteme';
  const ROLE = e => /SOC|analyste/i.test(e[2]) ? 'soc' : /pentest/i.test(e[2]) ? 'pentest' : /technicien|maintenance|électri/i.test(e[2]) ? 'tech' : /archiv/i.test(e[2]) ? 'archives' : /logisti|quai|magasin/i.test(e[2]) ? 'quai' : /direct|financ|budget/i.test(e[2]) ? 'direction' : /devsecops|devops|dévelop|cloud/i.test(e[2]) ? 'dev' : /réseau/i.test(e[2]) ? 'reseau' : /DFIR|forensi/i.test(e[2]) ? 'dfir' : /stagiaire/i.test(e[2]) ? 'stagiaire' : 'autre';
  const ACT = {
    soc: ['parcourt les alertes de la nuit', 'affine une règle de détection', 'vérifie les journaux du pare-feu', 'relit le tableau de bord du SIEM'],
    pentest: ['prépare un audit autorisé en laboratoire', 'rédige un constat pour le rapport', 'teste un formulaire de la salle web', 'note un score CVSS'],
    tech: ['fait sa ronde des machines', 'graisse le convoyeur', 'contrôle l\'onduleur', 'range la caisse à outils'],
    archives: ['classe des bandes magnétiques', 'numérise un vieux classeur', 'déchiffre une note de 1989', 'vérifie les sauvegardes hors site'],
    quai: ['réceptionne une palette', 'scanne des colis', 'organise le quai', 'vérifie un bordereau suspect'],
    direction: ['relit le budget', 'prépare le comité', 'valide une commande à l\'entrepôt', 'signe des autorisations d\'accès'],
    dev: ['corrige une dépendance vulnérable', 'relance le pipeline', 'écrit un test', 'met à jour le SBOM'],
    reseau: ['vérifie les règles du pare-feu', 'documente le plan d\'adressage', 'surveille la bande passante', 'teste un flux entre deux VLAN'],
    dfir: ['trie des preuves au coffre-fort', 'reconstitue une chronologie', 'calcule des empreintes SHA-256', 'relit un rapport d\'investigation'],
    stagiaire: ['aide au quai', 'révise le quiz du jour', 'pose mille questions à Atlas', 'apprend à lire des journaux'],
    autre: ['fait un point d\'équipe', 'boit un café', 'met à jour sa documentation', 'aide un collègue'],
  };
  const SUJETS = ['du dernier incident', 'de la météo du jour', 'des records de l\'arcade', 'du projet ECHO', 'de la prochaine maintenance', 'du passe de saison', 'du budget du mois', 'd\'une nouvelle règle Sigma'];
  function tickEco(reel = true, t = Date.now()) {
    const s = lire(KEC, { log: [], rel: {}, mode: 'observation', dernier: 0, actions: 0 }), d = new Date(t), L = [], pres = EMP().filter(e => H.employes?.present(e, d));
    const r = (n, k = 0) => Math.floor(((t / 60000 + k) * 2654435761 % 4294967296) / 4294967296 * n);
    pres.forEach((e, i) => {
      const role = ROLE(e), A = ACT[role] || ACT.autre, lieu = H.employes.lieu(e, d), ln = H.views?.[lieu]?.title || H.rooms?.[lieu]?.name || lieu;
      if (r(3, i) === 0) L.push([t, '👤', e[0], `${e[1].split(' ')[0]} ${A[r(A.length, i + 7)]}${ln ? ` (${ln})` : ''}.`]);
      if (reel && role === 'tech') { const pan = H.maintenance?.pannes() || []; if (pan.length) { const m = pan[0]; if (s.mode === 'autonome') { const km = lire('h51-maintenance', { dern: {} }); km.dern[m[0]] = Date.now(); ecrire('h51-maintenance', km); s.actions++; L.push([t, '🔧', e[0], `${e[1].split(' ')[0]} a réparé « ${m[2]} » de sa propre initiative.`]); H.journal?.log('ecosysteme', `${e[1]} a réparé « ${m[2]} » (mode autonome)`); } else L.push([t, '🔧', e[0], `${e[1].split(' ')[0]} signale que « ${m[2]} » est en panne et attend ton feu vert (mode observation).`]); } }
      if (reel && role === 'soc') { const ri = H.reseau?.incident(); if (ri && Date.now() - ri.t0 > 90000) { const c = (H.reseau.hotes() || []).find(h => (h.comp || h.ip === '10.51.40.66') && !h.isole); if (c) { if (s.mode === 'autonome') { H.reseau.isoler(c.ip); s.actions++; L.push([t, '🚧', e[0], `${e[1].split(' ')[0]} a isolé ${c.nom} pour contenir « ${ri.nom} ».`]); H.journal?.log('ecosysteme', `${e[1]} a isolé ${c.nom} (mode autonome)`); } else L.push([t, '🚨', e[0], `${e[1].split(' ')[0]} recommande d'isoler ${c.nom} (mode observation).`]); } } }
    });
    if (pres.length >= 2 && r(2, 99) === 0) { const a = pres[r(pres.length, 3)], b = pres[(r(pres.length, 3) + 1 + r(pres.length - 1, 5)) % pres.length]; if (a !== b) { const k = [a[0], b[0]].sort().join('|'); s.rel[k] = (s.rel[k] || 0) + 1; L.push([t, '💬', a[0], `${a[1].split(' ')[0]} discute avec ${b[1].split(' ')[0]} ${SUJETS[r(SUJETS.length, 11)]}.`]); } }
    (H.maintenance?.MACHINES || []).forEach(m => { const u = H.maintenance.usure(m[0]); if (u >= 85 && u < 100 && r(6, m[0].length) === 0) L.push([t, '⚙️', 'machine', `${m[1]} ${m[2]} vibre un peu (usure ${u} %).`]); });
    if (r(4, 42) === 0) { const P = (H.atlasPredict?.() || [])[0]; L.push([t, '◉', 'atlas', P ? `Atlas recalcule les risques : priorité « ${P.titre} » (${P.score}/100).` : 'Atlas fait le tour des capteurs. Tout est nominal.']); }
    if (r(5, 77) === 0) L.push([t, '🤖', 'robot', 'Le robot R-51 passe la serpillière dans le hall.']);
    s.log = [...L.reverse(), ...s.log].slice(0, 120); s.dernier = t; ecrire(KEC, s); return L;
  }
  function rattraper() { const s = lire(KEC, { dernier: 0 }); const now = Date.now(); if (!s.dernier) return tickEco(true, now); const n = Math.min(12, Math.floor((now - s.dernier) / 60000)); for (let k = n; k >= 1; k--) tickEco(false, now - k * 60000); if (n) tickEco(true, now); }
  setTimeout(rattraper, 8000); setInterval(() => tickEco(true), 60000);
  M.tickEco = tickEco;
  H.view('ecosysteme', {
    title: 'L\'écosystème autonome', icon: 'ecosysteme', sub: 'Employés, machines, systèmes et Atlas vivent leur vie', zone: 'Hangar vivant',
    render(v) {
      const draw = msg => {
        const s = lire(KEC, { log: [], rel: {}, mode: 'observation', actions: 0 }), pres = EMP().filter(e => H.employes?.present(e)), E = EMP();
        const cx = 170, cy = 150, R = 115, pos = {}; E.forEach((e, i) => { const a = i / E.length * Math.PI * 2 - Math.PI / 2; pos[e[0]] = [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
        const max = Math.max(1, ...Object.values(s.rel));
        const graphe = `<svg viewBox="0 0 340 300" class="eco-svg">${Object.entries(s.rel).map(([k, n]) => { const [a, b] = k.split('|'); if (!pos[a] || !pos[b]) return ''; return `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="${C}" stroke-width="${1 + n / max * 5}" opacity="${.25 + n / max * .6}"/>`; }).join('')}${E.map(e => `<g transform="translate(${pos[e[0]]})"><circle r="17" fill="${e[5]}${pres.includes(e) ? '' : '33'}" stroke="${e[5]}"/><text y="5" text-anchor="middle" font-size="12" font-weight="800" fill="#111">${e[1][0]}</text><text y="31" text-anchor="middle" font-size="9" fill="var(--text)">${esc(e[1].split(' ')[0])}</text></g>`).join('')}</svg>`;
        v.innerHTML = tete('ecosysteme', '🧬 L\'écosystème autonome', 'Les employés virtuels, les machines, les systèmes et Atlas ont leur propre vie : ils travaillent, se déplacent selon leurs horaires, discutent, signalent les problèmes… même quand tu n\'es pas là (le hangar rattrape le temps perdu à ton retour). En mode autonome, ils agissent aussi : le technicien répare les machines en panne, l\'analyste SOC isole les machines compromises.') + bulle(msg) +
          `<div class="card row" style="gap:8px;flex-wrap:wrap"><b>Mode :</b><button class="btn ${s.mode === 'observation' ? 'primary' : ''}" data-mode="observation">👀 Observation (ils signalent, tu décides)</button><button class="btn ${s.mode === 'autonome' ? 'primary' : ''}" data-mode="autonome">🤖 Autonome (ils agissent seuls)</button><span class="hint" style="margin:0">${s.actions} action(s) autonome(s) au total</span></div>
          <div class="eco-wrap"><div class="card"><h3>👥 Qui est où, maintenant</h3><div class="eco-pres">${E.map(e => { const l = H.employes.lieu(e); return `<a class="eco-p ${l ? '' : 'absent'}" ${l ? `href="#${l}"` : ''} style="--c:${e[5]}"><span class="vie-av">${e[1][0]}</span><span><b>${esc(e[1])}</b><small>${esc(e[2])} · ${l ? esc(H.views?.[l]?.title || H.rooms?.[l]?.name || l) : 'pas au hangar'}</small></span></a>`; }).join('')}</div>
              <h3>⚙️ Machines</h3><div class="eco-mach">${(H.maintenance?.MACHINES || []).map(m => { const u = H.maintenance.usure(m[0]); return `<span title="${esc(m[2])} : usure ${u} %" style="--c:${u >= 100 ? '#eb5757' : u >= 80 ? '#f2994a' : '#6fcf7f'}">${m[1]}<i style="width:${u}%"></i></span>`; }).join('')}</div></div>
            <div class="card"><h3>🕸️ Qui parle à qui</h3>${graphe}<p class="hint">Plus le trait est épais, plus ils ont échangé.</p></div></div>
          <div class="card"><h3>📡 Fil de vie du hangar <button class="btn" id="eco-tick" style="float:right">⏩ Avancer d'une minute</button></h3><ul class="cm-fil eco-fil">${s.log.slice(0, 30).map(([t, ic, qui, txt]) => `<li><small>${new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small> ${ic} ${esc(txt)}</li>`).join('') || '<li class="hint">Le hangar se réveille…</li>'}</ul></div>`;
        H.$$('[data-mode]', v).forEach(b => b.onclick = () => { const s2 = lire(KEC, {}); s2.mode = b.dataset.mode; ecrire(KEC, s2); H.journal?.log('ecosysteme', `Écosystème en mode ${b.dataset.mode}`); if (b.dataset.mode === 'autonome') H.journal?.earn('lacher-prise'); draw(['ok', b.dataset.mode === 'autonome' ? '🤖 Mode autonome : les employés peuvent désormais réparer les machines et isoler les machines compromises sans te demander.' : '👀 Mode observation : ils signalent, tu décides.']); });
        H.$('#eco-tick', v).onclick = () => { const L = tickEco(true); H.journal?.earn('ecosysteme'); draw(L.length ? null : ['ok', 'Une minute calme.']); };
      };
      draw();
      const t = setInterval(() => { if (location.hash !== '#ecosysteme') return clearInterval(t); if (!v.contains(document.activeElement)) draw(); }, 30000);
    },
  });

  /* ======================= C. LE MULTIVERS CYBER ======================= */
  // univers : [id, nom, emoji, couleur, pitch, zones [[nom, actifs[]]], incidents [[id, titre, actif, contexte, [[choix, [dispo, secu, confiance], explication, bon]]]]]
  const U = [
    ['banque', 'Banque Aurore', '🏦', '#f2c230', 'Une banque de détail : agences, centre de données, salle des marchés et services en ligne.', [['Agences', ['🏧 Distributeurs', '💻 Postes conseillers']], ['Centre de données', ['🗄️ Cœur bancaire', '🔐 Passerelle de virements']], ['Salle des marchés', ['📈 Postes traders']], ['Services en ligne', ['📱 Appli mobile', '🌐 Banque en ligne']]], [
      ['president', '💸 Fraude au président', '🔐 Passerelle de virements', 'Le directeur financier reçoit un courriel « du PDG » : virement urgent et confidentiel de 2,4 M€ vers un compte étranger, avant ce soir.', [['Exécuter : c\'est le PDG', [0, -40, -30], 'C\'est l\'escroquerie classique : urgence, secret, autorité.', 0], ['Rappeler le PDG sur un numéro connu et suivre la double validation', [0, 15, 10], 'La vérification par un second canal déjoue la fraude au président.', 1], ['Répondre au courriel pour demander confirmation', [0, -20, -10], 'On répond… à l\'escroc.', 0]]],
      ['gab', '🏧 Distributeur piraté', '🏧 Distributeurs', 'Un distributeur d\'agence crache ses billets : un boîtier inconnu est branché à l\'intérieur.', [['Le remettre en service après avoir retiré le boîtier', [5, -20, -10], 'Sans analyse, d\'autres distributeurs peuvent être touchés.', 0], ['Le mettre hors service, préserver le boîtier comme preuve et vérifier les autres distributeurs', [-5, 20, 10], 'On contient, on enquête et on cherche l\'étendue.', 1], ['Couper tout le réseau des agences', [-35, 5, -15], 'Mesure disproportionnée : les clients sont privés de service partout.', 0]]],
      ['ddos', '🌊 Banque en ligne saturée', '🌐 Banque en ligne', 'Un flot de requêtes rend la banque en ligne inaccessible depuis 20 minutes.', [['Activer la protection anti-DDoS de l\'opérateur et informer les clients', [20, 10, 10], 'On filtre en amont et on communique.', 1], ['Redémarrer les serveurs en boucle', [-10, 0, -5], 'Le trafic revient aussitôt.', 0], ['Attendre que ça passe', [-20, 0, -15], 'L\'attaque peut durer des jours.', 0]]],
      ['fuite', '📤 Base clients exposée', '🗄️ Cœur bancaire', 'Un chercheur signale qu\'une sauvegarde de la base clients est accessible publiquement sur un stockage cloud.', [['Fermer l\'accès, mesurer l\'exposition, notifier la CNIL sous 72 h et informer les clients concernés', [0, 20, 15], 'Contenir, évaluer, notifier : c\'est ce que demande le RGPD.', 1], ['Fermer l\'accès sans rien dire', [0, 5, -30], 'Ne pas notifier une violation est une faute grave.', 0], ['Menacer le chercheur de poursuites', [0, -5, -30], 'Il a signalé de bonne foi ; le menacer détruit la confiance.', 0]]],
    ]],
    ['hopital', 'CHU Saint-Lumen', '🏥', '#56ccf2', 'Un hôpital : urgences, bloc opératoire, imagerie et administration.', [['Urgences', ['🩺 Dossier patient', '🖥️ Postes d\'accueil']], ['Bloc opératoire', ['💉 Pompes connectées']], ['Imagerie', ['🩻 Serveur d\'images']], ['Administration', ['📧 Messagerie', '💾 Sauvegardes']]], [
      ['ransom', '🔒 Rançongiciel aux urgences', '🩺 Dossier patient', 'Les postes des urgences affichent une demande de rançon ; le dossier patient est inaccessible.', [['Passer en mode dégradé papier, isoler les postes et restaurer depuis les sauvegardes hors ligne', [10, 20, 15], 'Les soins continuent sur papier pendant que l\'IT reconstruit.', 1], ['Payer pour gagner du temps', [5, -20, -20], 'Rien ne garantit la clé, et on finance les attaquants.', 0], ['Redémarrer tous les postes', [-10, -15, -5], 'On peut propager l\'infection et détruire des preuves.', 0]]],
      ['pompe', '💉 Pompe connectée vulnérable', '💉 Pompes connectées', 'Le fabricant publie une alerte : ses pompes à perfusion acceptent des commandes réseau sans authentification.', [['Isoler les pompes dans un réseau biomédical séparé et appliquer le correctif du fabricant', [0, 20, 10], 'Segmentation et correctif : la bonne réponse pour des équipements médicaux.', 1], ['Débrancher toutes les pompes', [-40, 5, -20], 'Les patients en ont besoin : mesure dangereuse.', 0], ['Attendre, aucune attaque n\'est connue', [0, -20, -5], 'Une faille publique sera exploitée tôt ou tard.', 0]]],
      ['telephone', '📞 Faux médecin au téléphone', '🖥️ Postes d\'accueil', 'Un « médecin » appelle l\'accueil et demande en urgence le dossier d\'une personnalité hospitalisée.', [['Vérifier son identité par l\'annuaire interne et rappeler le service', [0, 15, 10], 'Ingénierie sociale déjouée par une vérification simple.', 1], ['Lire le dossier au téléphone, c\'est urgent', [0, -25, -25], 'Violation du secret médical.', 0], ['Raccrocher sans rien noter', [0, 0, -5], 'Il faut signaler la tentative au responsable sécurité.', 0]]],
      ['pacs', '🩻 Serveur d\'images en panne', '🩻 Serveur d\'images', 'Le serveur d\'imagerie ne répond plus : les radiologues ne voient plus les examens.', [['Basculer sur le serveur de secours et prévenir les services', [20, 0, 10], 'Le plan de continuité sert exactement à ça.', 1], ['Attendre le retour du serveur', [-20, 0, -10], 'Les examens urgents ne peuvent pas attendre.', 0], ['Envoyer les images par messagerie personnelle', [10, -25, -15], 'Fuite de données de santé.', 0]]],
    ]],
    ['aeroport', 'Aéroport de Valmer', '✈️', '#bb6bd9', 'Un aéroport régional : terminal, tri des bagages, affichage et Wi-Fi passagers.', [['Terminal', ['📺 Écrans d\'information', '🎫 Bornes d\'enregistrement']], ['Bagages', ['🧳 Tri automatisé']], ['Réseau passagers', ['📶 Wi-Fi public']], ['Navigation', ['🛰️ Aides à l\'approche']]], [
      ['ecrans', '📺 Écrans détournés', '📺 Écrans d\'information', 'Les écrans du hall affichent un message de propagande au lieu des vols.', [['Couper la diffusion, afficher le contenu de secours et analyser le serveur d\'affichage', [10, 15, 10], 'On rétablit l\'information des passagers et on enquête.', 1], ['Laisser les écrans tels quels', [0, -10, -25], 'Les passagers sont perdus et inquiets.', 0], ['Éteindre tous les systèmes du terminal', [-30, 5, -10], 'Disproportionné : l\'enregistrement s\'arrête aussi.', 0]]],
      ['bagages', '🧳 Tri des bagages bloqué', '🧳 Tri automatisé', 'Un logiciel malveillant bloque les automates du tri des bagages.', [['Passer en tri manuel, isoler le réseau des automates et restaurer leur programme', [15, 15, 5], 'Continuité manuelle et assainissement.', 1], ['Redémarrer les automates en continu', [-10, -10, -5], 'Le malware reste en place.', 0], ['Annuler tous les vols', [-40, 0, -25], 'Bien trop radical.', 0]]],
      ['wifi', '📶 Faux Wi-Fi « Valmer_Free »', '📶 Wi-Fi public', 'Un point d\'accès pirate imite le Wi-Fi de l\'aéroport et intercepte les connexions des voyageurs.', [['Localiser et neutraliser le point d\'accès pirate, prévenir les voyageurs du vrai nom du réseau', [0, 20, 10], 'Détection d\'un « jumeau maléfique » et information du public.', 1], ['Couper le vrai Wi-Fi', [-15, 0, -10], 'Les voyageurs iront… sur le faux.', 0], ['Ignorer, ce n\'est pas notre réseau', [0, -15, -15], 'La réputation de l\'aéroport est en jeu.', 0]]],
      ['gnss', '🛰️ Brouillage du positionnement satellite', '🛰️ Aides à l\'approche', 'Des pilotes signalent la perte du positionnement satellite en approche.', [['Basculer sur les aides au sol (ILS), émettre un avis aux navigants et signaler le brouillage', [10, 15, 10], 'Moyens indépendants du satellite et information de tous.', 1], ['Fermer l\'aéroport définitivement', [-40, 5, -20], 'Disproportionné.', 0], ['Ne rien changer', [0, -25, -15], 'Risque pour la sécurité des vols.', 0]]],
    ]],
    ['administration', 'Préfecture de Lornac', '🏛️', '#6fcf7f', 'Une administration : accueil, téléservices, messagerie et archives.', [['Accueil', ['🖥️ Postes agents']], ['Téléservices', ['🌐 Portail citoyen']], ['Messagerie', ['📧 Courriels des agents']], ['Archives', ['🗃️ Dossiers numérisés']]], [
      ['defacement', '🖌️ Portail défiguré', '🌐 Portail citoyen', 'La page d\'accueil du portail citoyen a été remplacée par un message d\'un groupe militant.', [['Restaurer une version saine, corriger le CMS et changer les accès d\'administration', [15, 20, 10], 'Restaurer, corriger la cause, changer les secrets.', 1], ['Juste remettre l\'ancienne page', [10, -15, 0], 'La faille reste ouverte.', 0], ['Supprimer le site', [-30, 0, -15], 'Les usagers sont privés de service.', 0]]],
      ['phishing', '🎣 Hameçonnage des agents', '📧 Courriels des agents', 'Cinquante agents ont reçu un faux courriel « mise à jour de votre messagerie ».', [['Bloquer l\'expéditeur, purger les boîtes, réinitialiser les comptes piégés et prévenir les agents', [0, 20, 10], 'Réponse complète à une campagne d\'hameçonnage.', 1], ['Ne rien faire, les agents sont prudents', [0, -20, -5], 'Il suffit d\'un clic.', 0], ['Couper la messagerie une semaine', [-30, 5, -15], 'Disproportionné.', 0]]],
      ['cloud', '☁️ Dossiers partagés sur un cloud personnel', '🗃️ Dossiers numérisés', 'Un agent a partagé des dossiers d\'usagers via un lien public sur son stockage personnel.', [['Révoquer le partage, évaluer la fuite, notifier si nécessaire et proposer un outil de partage interne', [0, 20, 10], 'Contenir, évaluer et offrir une alternative sûre.', 1], ['Sanctionner l\'agent et en rester là', [0, 0, -10], 'La fuite n\'est pas traitée.', 0], ['Ignorer', [0, -20, -20], 'Violation de données personnelles.', 0]]],
      ['compte', '👥 Compte administrateur partagé', '🖥️ Postes agents', 'L\'audit révèle que six techniciens utilisent le même compte administrateur, avec un mot de passe inchangé depuis 2019.', [['Créer des comptes nominatifs, activer l\'authentification multifacteur et changer le mot de passe', [0, 25, 10], 'Traçabilité et moindre privilège.', 1], ['Changer seulement le mot de passe', [0, 5, 0], 'On ne sait toujours pas qui fait quoi.', 0], ['Garder le compte, c\'est pratique', [0, -15, -5], 'Aucune traçabilité.', 0]]],
    ]],
    ['usine', 'Usine Ferrand', '🏭', '#f2994a', 'Une usine : bureautique, supervision SCADA, automates et logistique.', [['Bureautique', ['💻 Postes', '📧 Messagerie']], ['Supervision', ['🖥️ Supervision SCADA', '🎛️ Écrans opérateurs']], ['Production', ['⚙️ Automates']], ['Logistique', ['🚚 Quais']]], [
      ['automate', '⚙️ Commandes inconnues', '⚙️ Automates', 'Un automate de la ligne 2 reçoit des ordres qui ne viennent pas de la supervision.', [['Mettre la ligne en arrêt sûr, isoler l\'automate et analyser le trafic', [-10, 25, 10], 'En industrie, la sécurité des personnes d\'abord, puis l\'enquête.', 1], ['Laisser tourner', [0, -30, -15], 'Risque pour les machines et les personnes.', 0], ['Redémarrer l\'automate et continuer', [5, -15, -5], 'La source des ordres reste active.', 0]]],
      ['usb', '💾 Clé USB d\'un prestataire', '🎛️ Écrans opérateurs', 'Un prestataire veut brancher sa clé USB sur un écran opérateur pour mettre à jour un programme.', [['Passer la clé sur une station blanche de décontamination avant tout usage', [0, 20, 5], 'Les stations blanches existent pour ça.', 1], ['Le laisser faire, il est pressé', [0, -25, -5], 'Une clé USB a déjà paralysé des usines.', 0], ['Refuser toute mise à jour à jamais', [-15, 5, -10], 'Les correctifs sont nécessaires.', 0]]],
      ['itot', '🔗 Rançongiciel côté bureautique', '🖥️ Supervision SCADA', 'Un rançongiciel chiffre les postes de bureautique ; la supervision industrielle est sur le même réseau.', [['Couper immédiatement les liens entre bureautique et industriel, puis traiter la bureautique', [-5, 25, 10], 'Séparer les réseaux IT et OT protège la production.', 1], ['Laisser les liens ouverts pour garder les rapports de production', [0, -30, -10], 'La production risque d\'être chiffrée aussi.', 0], ['Arrêter toute l\'usine sans analyse', [-30, 5, -10], 'Trop tôt, trop large.', 0]]],
      ['defaut', '🔑 Mot de passe par défaut', '🖥️ Supervision SCADA', 'La supervision est accessible avec l\'identifiant « admin / admin ».', [['Changer les mots de passe, restreindre l\'accès réseau et journaliser les connexions', [0, 25, 5], 'Les identifiants par défaut sont une porte ouverte.', 1], ['Ne rien changer, le réseau est interne', [0, -20, -5], 'L\'intérieur n\'est pas une protection.', 0], ['Coller le mot de passe sur l\'écran', [0, -25, -10], 'Non.', 0]]],
    ]],
    ['militaire', 'Base Orion (fictive)', '🎖️', '#8fbf6f', 'Une base militaire fictive, côté informatique de défense : réseau classifié, bureautique, communications et logistique.', [['Réseau classifié', ['🔒 Postes isolés']], ['Bureautique', ['💻 Postes', '📧 Messagerie']], ['Communications', ['📡 Liaisons chiffrées']], ['Logistique', ['📦 Gestion des stocks']]], [
      ['spear', '🎯 Courriel très ciblé', '📧 Messagerie', 'Un officier reçoit un courriel parfaitement rédigé, avec son nom, son unité et une pièce jointe « planning des permissions ».', [['Ne pas ouvrir, signaler à la cellule cyber qui analyse la pièce jointe en environnement isolé', [0, 25, 10], 'L\'hameçonnage ciblé se signale et s\'analyse.', 1], ['Ouvrir, ça a l\'air officiel', [0, -30, -10], 'C\'est le but de l\'attaquant.', 0], ['Le transférer à toute l\'unité pour avis', [0, -20, -5], 'On multiplie les victimes potentielles.', 0]]],
      ['usb', '💾 Clé trouvée sur le parking', '🔒 Postes isolés', 'Une clé USB marquée « confidentiel » est trouvée sur le parking de la base.', [['Ne pas la brancher et la remettre à la sécurité', [0, 25, 10], 'Une clé « oubliée » est un appât classique pour franchir l\'isolation.', 1], ['La brancher sur un poste isolé pour voir à qui elle est', [0, -35, -10], 'C\'est précisément ce que l\'attaquant espère.', 0], ['La jeter', [0, 0, 0], 'Mieux vaut la remettre pour analyse.', 0]]],
      ['sport', '🏃 Application sportive trop bavarde', '📡 Liaisons chiffrées', 'Une carte publique d\'application de course à pied révèle les parcours de joggeurs… à l\'intérieur de la base.', [['Faire régler la confidentialité des applications et encadrer les objets connectés sur la base', [0, 20, 10], 'Un vrai cas de 2018 : les traces publiques révèlent des lieux sensibles.', 1], ['Interdire le sport', [0, 0, -20], 'Ce n\'est pas le sport, c\'est le partage public.', 0], ['Ignorer, ce n\'est qu\'une carte', [0, -20, -10], 'Les données de localisation sont sensibles.', 0]]],
      ['reseaux', '📸 Photos sur les réseaux sociaux', '💻 Postes', 'Une recrue publie des photos d\'un bureau où l\'on voit des écrans et des documents.', [['Faire retirer les photos, évaluer ce qui est visible et sensibiliser l\'unité', [0, 15, 10], 'Contenir et former plutôt que seulement punir.', 1], ['Laisser, personne ne regarde', [0, -20, -10], 'L\'OSINT adverse regarde.', 0], ['Fermer tous les comptes de l\'unité', [0, 5, -15], 'Disproportionné.', 0]]],
    ]],
  ];
  const KMV = 'h51-multivers';
  const etatU = (s, id) => s.u[id] ||= { ind: [100, 100, 100], rep: {} };
  H.view('multivers', {
    title: 'Le multivers cyber', icon: 'multivers', sub: 'Six univers de simulation', zone: 'Hangar vivant',
    render(v) {
      const draw = msg => {
        const s = lire(KMV, { u: {}, actif: null }), u = U.find(x => x[0] === s.actif);
        if (!u) {
          v.innerHTML = tete('multivers', '🌀 Le multivers cyber', 'Six portails, six univers de simulation : une banque, un hôpital, un aéroport, une administration, une usine et une base militaire fictive. Chacun a ses propres infrastructures, ses incidents et ses trois jauges (disponibilité, sécurité, confiance). Franchis un portail.', '#ff4fd8') + bulle(msg) +
            `<div class="mv-portails">${U.map(([id, nom, em, c, pitch, , I]) => { const e = s.u[id], fait = e ? I.filter(x => e.rep[x[0]] != null).length : 0, moy = e ? Math.round(e.ind.reduce((a, x) => a + x, 0) / 3) : 100; return `<button class="mv-porte" data-u="${id}" style="--c:${c}"><span class="mv-anneau"></span><span class="mv-em">${em}</span><b>${nom}</b><small>${pitch}</small><em>${fait}/${I.length} incidents · santé ${moy}</em></button>`; }).join('')}</div>`;
          H.$$('[data-u]', v).forEach(b => b.onclick = () => { const s2 = lire(KMV, { u: {} }); s2.actif = b.dataset.u; ecrire(KMV, s2); v.classList.add('mv-saut'); setTimeout(() => { v.classList.remove('mv-saut'); draw(); }, 650); H.journal?.log('multivers', `Multivers : passage dans « ${U.find(x => x[0] === b.dataset.u)[1]} »`); H.journal?.earn('voyageur'); });
          return;
        }
        const [id, nom, em, c, pitch, Z, I] = u, e = etatU(s, id), cible = I.filter(x => e.rep[x[0]] == null || !x[4][e.rep[x[0]]][3]).map(x => x[2]);
        const noms = ['Disponibilité', 'Sécurité', 'Confiance'], moy = Math.round(e.ind.reduce((a, x) => a + x, 0) / 3);
        v.innerHTML = tete('multivers', `${em} ${nom}`, pitch + ' Chaque décision fait bouger les trois jauges de l\'univers.', c) + bulle(msg) +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="mv-retour">🌀 Retour aux portails</button>${U.filter(x => x[0] !== id).map(x => `<button class="btn" data-saut="${x[0]}" title="${x[1]}">${x[2]}</button>`).join('')}<button class="btn" id="mv-rz" style="margin-left:auto">↺ Rejouer cet univers</button></div>
          <div class="stats">${e.ind.map((x, i) => `<div class="stat"><b style="color:${coul(x)}">${x}</b><span>${noms[i]}</span></div>`).join('')}<div class="stat"><b style="color:${coul(moy)}">${moy}</b><span>santé de l'univers</span></div></div>
          <div class="card"><h3>🏗️ Infrastructures</h3><div class="mv-infra" style="--c:${c}">${Z.map(([z, A]) => `<div class="mv-zone"><b>${z}</b>${A.map(a => `<span class="${cible.includes(a) ? 'touche' : ''}">${a}</span>`).join('')}</div>`).join('')}</div><p class="hint">En rouge : les actifs touchés par un incident non résolu.</p></div>
          <div class="card"><h3>🚨 Incidents de l'univers</h3><p class="hint">15 € par bonne décision, la première fois.</p><div class="ins-dec">${I.map(([iid, t, actif, ctx, CH]) => { const r = e.rep[iid]; return `<div class="ins-op ${r != null ? (CH[r][3] ? 'ok' : 'ko') : ''}"><h4>${t} <small class="hint">· ${actif}</small></h4><p>${ctx}</p><div class="ins-ch">${CH.map(([cc, d, , b], j) => `<button class="btn ${r != null ? (b ? 'bon' : r === j ? 'faux' : '') : ''}" data-ch="${iid}:${j}" ${r != null ? 'disabled' : ''}>${esc(cc)}</button>`).join('')}</div>${r != null ? `<p class="hint">${CH[r][3] ? '✔' : '✘'} ${CH[r][2]} <i>(${CH[r][1].map((d, k) => `${noms[k]} ${d >= 0 ? '+' : ''}${d}`).join(', ')})</i></p>` : ''}</div>`; }).join('')}</div></div>`;
        H.$('#mv-retour', v).onclick = () => { const s2 = lire(KMV, { u: {} }); s2.actif = null; ecrire(KMV, s2); draw(); };
        H.$$('[data-saut]', v).forEach(b => b.onclick = () => { const s2 = lire(KMV, { u: {} }); s2.actif = b.dataset.saut; ecrire(KMV, s2); v.classList.add('mv-saut'); setTimeout(() => { v.classList.remove('mv-saut'); draw(); }, 650); });
        H.$('#mv-rz', v).onclick = () => { const s2 = lire(KMV, { u: {} }); delete s2.u[id]; ecrire(KMV, s2); draw(); };
        H.$$('[data-ch]', v).forEach(b => b.onclick = () => {
          const [iid, j] = b.dataset.ch.split(':'), s2 = lire(KMV, { u: {} }), e2 = etatU(s2, id), inc = I.find(x => x[0] === iid), ch = inc[4][+j];
          if (e2.rep[iid] != null) return; e2.rep[iid] = +j; e2.ind = e2.ind.map((x, k) => Math.max(0, Math.min(100, x + ch[1][k]))); ecrire(KMV, s2);
          if (ch[3]) gagner(`mv-${id}-${iid}`, 15);
          H.journal?.log('multivers', `${nom} : ${inc[1].replace(/^\S+\s/, '')} (${ch[3] ? 'bonne décision' : 'mauvaise décision'})`);
          const tous = I.every(x => e2.rep[x[0]] != null);
          if (tous && Math.round(e2.ind.reduce((a, x) => a + x, 0) / 3) >= 70) { H.journal?.earn('univers-stabilise'); if (U.every(x => { const ee = s2.u[x[0]]; return ee && x[6].every(y => ee.rep[y[0]] != null); })) H.journal?.earn('gardien-multivers'); }
          draw(ch[3] ? ['ok', '✔ Bonne décision.'] : ['faute', '✘ Ce choix a des conséquences…']);
        });
      };
      draw();
    },
  });
})();
