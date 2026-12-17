// Centre des incidents (numéro, priorité, responsable, statut, historique) et salle de briefing d'Atlas.
// Les incidents sont ouverts automatiquement à partir des anomalies détectées, et marqués résolus quand elles disparaissent.
(() => {
  const KEY = 'h51-incidents';
  const load = () => { try { return { seq: 0, liste: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { seq: 0, liste: [] }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const STATUTS = ['Nouveau', 'En cours', 'Résolu', 'Clos'];
  const PRIO = { P1: ['Critique', '#eb5757'], P2: ['Haute', '#f2994a'], P3: ['Moyenne', '#f2c230'], P4: ['Basse', '#6fcf7f'] };
  const EMPN = id => H.employes?.trouver(id)?.[1] || id;
  // anomalies détectées → [clé, titre, priorité, catégorie, responsable, lieu]
  function detecter() {
    const L = [];
    try {
      const p = H.soussol?.active(); if (p) L.push(['panne-' + p.lieu, `Panne au sous-sol : ${H.soussol.PANNES?.[p.lieu] || p.lieu}`, 'P2', 'Infrastructure', 'karim', p.lieu]);
      if (H.securite?.alerte?.()) L.push(['intrusion', 'Intrusion : badge anormal détecté', 'P1', 'Sécurité', 'ines', 'securite']);
      (H.maintenance?.pannes() || []).forEach(m => L.push(['maint-' + m[0], `Panne matérielle : ${m[2]}`, m[0] === 'clim' || m[0] === 'onduleur' ? 'P2' : 'P3', 'Maintenance', 'karim', 'maintenance']));
      (H.electricite?.disjonctes() || []).forEach(c => L.push(['dj-' + c, `Disjoncteur déclenché : ${c}`, 'P2', 'Énergie', 'karim', 'electricite']));
      (H.infra?.alertes() || []).forEach(x => L.push(['chaud-' + x.id, `${x.etat === 'critique' ? 'Surchauffe critique' : 'Température élevée'} : ${x.S[1]} (${x.temp} °C)`, x.etat === 'critique' ? 'P1' : 'P3', 'Refroidissement', 'lea', 'refroidissement']));
      (H.reseau?.anomalies?.() || []).forEach(a => L.push(a));
      if ((H.quai?.waiting() || 0) >= 15) L.push(['quai', `Quai saturé : ${H.quai.waiting()} colis en attente`, 'P4', 'Logistique', 'tom', 'quai']);
    } catch {}
    return L;
  }
  function synchroniser() {
    const s = load(), A = detecter(), now = Date.now(); let chg = false;
    A.forEach(([cle, titre, prio, cat, resp, lieu]) => {
      if (s.liste.some(i => i.cle === cle && (i.statut === 'Nouveau' || i.statut === 'En cours'))) return;
      s.seq++; s.liste.unshift({ num: `INC-${new Date().getFullYear()}-${String(s.seq).padStart(4, '0')}`, titre, prio, cat, resp, lieu, cle, statut: 'Nouveau', t: now, histo: [[now, 'Incident ouvert automatiquement par la supervision d\'Atlas.'], [now, `Assigné à ${EMPN(resp)}.`]] }); chg = true;
      H.journal?.log('incident', `Incident ouvert : ${titre}`);
    });
    s.liste.forEach(i => { if (i.cle && (i.statut === 'Nouveau' || i.statut === 'En cours') && !A.some(a => a[0] === i.cle)) { i.statut = 'Résolu'; i.histo.push([now, 'La supervision ne détecte plus l\'anomalie : incident marqué résolu.']); chg = true; } });
    if (s.liste.length > 150) s.liste.length = 150;
    if (chg) save(s); return s;
  }
  const ouverts = () => synchroniser().liste.filter(i => i.statut === 'Nouveau' || i.statut === 'En cours');
  H.incidents = { synchroniser, ouverts, load };
  setTimeout(synchroniser, 3000); setInterval(synchroniser, 30000);

  let filtre = 'ouverts', sel = null;
  H.view('incidents', {
    title: 'Centre des incidents', icon: 'incidents', sub: 'Numéro, priorité, responsable, statut', zone: 'Gestion',
    render(v) {
      const draw = msg => {
        const s = synchroniser(), L = s.liste.filter(i => filtre === 'tous' || (filtre === 'ouverts' ? ['Nouveau', 'En cours'].includes(i.statut) : i.statut === filtre)), I = sel ? s.liste.find(i => i.num === sel) : null, E = H.employes?.EMP || [];
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">🏢 Gestion du hangar</div><h1>Centre des incidents</h1><p>Chaque problème du hangar devient un incident avec un numéro, une priorité (P1 critique à P4 basse), un responsable, un statut et un historique. La supervision d'Atlas les ouvre automatiquement ; tu peux aussi en déclarer à la main.</p></div>${H.banner('incidents', '#eb5757')}</div>
          <div class="stats">${Object.entries(PRIO).map(([p, [n, c]]) => `<div class="stat"><b style="color:${c}">${s.liste.filter(i => i.prio === p && ['Nouveau', 'En cours'].includes(i.statut)).length}</b><span>${p} · ${n}</span></div>`).join('')}<div class="stat"><b>${s.liste.length}</b><span>incidents au total</span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="bq-onglets">${[['ouverts', 'Ouverts'], ['Résolu', 'Résolus'], ['Clos', 'Clos'], ['tous', 'Tous']].map(([k, n]) => `<button class="btn ${filtre === k ? 'primary' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
          <div class="card"><div class="in-liste">${L.length ? `<table class="sc-tab"><tr><th>Numéro</th><th>Prio</th><th>Titre</th><th>Responsable</th><th>Statut</th><th>Ouvert</th></tr>${L.slice(0, 40).map(i => `<tr class="in-l ${i.num === sel ? 'sel' : ''}" data-i="${i.num}"><td><code>${i.num}</code></td><td><span class="in-p" style="--c:${PRIO[i.prio][1]}">${i.prio}</span></td><td>${H.esc(i.titre)}</td><td>${EMPN(i.resp)}</td><td>${i.statut}</td><td><small>${new Date(i.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small></td></tr>`).join('')}</table>` : '<p class="hint">Aucun incident dans cette liste. 🎉</p>'}</div></div>
          ${I ? `<div class="card in-detail"><h3><code>${I.num}</code> ${H.esc(I.titre)}</h3><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span class="in-p" style="--c:${PRIO[I.prio][1]}">${I.prio} · ${PRIO[I.prio][0]}</span><span class="tag">${I.cat}</span><label>Responsable <select id="in-r">${E.map(e => `<option value="${e[0]}" ${e[0] === I.resp ? 'selected' : ''}>${e[1]}</option>`).join('')}</select></label><label>Statut <select id="in-s">${STATUTS.map(x => `<option ${x === I.statut ? 'selected' : ''}>${x}</option>`).join('')}</select></label>${I.lieu ? `<a class="btn" href="#${I.lieu}">Aller sur place →</a>` : ''}</div>
            <h4>Historique</h4><ul class="cm-fil">${I.histo.map(([t, x]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(x)}</li>`).join('')}</ul><div class="row" style="gap:6px"><input id="in-c" placeholder="Ajouter un commentaire" style="flex:1"><button class="btn" id="in-cok">Ajouter</button></div></div>` : ''}
          <details class="card"><summary><b>➕ Déclarer un incident</b></summary><div class="ac-form"><input id="in-nt" placeholder="Titre de l'incident"><select id="in-np">${Object.entries(PRIO).map(([p, [n]]) => `<option value="${p}">${p} · ${n}</option>`).join('')}</select><select id="in-nr">${E.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select><button class="btn primary" id="in-new">Ouvrir l'incident</button></div></details>`;
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { filtre = b.dataset.f; draw(); });
        H.$$('[data-i]', v).forEach(r => r.onclick = () => { sel = r.dataset.i; draw(); });
        const maj = (f, txt) => { const s2 = load(), i = s2.liste.find(x => x.num === sel); f(i); i.histo.push([Date.now(), txt(i)]); save(s2); };
        H.$('#in-r', v)?.addEventListener('change', e => { maj(i => i.resp = e.target.value, i => `Réassigné à ${EMPN(i.resp)}.`); draw(); });
        H.$('#in-s', v)?.addEventListener('change', e => { maj(i => i.statut = e.target.value, i => `Statut changé : ${i.statut}.`); if (e.target.value === 'Clos') { H.journal?.log('incident', `Incident clos : ${sel}`); H.journal?.earn('gestionnaire-incidents'); } draw(); });
        H.$('#in-cok', v)?.addEventListener('click', () => { const c = H.$('#in-c', v).value.trim(); if (!c) return; maj(() => {}, () => 'Commentaire : ' + c); draw(); });
        H.$('#in-new', v).onclick = () => { const t = H.$('#in-nt', v).value.trim(); if (!t) return draw(['faute', 'Donne un titre à l\'incident.']); const s2 = load(); s2.seq++; const num = `INC-${new Date().getFullYear()}-${String(s2.seq).padStart(4, '0')}`; s2.liste.unshift({ num, titre: t, prio: H.$('#in-np', v).value, cat: 'Déclaré manuellement', resp: H.$('#in-nr', v).value, statut: 'Nouveau', t: Date.now(), histo: [[Date.now(), 'Incident déclaré manuellement.']] }); save(s2); sel = num; H.journal?.log('incident', `Incident déclaré : ${t}`); draw(['ok', `Incident ${num} ouvert.`]); };
      };
      draw();
    },
  });

  /* ================= SALLE DE BRIEFING ================= */
  const KB = 'h51-briefing';
  function bulletin() {
    const d = new Date(), A = H.atlasCerveau?.anomalies() || [], inc = ouverts(), e = H.infra?.energie(), Ls = (H.infra?.SERVEURS || []).map(([id]) => H.infra.serveur(id)), pres = (H.employes?.EMP || []).filter(x => H.employes.lieu(x));
    const obj = (H.bureauAtlas?.directeur() || []).slice(0, 3).map(r => r[1]);
    const qd = H.quiz?.restantes(); if (qd) obj.push(`Répondre aux ${qd} question(s) du jour à la borne quiz.`);
    if (H.courrier?.nouvelle()) obj.push('Lire la lettre du jour.');
    const q = (H.equipe?.quetes() || []).filter(x => !x.ok)[0]; if (q) obj.push(`Quête de la semaine : ${q.titre} (${q.v}/${q.n}).`);
    const sit = A.length ? `${A.length} anomalie(s) en cours : ${A.map(a => a[2]).join(' ')}` : 'Aucune anomalie : toutes les installations sont nominales.';
    const infra = e ? `Les serveurs tournent à ${Math.round(Ls.reduce((a, x) => a + x.charge, 0) / Ls.length)} % de charge moyenne, température maximale ${Math.max(...Ls.map(x => x.temp))} °C. Consommation : ${e.total} kW.` : '';
    return { d, sit, infra, inc, obj, pres, meteo: H.exterior?.meteo?.() };
  }
  H.view('briefing', {
    title: 'Salle de briefing', icon: 'briefing', sub: 'Le bulletin quotidien d\'Atlas', zone: 'Gestion',
    render(v) {
      const b = bulletin(), s = (() => { try { return JSON.parse(localStorage.getItem(KB) || '{}'); } catch { return {}; } })(), jour = b.d.toDateString();
      const texte = `Briefing du ${b.d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}. Situation : ${b.sit} ${b.infra} Incidents ouverts : ${b.inc.length}. Objectifs prioritaires : ${b.obj.join(' ')}`;
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">🏢 Gestion du hangar</div><h1>Salle de briefing</h1><p>Chaque jour, Atlas présente le bulletin de situation du hangar et les objectifs prioritaires. L'équipe s'installe, les écrans s'allument…</p></div><div class="ba-holo">${H.atlasCerveau?.tete(H.atlasCerveau.humeur(), 100) || ''}<small>Atlas présente</small></div></div>
        <div class="card bf-ecran"><div class="bf-date">📅 ${b.d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${b.d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
          <h3>1. Situation</h3><p>${H.esc(b.sit)}</p><h3>2. Infrastructure</h3><p>${H.esc(b.infra)} Météo : ${H.esc(H.meteoStation?.TYPES?.[b.meteo]?.[1] || b.meteo || '—')}.</p>
          <h3>3. Incidents ouverts (${b.inc.length})</h3>${b.inc.length ? `<ul>${b.inc.slice(0, 6).map(i => `<li><code>${i.num}</code> <b>${i.prio}</b> ${H.esc(i.titre)} · ${EMPN(i.resp)}</li>`).join('')}</ul>` : '<p>Aucun.</p>'}
          <h3>4. Objectifs prioritaires</h3><ol>${b.obj.map(o => `<li>${H.esc(o)}</li>`).join('') || '<li>Continuer l\'exploration du hangar.</li>'}</ol>
          <h3>5. Équipe présente</h3><p>${b.pres.map(e => `${H.employes.avatar(e, 22)} ${e[1].split(' ')[0]}`).join(' · ') || 'Personne pour l\'instant.'}</p></div>
        <div class="row" style="gap:8px"><button class="btn primary" id="bf-lire">🔊 Atlas lit le briefing</button><button class="btn" id="bf-ok">${s[jour] ? '✔ Briefing du jour validé' : '✅ J\'ai pris connaissance du briefing'}</button><a class="btn" href="#incidents">🚨 Centre des incidents</a></div>`;
      H.$('#bf-lire', v).onclick = () => { if (typeof Atlas !== 'undefined' && Atlas.parler) Atlas.parler(texte); else H.toast?.('La synthèse vocale n\'est pas disponible.'); };
      H.$('#bf-ok', v).onclick = () => { const s2 = { ...s, [jour]: Date.now() }; try { localStorage.setItem(KB, JSON.stringify(s2)); } catch {} H.journal?.log('briefing', 'Briefing du jour lu'); H.journal?.earn('briefing'); H.rerender(); };
    },
  });
  H.briefing = { lu: () => { try { return !!JSON.parse(localStorage.getItem(KB) || '{}')[new Date().toDateString()]; } catch { return false; } } };
})();
