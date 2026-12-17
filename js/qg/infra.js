// Infrastructure du hangar : serveurs, refroidissement, énergie et supervision technique.
// Le modèle est déterministe dans le temps (même état pour tous à une même heure), modifié par tes réglages.
(() => {
  const KEY = 'h51-infra';
  const VIDE = () => ({ arretes: {}, maint: {}, migre: {}, reboot: {}, consigne: 22, ventil: 'auto', crac: {}, invest: {} });
  const load = () => { try { return { ...VIDE(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return VIDE(); } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const PAS = 5 * 60e3;
  const bruit = (t, k) => { let x = (Math.floor(t / PAS) * 2654435761 + k * 97) >>> 0; x ^= x >>> 13; x = (x * 1274126177) >>> 0; return (x >>> 8) / 16777216; };

  // [id, nom, rôle, baie, cœurs, RAM Go, charge de base %]
  const SERVEURS = [
    ['web01', 'web01', 'Serveur web public', 'A1', 16, 64, 45], ['web02', 'web02', 'Serveur web public (secours)', 'A1', 16, 64, 30],
    ['db01', 'db01', 'Base de données clients', 'A2', 32, 256, 55], ['db02', 'db02', 'Réplique de la base', 'A2', 32, 256, 35],
    ['mail01', 'mail01', 'Messagerie', 'A3', 8, 32, 25], ['ad01', 'dc01', 'Contrôleur de domaine', 'A3', 8, 32, 20],
    ['siem01', 'siem01', 'SIEM du SOC', 'B1', 48, 384, 65], ['backup01', 'backup01', 'Sauvegardes', 'B1', 16, 128, 30],
    ['lab01', 'lab01', 'Laboratoires (VM)', 'B2', 64, 512, 50], ['ci01', 'ci01', 'Intégration continue', 'B2', 32, 128, 40],
    ['files01', 'srv-files', 'Serveur de fichiers', 'B3', 8, 64, 30], ['cam01', 'nvr01', 'Enregistreur des caméras', 'B3', 8, 32, 35],
  ];
  const CRAC = [['crac1', 'Clim A', ['A1', 'A2']], ['crac2', 'Clim B', ['A3', 'B1']], ['crac3', 'Clim C', ['B2', 'B3']]];

  const climHS = (s, id) => !!s.crac[id] || (id === 'crac2' && H.maintenance?.enPanne('clim'));
  function serveur(id, t = Date.now(), s = load()) {
    const S = SERVEURS.find(x => x[0] === id), h = new Date(t).getHours() + new Date(t).getMinutes() / 60;
    if (s.arretes[id]) return { id, S, etat: 'arrete', charge: 0, temp: 20, uptime: 0 };
    const jour = Math.sin((h - 8) / 24 * 2 * Math.PI) * 15, reb = s.reboot[id] && t - s.reboot[id] < 10 * 60e3 ? -20 : 0;
    let charge = Math.max(3, Math.min(100, S[6] + jour + (bruit(t, id.length * 7 + id.charCodeAt(0)) - .5) * 18 - (s.migre[id] ? 25 : 0) + reb + (s.invest.serveur ? -8 : 0)));
    const crac = CRAC.find(c => c[2].includes(S[3])), hs = climHS(s, crac[0]);
    let temp = s.consigne + 6 + charge * .22 + (hs ? 14 : 0) + (s.ventil === 'eco' ? 3 : s.ventil === 'max' ? -2 : 0) - (s.invest.clim ? 3 : 0);
    temp = Math.round(temp * 10) / 10; charge = Math.round(charge);
    const etat = s.maint[id] ? 'maintenance' : temp >= 55 ? 'critique' : temp >= 45 || charge >= 90 ? 'alerte' : 'ok';
    const up = s.reboot[id] ? Math.floor((t - s.reboot[id]) / 3600e3) : 300 + (id.length * 37) % 200;
    return { id, S, etat, charge, temp, uptime: up, crac: crac[0] };
  }
  const historique = (id, n = 24) => Array.from({ length: n }, (_, k) => serveur(id, Date.now() - (n - 1 - k) * PAS));
  function energie(t = Date.now(), s = load()) {
    const it = SERVEURS.reduce((a, [id]) => { const x = serveur(id, t, s); return a + (x.etat === 'arrete' ? 0 : .15 + x.charge / 100 * .45); }, 0);
    const clim = CRAC.filter(c => !climHS(s, c[0])).length * (s.ventil === 'eco' ? 1.1 : s.ventil === 'max' ? 2.2 : 1.6) * (1 + (24 - s.consigne) * .06);
    const autres = 3.5 + (new Date(t).getHours() >= 8 && new Date(t).getHours() < 19 ? 2.5 : .8);
    const total = it + clim + autres;
    return { it: +it.toFixed(2), clim: +clim.toFixed(2), autres: +autres.toFixed(2), total: +total.toFixed(2), pue: +(total / Math.max(.1, it)).toFixed(2) };
  }
  const alertes = () => SERVEURS.map(([id]) => serveur(id)).filter(x => x.etat === 'alerte' || x.etat === 'critique');
  H.infra = { SERVEURS, CRAC, serveur, historique, energie, alertes, load, save, climHS };

  const spark = (vals, max, coul, w = 160, h = 34) => { const p = vals.map((v, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - v / max * h).toFixed(1)}`).join(' '); return `<svg class="sp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline points="${p}" fill="none" stroke="${coul}" stroke-width="1.8"/></svg>`; };
  const COUL = { ok: '#6fcf7f', alerte: '#f2994a', critique: '#eb5757', arrete: '#6b7280', maintenance: '#56ccf2' };
  const LIB = { ok: 'OK', alerte: 'Alerte', critique: 'Critique', arrete: 'Arrêté', maintenance: 'Maintenance' };
  const tete = (z, c, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${c}">${z}</div><h1>${t}</h1><p>${p}</p></div>${H.banner(location.hash.slice(1), c)}</div>`;

  /* ---------- gestion des serveurs ---------- */
  let choisi = null;
  H.view('serveurs-gestion', {
    title: 'Gestion des serveurs', icon: 'serveurs-gestion', sub: 'État, charge, température, historique', zone: 'Infrastructure',
    render(v) {
      const draw = msg => {
        const s = load(), L = SERVEURS.map(([id]) => serveur(id)), sel = choisi ? serveur(choisi) : null;
        v.innerHTML = tete('🏗️ Infrastructure', '#56ccf2', 'Gestion des serveurs', 'Les douze serveurs du data center, en temps réel : charge, température, état et historique des deux dernières heures. Tu peux les redémarrer, alléger leur charge, les passer en maintenance ou les arrêter.') +
          `<div class="stats"><div class="stat"><b>${L.filter(x => x.etat === 'ok').length}/${L.length}</b><span>serveurs OK</span></div><div class="stat"><b style="color:${L.some(x => x.etat === 'critique') ? '#eb5757' : 'inherit'}">${L.filter(x => x.etat === 'alerte' || x.etat === 'critique').length}</b><span>en alerte</span></div><div class="stat"><b>${Math.round(L.reduce((a, x) => a + x.charge, 0) / L.length)} %</b><span>charge moyenne</span></div><div class="stat"><b>${Math.max(...L.map(x => x.temp))} °C</b><span>température maxi</span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="sv-grille">${L.map(x => `<button class="card sv-c" data-sv="${x.id}" style="--c:${COUL[x.etat]}"><div class="sv-tete"><b>${x.S[1]}</b><span>${LIB[x.etat]}</span></div><small>${x.S[2]} · baie ${x.S[3]}</small><div class="sv-m"><span>CPU ${x.charge} %</span><span>${x.temp} °C</span></div>${spark(historique(x.id).map(h => h.charge), 100, COUL[x.etat])}</button>`).join('')}</div>
          ${sel ? `<div class="card sv-detail"><h3>🖥️ ${sel.S[1]} · ${sel.S[2]}</h3><table class="sc-tab"><tr><td>Baie</td><td>${sel.S[3]} (refroidie par ${CRAC.find(c => c[0] === sel.crac)?.[1] || '—'})</td></tr><tr><td>Capacité</td><td>${sel.S[4]} cœurs · ${sel.S[5]} Go de RAM</td></tr><tr><td>Charge CPU</td><td>${sel.charge} %</td></tr><tr><td>Température</td><td>${sel.temp} °C</td></tr><tr><td>Allumé depuis</td><td>${sel.uptime} h</td></tr><tr><td>État</td><td><b style="color:${COUL[sel.etat]}">${LIB[sel.etat]}</b></td></tr></table>
            <h4>Historique (2 dernières heures)</h4><div class="sv-histo"><div><small>Charge %</small>${spark(historique(sel.id).map(h => h.charge), 100, '#56ccf2', 300, 50)}</div><div><small>Température °C</small>${spark(historique(sel.id).map(h => h.temp), 70, '#f2994a', 300, 50)}</div></div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn" data-a="reboot">🔄 Redémarrer</button><button class="btn" data-a="migre">${s.migre[sel.id] ? '↩️ Rendre la charge' : '⇄ Migrer une partie de la charge'}</button><button class="btn" data-a="maint">${s.maint[sel.id] ? '✅ Sortir de maintenance' : '🔧 Mode maintenance'}</button><button class="btn" data-a="stop">${s.arretes[sel.id] ? '▶️ Démarrer' : '⏹️ Arrêter'}</button></div></div>` : '<p class="hint">Clique sur un serveur pour voir son détail et agir dessus.</p>'}`;
        H.$$('[data-sv]', v).forEach(b => b.onclick = () => { choisi = b.dataset.sv; draw(); });
        H.$$('[data-a]', v).forEach(b => b.onclick = () => {
          const s2 = load(), id = choisi, a = b.dataset.a, n = SERVEURS.find(x => x[0] === id)[1]; let m;
          if (a === 'reboot') { s2.reboot[id] = Date.now(); m = `${n} redémarré : la charge baisse quelques minutes.`; }
          if (a === 'migre') { s2.migre[id] = !s2.migre[id]; m = s2.migre[id] ? `Une partie de la charge de ${n} a été migrée vers une autre machine.` : `${n} reprend toute sa charge.`; }
          if (a === 'maint') { s2.maint[id] = !s2.maint[id]; m = s2.maint[id] ? `${n} est en maintenance.` : `${n} est remis en service.`; }
          if (a === 'stop') { if (!s2.arretes[id] && ['ad01', 'db01', 'siem01'].includes(id) && !confirm(`${n} est un serveur critique. L'arrêter quand même ?`)) return; s2.arretes[id] = !s2.arretes[id]; m = s2.arretes[id] ? `${n} est arrêté.` : `${n} redémarre.`; }
          save(s2); H.journal?.log('infra', 'Serveurs : ' + m); H.journal?.earn('admin-serveurs'); draw(['ok', m]);
        });
      };
      draw();
    },
  });

  /* ---------- centre de refroidissement ---------- */
  H.view('refroidissement', {
    title: 'Centre de refroidissement', icon: 'refroidissement', sub: 'Climatisation et surchauffe', zone: 'Infrastructure',
    render(v) {
      const draw = msg => {
        const s = load(), L = SERVEURS.map(([id]) => serveur(id)), e = energie(), baies = [...new Set(SERVEURS.map(x => x[3]))];
        v.innerHTML = tete('🏗️ Infrastructure', '#56ccf2', 'Centre de refroidissement', 'Trois unités de climatisation (CRAC) gardent le data center au frais. Règle la consigne et la ventilation : trop chaud, les serveurs surchauffent ; trop froid, la facture d\'énergie explose. Surveille la carte thermique des baies.') +
          `<div class="grid2"><div class="card"><h3>🌡️ Carte thermique des baies</h3><div class="rf-baies">${baies.map(b => { const S = L.filter(x => x.S[3] === b), t = Math.max(...S.map(x => x.temp)), c = t >= 55 ? '#eb5757' : t >= 45 ? '#f2994a' : t >= 38 ? '#f2c230' : '#56ccf2'; return `<div class="rf-b" style="--c:${c}"><b>Baie ${b}</b><span>${t} °C</span><small>${S.map(x => x.S[1]).join(' · ')}</small></div>`; }).join('')}</div><p class="hint">Allée froide devant les serveurs, allée chaude derrière : les clims aspirent l'air chaud et soufflent l'air froid sous le faux plancher.</p></div>
          <div class="card"><h3>⚙️ Réglages</h3><label>Consigne de température : <b>${s.consigne} °C</b><input type="range" min="18" max="27" value="${s.consigne}" id="rf-c"></label><p class="hint">Les recommandations courantes pour les salles serveurs se situent autour de 18 à 27 °C à l'entrée des machines.</p><div class="row" style="gap:6px;flex-wrap:wrap">${[['eco', '🌿 Éco'], ['auto', '⚖️ Auto'], ['max', '🌀 Maximum']].map(([k, n]) => `<button class="btn ${s.ventil === k ? 'primary' : ''}" data-vt="${k}">${n}</button>`).join('')}</div><table class="sc-tab" style="margin-top:8px"><tr><td>Puissance clim</td><td>${e.clim} kW</td></tr><tr><td>PUE (efficacité)</td><td><b>${e.pue}</b> <small class="hint">plus c'est proche de 1, mieux c'est</small></td></tr></table></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="rf-unites">${CRAC.map(([id, n, b]) => { const hs = climHS(s, id), panneMaint = id === 'crac2' && H.maintenance?.enPanne('clim'); return `<div class="card rf-u ${hs ? 'hs' : ''}"><div class="rf-ventilo ${hs ? '' : 'tourne'} ${s.ventil}">✣</div><b>${n}</b><small>Baies ${b.join(', ')}</small><span>${hs ? '🔴 Hors service' : '🟢 En marche'}</span>${panneMaint ? '<a class="btn" href="#maintenance">🔧 Réparer (maintenance)</a>' : `<button class="btn" data-crac="${id}">${s.crac[id] ? '▶️ Redémarrer' : '⏹️ Arrêter (test)'}</button>`}</div>`; }).join('')}</div>`;
        H.$('#rf-c', v).onchange = e => { const s2 = load(); s2.consigne = +e.target.value; save(s2); H.journal?.log('infra', `Refroidissement : consigne réglée à ${s2.consigne} °C`); H.journal?.earn('frigoriste'); draw(); };
        H.$$('[data-vt]', v).forEach(b => b.onclick = () => { const s2 = load(); s2.ventil = b.dataset.vt; save(s2); draw(); });
        H.$$('[data-crac]', v).forEach(b => b.onclick = () => { const s2 = load(), id = b.dataset.crac; s2.crac[id] = !s2.crac[id]; save(s2); const a = alertes().length; draw([a ? 'faute' : 'ok', s2.crac[id] ? `Unité arrêtée. ${a ? `⚠️ ${a} serveur(s) commencent à chauffer !` : 'Les autres unités compensent pour l\'instant.'}` : 'Unité redémarrée.']); });
      };
      draw();
    },
  });

  /* ---------- centrale énergétique ---------- */
  H.view('centrale', {
    title: 'Centrale énergétique', icon: 'centrale', sub: 'Consommation et pannes', zone: 'Infrastructure',
    render(v) {
      const e = energie(), H24 = Array.from({ length: 48 }, (_, k) => energie(Date.now() - (47 - k) * 30 * 60e3)), max = Math.max(...H24.map(x => x.total)) * 1.15, kwh = H24.reduce((a, x) => a + x.total * .5, 0);
      v.innerHTML = tete('🏗️ Infrastructure', '#f2c230', 'Centrale énergétique', 'Toute la consommation électrique du hangar : informatique, refroidissement et le reste (éclairage, bureaux, ascenseur). Les pannes, les disjoncteurs et le groupe électrogène se gèrent au tableau électrique du sous-sol.') +
        `<div class="stats"><div class="stat"><b>${e.total} kW</b><span>puissance actuelle</span></div><div class="stat"><b>${Math.round(kwh)} kWh</b><span>consommés en 24 h</span></div><div class="stat"><b>${(kwh * .2).toFixed(0)} €</b><span>coût sur 24 h (0,20 €/kWh, fictif)</span></div><div class="stat"><b>${e.pue}</b><span>PUE</span></div></div>
        <div class="grid2"><div class="card"><h3>📈 Consommation sur 24 heures</h3><svg viewBox="0 0 480 160" class="ce-graph">${H24.map((x, i) => { const w = 480 / 48, hIt = x.it / max * 150, hCl = x.clim / max * 150, hAu = x.autres / max * 150; return `<rect x="${i * w + 1}" y="${160 - hIt}" width="${w - 2}" height="${hIt}" fill="#56ccf2"/><rect x="${i * w + 1}" y="${160 - hIt - hCl}" width="${w - 2}" height="${hCl}" fill="#4f7fe0"/><rect x="${i * w + 1}" y="${160 - hIt - hCl - hAu}" width="${w - 2}" height="${hAu}" fill="#f2c230"/>`; }).join('')}</svg><div class="ce-leg"><span style="--c:#56ccf2">Informatique</span><span style="--c:#4f7fe0">Refroidissement</span><span style="--c:#f2c230">Autres</span></div></div>
        <div class="card"><h3>⚡ Répartition actuelle</h3>${[['Informatique (serveurs)', e.it, '#56ccf2'], ['Refroidissement', e.clim, '#4f7fe0'], ['Éclairage, bureaux, ascenseur', e.autres, '#f2c230']].map(([n, x, c]) => `<div class="ba-dom"><span>${n}</span><div class="meter"><i style="width:${x / e.total * 100}%;background:${c}"></i></div><b>${x}</b></div>`).join('')}
        <h4>Sources et pannes</h4><p>${H.electricite?.disjonctes().length ? `💥 Disjoncteur déclenché : ${H.electricite.disjonctes().join(', ')}.` : '✅ Tous les circuits sont sous tension.'} ${H.soussol?.active() ? '⚠️ Réseau instable : le groupe électrogène doit prendre le relais.' : ''}</p><a class="btn primary" href="#electricite">Aller au tableau électrique →</a>
        <p class="hint">Le PUE (Power Usage Effectiveness) divise l'énergie totale par celle des serveurs : un PUE de 2 signifie qu'on dépense autant à refroidir et éclairer qu'à calculer.</p></div></div>`;
    },
  });

  /* ---------- supervision technique ---------- */
  H.view('supervision', {
    title: 'Supervision technique', icon: 'supervision', sub: 'Tableau de bord de toutes les installations', zone: 'Infrastructure',
    render(v) {
      let t = 0;
      const draw = () => {
        const L = SERVEURS.map(([id]) => serveur(id)), e = energie(), inc = H.incidents?.ouverts() || [], stockBas = H.entrepot?.bas() || [], fin = H.finances?.resume();
        const tuiles = [
          ['🖥️ Serveurs', `${L.filter(x => x.etat === 'ok').length}/${L.length} OK`, L.some(x => x.etat === 'critique') ? 'rouge' : L.some(x => x.etat === 'alerte') ? 'orange' : 'vert', 'serveurs-gestion', spark(historique('siem01').map(h => h.charge), 100, '#56ccf2')],
          ['❄️ Refroidissement', `${Math.max(...L.map(x => x.temp))} °C maxi`, Math.max(...L.map(x => x.temp)) >= 55 ? 'rouge' : Math.max(...L.map(x => x.temp)) >= 45 ? 'orange' : 'vert', 'refroidissement', spark(historique('siem01').map(h => h.temp), 70, '#f2994a')],
          ['⚡ Énergie', `${e.total} kW · PUE ${e.pue}`, H.electricite?.disjonctes().length || H.soussol?.active() ? 'orange' : 'vert', 'centrale', spark(Array.from({ length: 24 }, (_, k) => energie(Date.now() - (23 - k) * PAS).total), e.total * 1.5, '#f2c230')],
          ['🚨 Incidents', `${inc.length} ouvert(s)`, inc.some(i => i.prio === 'P1') ? 'rouge' : inc.length ? 'orange' : 'vert', 'incidents', ''],
          ['🔧 Maintenance', `${H.maintenance?.pannes().length || 0} panne(s)`, H.maintenance?.pannes().length ? 'rouge' : 'vert', 'maintenance', ''],
          ['📦 Entrepôt', stockBas.length ? `${stockBas.length} stock(s) bas` : 'stocks OK', stockBas.length ? 'orange' : 'vert', 'entrepot', ''],
          ['🪪 Accès', H.securite?.alerte?.() ? 'badge anormal !' : `${H.acces2?.visiteursActifs() || 0} visiteur(s)`, H.securite?.alerte?.() ? 'rouge' : 'vert', 'acces-centre', ''],
          ['💶 Budget', fin ? `${fin.reste.toLocaleString('fr-FR')} € restants` : '—', fin && fin.reste < 0 ? 'rouge' : fin && fin.reste < fin.budget * .15 ? 'orange' : 'vert', 'finances', ''],
          ['📦 Quai', `${H.quai?.waiting() || 0} colis`, (H.quai?.waiting() || 0) > 10 ? 'orange' : 'vert', 'quai', ''],
          ['🛰️ Sous-sol', H.soussol?.active() ? 'panne en cours' : 'OK', H.soussol?.active() ? 'rouge' : 'vert', 'datacenter', ''],
        ];
        v.innerHTML = tete('🏗️ Infrastructure', '#6fcf7f', 'Supervision technique', 'Le mur de supervision : l\'état de toutes les installations en un coup d\'œil, rafraîchi toutes les 10 secondes. Vert = tout va bien, orange = à surveiller, rouge = intervention nécessaire. Clique sur une tuile pour y aller.') +
          `<div class="su-mur">${tuiles.map(([n, val, c, l, sp]) => `<a class="su-t ${c}" href="#${l}"><small>${n}</small><b>${val}</b>${sp}</a>`).join('')}</div><p class="hint">Dernière mise à jour : ${new Date().toLocaleTimeString('fr-FR')}.</p>`;
      };
      draw(); t = setInterval(() => { if (!v.isConnected || H.current !== 'supervision') return clearInterval(t); draw(); }, 10000);
    },
  });
})();
