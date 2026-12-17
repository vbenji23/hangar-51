// Le système de saisons : chaque saison (et chaque événement du calendrier) apporte des décorations dans le hall,
// des missions qui se valident avec ce que tu fais dans le hangar, et des récompenses.
(() => {
  const K = 'h51-saisons';
  const lire = () => { try { return { premier: null, faites: {}, apercu: null, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { return { premier: null, faites: {}, apercu: null }; } };
  const ecrire = s => { try { localStorage.setItem(K, JSON.stringify(s)); } catch {} };
  { const s = lire(); if (!s.premier) { s.premier = new Date().toISOString().slice(0, 10); ecrire(s); } }

  // ---- compteurs calculés à partir du journal, depuis une date ----
  const evts = depuis => (H.journal?.data?.events || []).filter(e => e.t && new Date(e.t) >= depuis);
  const nb = (depuis, f) => evts(depuis).filter(f).length;
  const lieux = depuis => new Set(evts(depuis).filter(e => e.type === 'visite').map(e => e.room)).size;
  const T = t => e => e.type === t, R = re => e => re.test(e.text || '');

  const SAISONS = {
    hiver: { nom: 'Hiver', em: '❄️', mois: [11, 0, 1], coul: '#9fd8ef', deco: ['❄️', '⛄', '🧣', '☕', '🎿'], instal: 'Chauffage d\'appoint et chocolat chaud à la cafétéria',
      missions: [['h-visites', 'Faire le tour du propriétaire : visiter 10 lieux', d => lieux(d), 10], ['h-pannes', 'Le froid fait casser le matériel : 2 réparations ou pannes traitées', d => nb(d, R(/répar|panne|maintenance/i)), 2], ['h-pro', 'Préparer l\'année : 3 livrables au Cabinet pro', d => nb(d, T('pro')), 3], ['h-succes', 'Débloquer 4 succès', d => nb(d, T('badge')), 4]] },
    printemps: { nom: 'Printemps', em: '🌸', mois: [2, 3, 4], coul: '#f5a9c8', deco: ['🌸', '🌷', '🐝', '🌱', '🧹'], instal: 'Grand ménage de printemps : jardinières devant la façade',
      missions: [['p-visites', 'Aérer le hangar : visiter 12 lieux', d => lieux(d), 12], ['p-menage', 'Grand ménage numérique : 3 actions de tri, nettoyage ou recyclage', d => nb(d, R(/recycl|tri|nettoy|DEEE|supprim/i)), 3], ['p-reseau', 'Revoir la segmentation du réseau : 2 actions réseau', d => nb(d, T('reseau')), 2], ['p-succes', 'Débloquer 4 succès', d => nb(d, T('badge')), 4]] },
    ete: { nom: 'Été', em: '☀️', mois: [5, 6, 7], coul: '#f2c230', deco: ['☀️', '🌴', '🍉', '🕶️', '🧊'], instal: 'Ventilateurs, parasols sur le toit et glaces au distributeur',
      missions: [['e-chaleur', 'Canicule : 2 interventions sur le refroidissement, l\'énergie ou la maintenance', d => nb(d, R(/refroid|clim|consigne|électri|disjonct|maintenance|surchauffe/i)), 2], ['e-visites', 'Tournée d\'été : visiter 10 lieux', d => lieux(d), 10], ['e-quiz', 'Révisions au frais : 2 activités de quiz ou de mot du jour', d => nb(d, R(/quiz|mot du jour/i)), 2], ['e-succes', 'Débloquer 4 succès', d => nb(d, T('badge')), 4]] },
    automne: { nom: 'Automne', em: '🍂', mois: [8, 9, 10], coul: '#f2994a', deco: ['🍂', '🍁', '🌰', '🍄', '☔'], instal: 'Feuilles mortes sur le quai et parapluies à l\'entrée',
      missions: [['a-rentree', 'La rentrée : 3 activités de formation, quiz ou examen', d => nb(d, R(/quiz|examen|formation|cours|leçon/i)), 3], ['a-visites', 'Visiter 10 lieux', d => lieux(d), 10], ['a-detect', 'Préparer le Cybermois : 2 actions de détection (logs, Sigma, YARA, SOC)', d => nb(d, R(/sigma|yara|logs|soc|détection/i)), 2], ['a-succes', 'Débloquer 4 succès', d => nb(d, T('badge')), 4]] },
  };
  // événements : [id, nom, emoji, test(date), décoration, mission(s)]
  const md = (d, m, j) => d.getMonth() === m && d.getDate() === j, entre = (d, m1, j1, m2, j2) => { const x = d.getMonth() * 100 + d.getDate(); return x >= m1 * 100 + j1 && x <= m2 * 100 + j2; };
  const EVENTS = [
    ['fetes', 'Fêtes de fin d\'année', '🎄', d => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6), ['🎄', '🎁', '✨', '🦌', '🔔'], 'Sapin dans le hall, guirlandes sur la façade et calendrier de l\'Avent', [['f-avent', 'Ouvrir 5 cases du calendrier de l\'Avent', () => { try { const y = new Date().getFullYear(); return Object.keys(JSON.parse(localStorage.getItem('h51-calendrier') || '{}').ouverts || {}).filter(k => k.startsWith(y + '-12-')).length; } catch { return 0; } }, 5]]],
    ['nouvelan', 'Nouvel An', '🎆', d => md(d, 11, 31) || (d.getMonth() === 0 && d.getDate() <= 2), ['🎆', '🥂', '🎉'], 'Feu d\'artifice au-dessus du hangar', [['n-bilan', 'Faire son bilan : télécharger son portfolio ou son rapport d\'activité', d => nb(d, R(/portfolio|rapport d'activité/i)), 1]]],
    ['valentin', 'Semaine des mots de passe (Saint-Valentin)', '💘', d => entre(d, 1, 10, 1, 16), ['💘', '🔐', '💌'], 'Cœurs cadenassés sur la porte du QG', [['v-coffre', 'Déclarer sa flamme aux bons mots de passe : créer le coffre ou générer un mot de passe robuste', d => nb(d, R(/coffre|mot de passe/i)), 1]]],
    ['backup', 'Journée mondiale de la sauvegarde', '💾', d => entre(d, 2, 28, 2, 31), ['💾', '🗄️', '♻️'], 'Bannière « Avez-vous testé vos sauvegardes ? »', [['b-pca', 'Générer un PCA/PRA ou passer aux archives', d => nb(d, R(/PCA|PRA|archive|sauvegarde/i)), 1]]],
    ['poisson', 'Poisson d\'avril', '🐟', d => md(d, 3, 1), ['🐟', '🎣', '🤡'], 'Des poissons en papier collés un peu partout', [['po-phish', 'Ne pas mordre à l\'hameçon : analyser un courriel ou un domaine suspect', d => nb(d, R(/courriel|phishing|hameçon|domaine/i)), 1]]],
    ['quatorze', 'Fête nationale', '🇫🇷', d => entre(d, 6, 13, 6, 14), ['🇫🇷', '🎆', '🥖'], 'Drapeaux tricolores et feu d\'artifice', [['q-visite', 'Visiter 5 lieux pendant la fête', d => lieux(d), 5]]],
    ['cybermois', 'Cybermois (mois européen de la cybersécurité)', '🛡️', d => d.getMonth() === 9 && d.getDate() < 25, ['🛡️', '🔒', '📢'], 'Affiches de sensibilisation dans tout le hangar', [['c-sensib', 'Sensibiliser : 5 activités au quiz, au Cabinet pro ou à la conformité', d => nb(d, R(/quiz|conformité|pro|RGPD|ISO|NIST/i)) + nb(d, T('pro')), 5]]],
    ['halloween', 'Halloween', '🎃', d => entre(d, 9, 25, 9, 31), ['🎃', '👻', '🕸️', '🦇'], 'Citrouilles sur le quai et toiles d\'araignée au sous-sol', [['hw-abandonne', 'Oser entrer dans le laboratoire abandonné ou le bunker', d => nb(d, e => ['abandonne', 'bunker'].some(x => (e.room || '').toLowerCase().includes(x)) || /abandonn|bunker|ECHO/i.test(e.text || '')), 1]]],
  ];

  const saisonDe = d => Object.keys(SAISONS).find(k => SAISONS[k].mois.includes(d.getMonth()));
  const debutSaison = (k, d = new Date()) => { const m = SAISONS[k].mois[0]; let y = d.getFullYear(); if (m > d.getMonth()) y--; return new Date(y, m, 1); };
  const actifs = (d = new Date()) => EVENTS.filter(e => e[3](d));
  function anniversaire(d = new Date()) { const p = lire().premier; if (!p) return null; const [y, m, j] = p.split('-').map(Number); return d.getMonth() === m - 1 && d.getDate() === j && d.getFullYear() > y ? d.getFullYear() - y : null; }
  const courante = () => { const s = lire(); return s.apercu || saisonDe(new Date()); };
  const cleSaison = (k, d = new Date()) => `${k}-${debutSaison(k, d).getFullYear()}`;
  const etatMission = (m, depuis) => { let v = 0; try { v = m[2](depuis); } catch {} return { v: Math.min(v, m[3]), ok: v >= m[3] }; };
  const RECOMP = 30;
  function reclamer(cle, gain, badge) { const s = lire(); if (s.faites[cle]) return false; s.faites[cle] = gain; ecrire(s); H.journal?.log('saison', `Saisons : récompense obtenue (+${gain} €)`); if (badge) H.journal?.earn(badge); H.toast?.(`🎁 +${gain} € à la boutique`); return true; }
  const gains = () => Object.values(lire().faites).reduce((a, x) => a + (+x || 0), 0);

  // ---- décoration : classe sur <body> + bandeau dans le hall ----
  function appliquer() {
    const k = courante(); document.body.classList.remove(...Object.keys(SAISONS).map(x => 'saison-' + x)); document.body.classList.add('saison-' + k);
    document.body.style.setProperty('--saison', SAISONS[k].coul);
  }
  appliquer();
  function bandeau() {
    const s = lire(), k = courante(), S = SAISONS[k], ev = s.apercu ? [] : actifs(), an = s.apercu ? null : anniversaire();
    const deco = [...S.deco, ...ev.flatMap(e => e[4])];
    const dep = debutSaison(saisonDe(new Date())), faites = s.apercu ? 0 : SAISONS[k].missions.filter(m => etatMission(m, dep).ok).length;
    return `<a class="saison-bandeau" href="#saisons" style="--c:${S.coul}"><span class="sb-deco" aria-hidden="true">${deco.slice(0, 9).map((x, i) => `<i style="--i:${i}">${x}</i>`).join('')}</span><span class="sb-txt"><b>${S.em} ${S.nom}${s.apercu ? ' (aperçu)' : ''}</b>${ev.map(e => ` · ${e[2]} ${e[1]}`).join('')}${an ? ` · 🎂 Le hangar fête ses ${an} an${an > 1 ? 's' : ''} avec toi !` : ''}<small>${faites}/${S.missions.length} missions de saison · ${S.instal}</small></span><span class="sb-go">Voir →</span></a>`;
  }
  H.saisons = { courante, actifs, bandeau, gains, SAISONS, EVENTS, appliquer };

  H.view('saisons', {
    title: 'Le calendrier des saisons', icon: 'saisons', sub: 'Événements, décorations, missions et récompenses', zone: 'Quartier général',
    render(v) {
      const draw = msg => {
        const s = lire(), now = new Date(), k = saisonDe(now), S = SAISONS[k], dep = debutSaison(k), cs = cleSaison(k), ev = actifs(), an = anniversaire();
        const jours = Math.floor((now - new Date(s.premier)) / 864e5);
        const mis = (m, depuis, cle) => { const e = etatMission(m, depuis), fait = s.faites[cle]; return `<div class="sa-m ${fait ? 'fait' : e.ok ? 'pret' : ''}"><div><b>${m[1]}</b><div class="meter"><i style="width:${e.v / m[3] * 100}%;background:var(--c)"></i></div><small>${e.v}/${m[3]}</small></div>${fait ? '<span class="tag">✔ réclamé</span>' : e.ok ? `<button class="btn primary" data-rec="${cle}">🎁 ${RECOMP} €</button>` : ''}</div>`; };
        const toutes = S.missions.every(m => s.faites[`${cs}-${m[0]}`]);
        const fetes = ev.find(e => e[0] === 'fetes');
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:${S.coul}">🎖️ Quartier général</div><h1>${S.em} Le calendrier des saisons</h1><p>Le hangar vit au rythme du vrai calendrier. Chaque saison change les décorations du hall, installe quelque chose de nouveau et propose des missions qui avancent toutes seules avec ce que tu fais. Les événements (fêtes, Cybermois, Halloween…) ajoutent les leurs.</p></div>${H.banner('saisons', S.coul)}</div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="stats"><div class="stat"><b>${S.em} ${S.nom}</b><span>saison en cours</span></div><div class="stat"><b>${ev.length}</b><span>événement(s) actif(s)</span></div><div class="stat"><b>${jours}</b><span>jours depuis ton arrivée</span></div><div class="stat"><b>${gains()} €</b><span>gagnés en saisons</span></div></div>
          ${an ? `<div class="card sa-anniv">🎂 <b>Joyeux anniversaire au hangar !</b> Il y a ${an} an${an > 1 ? 's' : ''}, tu franchissais la porte. <button class="btn primary" data-rec="anniv-${now.getFullYear()}" ${s.faites['anniv-' + now.getFullYear()] ? 'disabled' : ''}>🎁 50 €</button></div>` : ''}
          <div class="grid2"><div class="card" style="--c:${S.coul}"><h3>${S.em} Missions de l'${S.nom === 'Été' ? 'été' : S.nom === 'Hiver' ? 'hiver' : S.nom === 'Automne' ? 'automne' : 'printemps'}</h3><p class="hint">Depuis le ${dep.toLocaleDateString('fr-FR')}. Nouvelle installation : ${S.instal}.</p>${S.missions.map(m => mis(m, dep, `${cs}-${m[0]}`)).join('')}${toutes ? `<div class="rp-bulle rpb-ok">🏅 Saison terminée ! Succès « ${S.em} ${S.nom} accompli » débloqué.</div>` : ''}</div>
            <div class="card"><h3>📅 Événements en ce moment</h3>${ev.length ? ev.map(e => `<div class="sa-ev" style="--c:${S.coul}"><h4>${e[2]} ${e[1]}</h4><p class="hint">Décoration : ${e[5]}</p>${e[6].map(m => mis(m, new Date(now.getFullYear(), now.getMonth(), 1 - 40), `${e[0]}-${now.getFullYear()}-${m[0]}`)).join('')}</div>`).join('') : '<p class="hint">Aucun événement aujourd\'hui. Le prochain arrive bientôt !</p>'}
              <h4>À venir</h4><ul class="cm-fil">${prochains(now).map(([d, e]) => `<li>${e[2]} <b>${e[1]}</b> · ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</li>`).join('')}</ul></div></div>
          ${fetes ? `<div class="card sa-anniv">🎄 Pendant les fêtes, le <a href="#calendrier">calendrier de l'Avent du hangar</a> compte pour ta mission d'événement.</div>` : ''}
          <div class="card"><h3>🔭 Aperçu des saisons</h3><p class="hint">Change la décoration du hangar pour voir les autres saisons (les missions restent celles de la vraie saison).</p><div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(SAISONS).map(([id, x]) => `<button class="btn ${courante() === id ? 'primary' : ''}" data-ap="${id}">${x.em} ${x.nom}</button>`).join('')}<button class="btn" data-ap="">↺ Saison réelle</button></div></div>`;
        H.$$('[data-rec]', v).forEach(b => b.onclick = () => {
          const cle = b.dataset.rec, gain = cle.startsWith('anniv') ? 50 : RECOMP;
          if (!reclamer(cle, gain, cle.startsWith('anniv') ? 'anniversaire-hangar' : /^(fetes|nouvelan|valentin|backup|poisson|quatorze|cybermois|halloween)-/.test(cle) ? 'evenement-saison' : null)) return;
          const s2 = lire(); if (S.missions.every(m => s2.faites[`${cs}-${m[0]}`])) H.journal?.earn('saison-' + k);
          draw(['ok', `🎁 Récompense obtenue : +${gain} €`]);
        });
        H.$$('[data-ap]', v).forEach(b => b.onclick = () => { const s2 = lire(); s2.apercu = b.dataset.ap || null; ecrire(s2); appliquer(); draw(); });
      };
      draw();
    },
  });
  function prochains(now) {
    const L = [];
    for (let i = 1; i < 370 && L.length < 4; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i), p = new Date(d - 864e5); EVENTS.forEach(e => { if (e[3](d) && !e[3](p) && !L.some(x => x[1] === e)) L.push([d, e]); }); }
    return L;
  }
})();
