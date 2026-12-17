// La baie de brassage du sous-sol : relier chaque prise du panneau de brassage au bon port du switch,
// en respectant les VLAN (bureautique, téléphonie, caméras, invités, administration).
(() => {
  const KEY = 'h51-brassage';
  const load = () => { try { return { faits: {}, records: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { faits: {}, records: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  const VLAN = { 10: ['Bureautique', '#4f7fe0'], 20: ['Téléphonie', '#3fb36a'], 30: ['Caméras', '#eb5757'], 40: ['Invités', '#e0b020'], 99: ['Administration', '#bb6bd9'] };
  // type d'équipement : [emoji, nom, VLAN attendu]  (null = ne doit pas être branché)
  const TYPES = {
    pc: ['🖥️', 'Poste de travail', 10], imp: ['🖨️', 'Imprimante', 10], tel: ['☎️', 'Téléphone IP', 20], cam: ['📹', 'Caméra', 30],
    wifi: ['📶', 'Borne Wi-Fi invités', 40], adm: ['🛠️', 'Poste d\'admin', 99], inconnu: ['❓', 'Équipement non inventorié', null],
  };
  // niveaux : prises du panneau (type + pièce) et VLAN des ports du switch
  const NIVEAUX = [
    { nom: 'Le bureau d\'accueil', plan: true, prises: [['pc', 'Accueil'], ['tel', 'Accueil'], ['cam', 'Entrée'], ['pc', 'Bureau 1']], ports: [20, 10, 30, 10], gain: 15 },
    { nom: 'L\'open space', plan: true, prises: [['pc', 'Open space'], ['imp', 'Open space'], ['tel', 'Open space'], ['tel', 'Bureau 2'], ['cam', 'Couloir'], ['wifi', 'Salle de pause']], ports: [10, 40, 20, 30, 10, 20], gain: 20 },
    { nom: 'Tout le premier étage', plan: false, prises: [['pc', 'Bureau 3'], ['adm', 'Salle IT'], ['cam', 'Parking'], ['tel', 'Bureau 3'], ['wifi', 'Hall'], ['imp', 'Couloir'], ['cam', 'Quai'], ['pc', 'Bureau 4']], ports: [30, 10, 99, 40, 20, 10, 30, 10], gain: 30 },
    { nom: 'Le grand recâblage', plan: false, prises: [['pc', 'Direction'], ['tel', 'Direction'], ['cam', 'Toit'], ['inconnu', 'Local ménage'], ['adm', 'Salle IT'], ['wifi', 'Cafétéria'], ['imp', 'Direction'], ['cam', 'Garage'], ['pc', 'Atelier'], ['tel', 'Atelier']], ports: [10, 30, 20, 99, 40, 10, 30, 20, 10, 10], gain: 40 },
  ];
  const REGLES = [
    'Les postes de travail et les imprimantes vont dans le VLAN 10 (bureautique).',
    'Les téléphones IP ont leur propre VLAN 20, pour garder une bonne qualité d\'appel.',
    'Les caméras sont isolées dans le VLAN 30 : ces objets sont souvent vulnérables.',
    'La borne Wi-Fi des invités va dans le VLAN 40, qui n\'accède qu\'à Internet.',
    'Le VLAN 99 (administration) est réservé au poste d\'admin. Personne d\'autre !',
    'Un équipement qui n\'est pas dans l\'inventaire ne se branche jamais : on le signale.',
  ];
  const EXPLIQUE = { 10: REGLES[0], 20: REGLES[1], 30: REGLES[2], 40: REGLES[3], 99: REGLES[4] };

  let niv = 0, liens = {}, sel = null, debut = 0, verdict = null;
  const reset = n => { niv = n; liens = {}; sel = null; debut = Date.now(); verdict = null; };
  reset(0);

  function verifier() {
    const N = NIVEAUX[niv], erreurs = {}, utilises = new Set(Object.values(liens));
    N.prises.forEach(([t, lieu], p) => {
      const att = TYPES[t][2], port = liens[p];
      if (att === null) { if (port !== undefined) erreurs[p] = `${TYPES[t][0]} ${lieu} : ${REGLES[5]}`; return; }
      if (port === undefined) erreurs[p] = `${TYPES[t][0]} ${TYPES[t][1]} (${lieu}) n'est branché nulle part.`;
      else if (N.ports[port] !== att) erreurs[p] = `${TYPES[t][0]} ${TYPES[t][1]} (${lieu}) est sur le VLAN ${N.ports[port]} (${VLAN[N.ports[port]][0]}). ${EXPLIQUE[att]}`;
    });
    return { erreurs, ok: !Object.keys(erreurs).length, utilises };
  }

  function dessin() {
    const N = NIVEAUX[niv], W = 900, n = N.prises.length, m = N.ports.length;
    const xp = i => 60 + (i + .5) * (W - 120) / n, xs = i => 60 + (i + .5) * (W - 120) / m;
    const err = verdict?.erreurs || {};
    const cables = Object.entries(liens).map(([p, s]) => { const c = VLAN[N.ports[s]][1], x1 = xp(+p), x2 = xs(s), bad = err[p]; return `<path class="bb-cable ${bad ? 'faux' : verdict ? 'juste' : ''}" d="M${x1} 118 C${x1} 220 ${x2} 200 ${x2} 292" stroke="${c}" data-del="${p}"/>`; }).join('');
    return `<svg class="bb-svg" viewBox="0 0 ${W} 380" role="img" aria-label="Baie de brassage : panneau en haut, switch en bas">
      <rect x="20" y="10" width="${W - 40}" height="360" rx="8" fill="#15181c" stroke="#3a4352" stroke-width="3"/>
      ${[0, 1].map(k => `<g>${[30, 350].map(y => `<circle cx="${k ? W - 34 : 34}" cy="${y}" r="4" fill="#3a4352"/>`).join('')}</g>`).join('')}
      <rect x="50" y="30" width="${W - 100}" height="92" rx="4" fill="#2a2f36"/><text x="60" y="46" font-family="ui-monospace,monospace" font-size="11" fill="#9aa5b1" letter-spacing="2">PANNEAU DE BRASSAGE · PRISES DES BUREAUX</text>
      ${N.prises.map(([t, lieu], i) => { const T = TYPES[t], x = xp(i), on = sel === i, pris = i in liens; return `<g class="bb-prise ${on ? 'sel' : ''} ${err[i] ? 'faux' : ''}" data-prise="${i}" tabindex="0" role="button" aria-label="Prise ${i + 1} : ${T[1]}, ${lieu}"><rect x="${x - 34}" y="52" width="68" height="64" rx="4" fill="${on ? '#3a4352' : '#20252c'}" stroke="${on ? '#f2c230' : err[i] ? '#eb5757' : '#3a4352'}" stroke-width="2"/><text x="${x}" y="72" text-anchor="middle" font-size="17">${T[0]}</text><text x="${x}" y="88" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="#e8e3d6">P${i + 1}</text><text x="${x}" y="100" text-anchor="middle" font-size="8.5" fill="#9aa5b1">${H.esc(lieu)}</text><rect x="${x - 9}" y="104" width="18" height="12" rx="1.5" fill="#0a0c0f" stroke="${pris ? '#cfd6de' : '#556'}"/>${N.plan && TYPES[t][2] ? `<circle cx="${x + 26}" cy="60" r="5" fill="${VLAN[TYPES[t][2]][1]}"/>` : ''}</g>`; }).join('')}
      ${cables}
      <rect x="50" y="286" width="${W - 100}" height="70" rx="4" fill="#1d2a3a"/><text x="60" y="350" font-family="ui-monospace,monospace" font-size="11" fill="#9aa5b1" letter-spacing="2">SWITCH H51-SW01 · ${m} PORTS</text>
      ${N.ports.map((vl, i) => { const x = xs(i), used = Object.values(liens).includes(i), [vn, vc] = VLAN[vl]; return `<g class="bb-port ${used ? 'pris' : ''}" data-port="${i}" tabindex="0" role="button" aria-label="Port ${i + 1} du switch, VLAN ${vl} ${vn}"><rect x="${x - 26}" y="290" width="52" height="44" rx="3" fill="#0f1620" stroke="${vc}" stroke-width="2"/><rect x="${x - 10}" y="294" width="20" height="14" rx="1.5" fill="#0a0c0f" stroke="${used ? '#cfd6de' : '#445'}"/><circle class="${used ? 'bb-led' : ''}" cx="${x + 18}" cy="298" r="2.6" fill="${used ? '#6fcf7f' : '#334'}"/><text x="${x}" y="320" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" font-weight="700" fill="${vc}">VLAN ${vl}</text><text x="${x}" y="331" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8" fill="#9aa5b1">port ${i + 1}</text></g>`; }).join('')}
    </svg>`;
  }

  H.view('brassage', {
    title: 'La baie de brassage', icon: 'brassage', sub: 'Câbles · VLAN · Switch', zone: 'Sous-sol',
    render(v) {
      const draw = () => {
        const s = load(), N = NIVEAUX[niv];
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#bb6bd9">▼ Sous-sol · niveau -1</div><h1>La baie de brassage</h1><p>Toutes les prises réseau des bureaux arrivent ici. À toi de tirer les câbles entre le panneau de brassage et le switch, en mettant chaque équipement dans le bon VLAN. Un réseau bien découpé, c'est un attaquant qui ne peut pas passer d'une caméra au poste du directeur.</p></div>${H.banner('brassage', '#bb6bd9')}</div>
          <div class="bb-niveaux">${NIVEAUX.map((x, i) => `<button class="btn ${i === niv ? 'primary' : ''}" data-niv="${i}">${s.faits[i] ? '✅' : i > 0 && !s.faits[i - 1] ? '🔒' : '🔌'} ${i + 1}. ${x.nom}</button>`).join('')}</div>
          <div class="grid2 bb-haut"><div class="card"><h3>📋 ${N.plan ? 'Plan de câblage' : 'Règles du réseau (pas de plan cette fois !)'}</h3>
            ${N.plan ? `<p class="hint">La pastille de couleur sur chaque prise indique son VLAN.</p><div class="bb-legende">${Object.entries(VLAN).map(([k, [n, c]]) => `<span><i style="background:${c}"></i>VLAN ${k} · ${n}</span>`).join('')}</div>` : `<ul class="ax-list">${REGLES.slice(0, niv === 3 ? 6 : 5).map(r => `<li>${r}</li>`).join('')}</ul>`}</div>
            <div class="card"><h3>🧰 Comment faire</h3><ol class="ax-list"><li>Clique sur une prise du panneau (en haut).</li><li>Clique sur un port du switch (en bas) : le câble se tire.</li><li>Clique sur un câble ou une prise branchée pour le retirer.</li><li>Quand tout est branché, appuie sur <b>Tester le réseau</b>.</li></ol>${s.records[niv] ? `<p class="hint">Record sur ce niveau : <b>${s.records[niv]} s</b></p>` : ''}</div></div>
          <div class="card bb-baie">${dessin()}</div>
          <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn primary" data-test>🧪 Tester le réseau</button><button class="btn" data-vider>↺ Tout débrancher</button><span class="hint" style="margin:0;align-self:center">${Object.keys(liens).length} câble(s) tiré(s)${sel !== null ? ` · prise P${sel + 1} sélectionnée : choisis un port du switch` : ''}</span></div>
          ${verdict ? (verdict.ok ? `<div class="rp-bulle rpb-ok">✔ Réseau opérationnel ! Tous les équipements sont dans le bon VLAN${niv === 3 ? ' et l\'équipement inconnu est resté débranché' : ''}. ${verdict.gain ? `+${verdict.gain} €` : '(niveau déjà payé)'} · ${verdict.temps} s${niv < 3 ? ' · Le niveau suivant est débloqué.' : ''}</div>` : `<div class="rp-bulle rpb-faute">✘ ${Object.keys(verdict.erreurs).length} problème(s) sur le réseau :<ul>${Object.values(verdict.erreurs).map(e => `<li>${H.esc(e)}</li>`).join('')}</ul></div>`) : ''}`;

        H.$$('[data-niv]', v).forEach(b => b.onclick = () => { const i = +b.dataset.niv; if (i > 0 && !load().faits[i - 1]) { H.toast?.('🔒 Termine d\'abord le niveau précédent.'); return; } reset(i); draw(); });
        const prise = i => { if (i in liens) { delete liens[i]; sel = null; } else sel = sel === i ? null : i; verdict = null; draw(); };
        const port = i => { if (sel === null) { const p = Object.keys(liens).find(k => liens[k] === i); if (p !== undefined) { delete liens[p]; verdict = null; draw(); } return; } Object.keys(liens).forEach(k => { if (liens[k] === i) delete liens[k]; }); liens[sel] = i; sel = null; verdict = null; H.ambiance?.sound?.chime?.(); draw(); };
        H.$$('[data-prise]', v).forEach(g => { g.onclick = () => prise(+g.dataset.prise); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prise(+g.dataset.prise); } }; });
        H.$$('[data-port]', v).forEach(g => { g.onclick = () => port(+g.dataset.port); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); port(+g.dataset.port); } }; });
        H.$$('[data-del]', v).forEach(c => c.onclick = () => { delete liens[c.dataset.del]; verdict = null; draw(); });
        H.$('[data-vider]', v).onclick = () => { liens = {}; sel = null; verdict = null; draw(); };
        H.$('[data-test]', v).onclick = () => {
          verdict = verifier();
          if (verdict.ok) {
            const s2 = load(), t = Math.round((Date.now() - debut) / 1000);
            verdict.temps = t; verdict.gain = s2.faits[niv] ? 0 : N.gain;
            if (!s2.faits[niv]) { s2.faits[niv] = Date.now(); s2.gains += N.gain; }
            if (!s2.records[niv] || t < s2.records[niv]) s2.records[niv] = t;
            save(s2); H.journal?.log('brassage', `Baie de brassage : niveau ${niv + 1} « ${N.nom} » câblé en ${t} s`);
            H.journal?.earn('cableur'); if (NIVEAUX.every((_, i) => s2.faits[i])) H.journal?.earn('vlan-master');
            H.ambiance?.sound?.chime?.();
          }
          draw();
        };
      };
      draw();
    },
  });
  H.brassage = { gains: () => load().gains, faits: () => Object.keys(load().faits).length, total: NIVEAUX.length };
})();
