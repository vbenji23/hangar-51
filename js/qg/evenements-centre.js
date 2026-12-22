// Centre des événements spéciaux : état des 10 événements, niveau de menace, mode surprises, rejouer.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#ef4444', tete = H.kit.tete('Événements spéciaux', '🚨', C);
  const log = t => H.journal?.log('incident', t);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const J = k => lire(k, {}), evts = () => H.evtSpeciaux?.etat?.() || J('h51-evts'), fini = id => H.evenements2?.estFini?.(id);
  const setEvts = f => { const s = evts(); f(s); ecrire('h51-evts', s); H.evtSpeciaux?.appliquer?.(); };
  const rejouer2 = id => { const r = J('h51-evts-rejeu'); if (J('h51-evts2')[id]) { r[id] = 1; ecrire('h51-evts-rejeu', r); } };

  // [id, emoji, nom, couleur, état() -> 'actif' | 'fini' | 'encours' | 'neuf', détail(), rejouer(), surprise() ou null]
  const EVS = [
    ['code-red', '🚨', 'Code Red', '#ef4444', () => evts().red?.actif ? 'actif' : (J('h51-codered').sessions ? 'fini' : 'neuf'), () => { const h = J('h51-codered'); return h.meilleur ? `meilleur score ${h.meilleur.score}/100 · ${h.sessions} exercice(s)` : ''; }, () => setEvts(s => { s.red = null; }), () => setEvts(s => { s.red = { actif: true, t0: Date.now(), etape: 0, fautes: 0, contenu: null }; })],
    ['blackout', '🔦', 'Blackout Protocol', '#facc15', () => evts().black?.actif ? 'actif' : (J('h51-blackout').fois ? 'fini' : 'neuf'), () => J('h51-blackout').fois ? `réussi ${J('h51-blackout').fois} fois` : '', () => { setEvts(s => { s.black = null; }); ecrire('h51-blackout-ordre', { fait: [] }); }, () => { ecrire('h51-blackout-ordre', { fait: [] }); setEvts(s => { s.black = { actif: true, t0: Date.now(), etape: 0 }; }); }],
    ['transmission', '📡', 'Unknown Transmission', '#38bdf8', () => { const t = J('h51-transmission'); return t.etape >= 4 ? 'fini' : t.etape > 0 ? 'encours' : t.deja ? 'fini' : 'neuf'; }, () => J('h51-transmission').etape >= 4 || J('h51-transmission').deja ? 'source : GENESIS-1' : '', () => ecrire('h51-transmission', { etape: 0, deja: J('h51-transmission').etape >= 4 || !!J('h51-transmission').deja }), null],
    ['ghost-atlas', '👻', 'Ghost in Atlas', '#a855f7', () => { const g = evts().ghost || {}; return g.resolu ? 'fini' : g.vu ? 'actif' : g.deja ? 'fini' : 'neuf'; }, () => '', () => { setEvts(s => { s.ghost = { vu: false, resolu: false, deja: !!(s.ghost?.resolu || s.ghost?.deja) }; }); ecrire('h51-ghost', { etape: 0 }); }, () => { setEvts(s => { s.ghost = { vu: true, resolu: false, deja: !!(s.ghost?.resolu || s.ghost?.deja) }; }); ecrire('h51-ghost', { etape: 0 }); }],
    ['project-eclipse', '🌘', 'Project Eclipse', '#64748b', () => fini('project-eclipse') ? 'fini' : (J('h51-eclipse').etape > 0 ? 'encours' : 'neuf'), () => '', () => { ecrire('h51-eclipse', { etape: 0, ouverts: [] }); rejouer2('project-eclipse'); }, null],
    ['lost-personnel', '🔎', 'Lost Personnel', '#f59e0b', () => fini('lost-personnel') ? 'fini' : (J('h51-lost').etape > 0 ? 'encours' : 'neuf'), () => '', () => { ecrire('h51-lost', { etape: 0 }); rejouer2('lost-personnel'); }, null],
    ['sector-lockdown', '🔒', 'Sector Lockdown', '#fb923c', () => J('h51-lockdown').actif ? 'actif' : fini('sector-lockdown') ? 'fini' : 'neuf', () => '', () => { ecrire('h51-lockdown', { actif: false, etape: 0 }); rejouer2('sector-lockdown'); }, () => { rejouer2('sector-lockdown'); ecrire('h51-lockdown', { actif: true, etape: 0 }); }],
    ['first-contact', '🛸', 'First Contact', '#6366f1', () => fini('first-contact') ? 'fini' : (J('h51-contact').lecon > 0 ? 'encours' : 'neuf'), () => '', () => { ecrire('h51-contact', { lecon: 0, dialogue: 0 }); rejouer2('first-contact'); }, null],
    ['time-anomaly', '⟲', 'Time Anomaly', '#8b5cf6', () => fini('time-anomaly') ? 'fini' : (localStorage.getItem('h51-anomalie') ? 'actif' : 'neuf'), () => '', () => { localStorage.removeItem('h51-anomalie'); rejouer2('time-anomaly'); }, () => { rejouer2('time-anomaly'); ecrire('h51-anomalie', { actif: true, etape: 0, boucles: 0, vus: {} }); }],
    ['final-protocol', '⭐', 'The Final Protocol', '#fbbf24', () => J('h51-final').fait ? 'fini' : 'neuf', () => { const O = H.evenements2?.OBJECTIFS?.() || []; return `${O.filter(o => o[3]).length} / ${O.length} conditions`; }, null, null],
  ];
  const ETAT = { actif: ['🔴', 'EN COURS', 'actif'], encours: ['🟠', 'COMMENCÉ', 'encours'], fini: ['🟢', 'MAÎTRISÉ', 'fini'], neuf: ['⚪', 'JAMAIS DÉCLENCHÉ', 'neuf'] };
  const etat = e => { try { return e[4](); } catch { return 'neuf'; } };
  const menace = () => { const n = EVS.filter(e => etat(e) === 'actif').length; return [['5', 'CALME', '#22c55e'], ['4', 'VIGILANCE', '#84cc16'], ['3', 'ALERTE', '#f59e0b'], ['2', 'CRISE', '#f97316'], ['1', 'MAXIMUM', '#ef4444']][Math.min(4, n)]; };

  /* ---------- mode surprises ---------- */
  const KS = 'h51-surprises', DS = () => ({ on: false, rythme: 1, prochain: 0, compte: 0 });
  const RYTHMES = [[5, 10, 'toutes les 5 à 10 min'], [15, 30, 'toutes les 15 à 30 min'], [45, 75, 'environ toutes les heures']];
  const surp = () => Object.assign(DS(), lire(KS, DS()));
  const planifier = s => { const [a, b] = RYTHMES[s.rythme] || RYTHMES[1]; s.prochain = Date.now() + (a + Math.random() * (b - a)) * 60000; return s; };
  function surprise(force) {
    const dispo = EVS.filter(e => e[7] && etat(e) !== 'actif'); if (!dispo.length) return null;
    const e = dispo[Math.floor(Math.random() * dispo.length)]; e[7]();
    const s = planifier(surp()); s.compte++; ecrire(KS, s); log(`Événement surprise : ${e[2]}`);
    H.toast?.(`${e[1]} <b>ÉVÉNEMENT SURPRISE : ${e[2]}</b> · <a href="#${e[0]}">Intervenir →</a>`);
    if (e[0] === 'sector-lockdown' || e[0] === 'time-anomaly') setTimeout(() => dispatchEvent(new HashChangeEvent('hashchange')), 50);
    return e;
  }
  setInterval(() => { const s = surp(); if (!s.on || document.hidden || !s.prochain || Date.now() < s.prochain) return; if (EVS.some(e => etat(e) === 'actif')) { ecrire(KS, planifier(s)); return; } surprise(); }, 20000);

  /* ---------- pastilles d'état sur les tuiles du hall ---------- */
  const pastilles = () => { if (H.current !== 'hall') return; H.$$('.evts [data-view]').forEach(b => { const e = EVS.find(x => x[0] === b.dataset.view); b.querySelector('.ev-past')?.remove(); if (!e) return; const [ic, t] = ETAT[etat(e)]; b.insertAdjacentHTML('beforeend', `<span class="ev-past ${etat(e)}" title="${t}">${ic}</span>`); }); };
  addEventListener('hashchange', () => setTimeout(pastilles, 400)); setInterval(() => { if (H.current === 'hall' && document.querySelector('.evts [data-view]') && !document.querySelector('.evts .ev-past')) pastilles(); }, 1500);

  /* ---------- la salle ---------- */
  H.view('centre-evenements', {
    title: 'Centre des événements', icon: 'centre-evenements', sub: 'État, surprises et rejouer', zone: 'Événements',
    render(v) {
      const ok = garde(v, 'centre-evenements');
      const draw = msg => {
        const M = menace(), s = surp(), maitrises = EVS.filter(e => etat(e) === 'fini').length, hist = (H.journal?.data?.events || []).filter(e => e.type === 'incident').slice(0, 10);
        v.innerHTML = tete('centre-evenements', '🎛️ Centre des événements spéciaux', 'La salle de veille des événements du hangar : ce qui se passe en ce moment, ce que tu as déjà maîtrisé, et ce qui reste à affronter. Active le mode surprises pour que les crises arrivent d\'elles-mêmes pendant que tu explores.') + bulle(msg) +
          `<div class="ce-haut"><div class="ce-menace" style="--m:${M[2]}"><small>Niveau de menace</small><b>${M[0]}</b><span>${M[1]}</span><div class="ce-jauge">${[5, 4, 3, 2, 1].map(n => `<i class="${+M[0] <= n ? 'on' : ''}"></i>`).join('')}</div></div>
            <div class="ce-stat"><b>${maitrises} / ${EVS.length}</b><small>événements maîtrisés</small></div><div class="ce-stat"><b>${EVS.filter(e => etat(e) === 'actif').length}</b><small>en cours</small></div><div class="ce-stat"><b>${s.compte}</b><small>surprises reçues</small></div></div>
          <div class="ce-tableau">${EVS.map(e => { const st = etat(e), [ic, t, cl] = ETAT[st], d = e[5](); return `<div class="ce-l ${cl}" style="--c:${e[3]}"><span class="ce-ic">${e[1]}</span><div class="ce-n"><b>${e[2]}</b><small>${d || '&nbsp;'}</small></div><span class="ce-st">${ic} ${t}</span><div class="ce-act"><button class="btn ${st === 'actif' ? 'primary' : ''}" data-go="${e[0]}">${st === 'actif' ? 'Intervenir' : st === 'encours' ? 'Reprendre' : st === 'fini' ? 'Voir' : 'Lancer'}</button>${e[6] && st !== 'neuf' ? `<button class="btn" data-rj="${e[0]}" title="Remettre à zéro pour rejouer">↺</button>` : ''}</div></div>`; }).join('')}</div>
          <div class="grid2"><div class="card"><h3>🎲 Mode surprises</h3><label class="ce-sw"><input type="checkbox" id="ce-on" ${s.on ? 'checked' : ''}><span></span>${s.on ? '<b>Activé</b>' : 'Désactivé'}</label><p>Quand il est activé, un événement (Code Red, Blackout, verrouillage, fantôme ou anomalie temporelle) se déclenche tout seul de temps en temps pendant que tu es dans le hangar. Jamais deux à la fois.</p><div class="seg">${RYTHMES.map(([, , t], i) => `<button data-ry="${i}" class="${s.rythme === i ? 'on' : ''}">${t}</button>`).join('')}</div>${s.on && s.prochain ? `<p class="hint">Prochaine surprise possible dans <b id="ce-p"></b>.</p>` : ''}<button class="btn" id="ce-now" style="margin-top:8px">⚡ Déclencher une surprise maintenant</button></div>
            <div class="card"><h3>📜 Chronologie</h3>${hist.length ? `<ul class="cm-fil">${hist.map(e => `<li><small>${H.esc(e.at || '')}</small> ${H.esc(e.text)}</li>`).join('')}</ul>` : '<p class="hint">Rien pour l\'instant.</p>'}</div></div>`;
        go(v);
        H.$$('[data-rj]', v).forEach(b => b.onclick = () => { const e = EVS.find(x => x[0] === b.dataset.rj); if (!confirm(`Remettre « ${e[2]} » à zéro pour le rejouer ? Tes succès et ta progression vers le Final Protocol sont conservés.`)) return; e[6](); log(`${e[2]} remis à zéro pour être rejoué`); draw(['ok', `↺ ${e[2]} est prêt à être rejoué.`]); });
        H.$('#ce-on', v).onchange = e => { const s2 = surp(); s2.on = e.target.checked; if (s2.on) planifier(s2); ecrire(KS, s2); draw([s2.on ? 'ok' : '', s2.on ? '🎲 Mode surprises activé. Reste sur tes gardes…' : 'Mode surprises désactivé.']); };
        H.$$('[data-ry]', v).forEach(b => b.onclick = () => { const s2 = surp(); s2.rythme = +b.dataset.ry; if (s2.on) planifier(s2); ecrire(KS, s2); draw(); });
        H.$('#ce-now', v).onclick = () => { const e = surprise(true); draw(e ? ['faute', `${e[1]} ${e[2]} vient de se déclencher !`] : ['', 'Tous les événements déclenchables sont déjà en cours.']); };
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); const p = H.$('#ce-p', v), s = surp(); if (p) { const d = Math.max(0, Math.round((s.prochain - Date.now()) / 1000)); p.textContent = `${Math.floor(d / 60)} min ${String(d % 60).padStart(2, '0')} s`; } }, 1000);
    },
  });
  H.centreEvenements = { EVS, etat, surprise };
})();
