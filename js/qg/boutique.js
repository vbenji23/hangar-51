// La boutique du hangar : l'argent gagné en travaillant s'échange contre des décorations qui apparaissent dans le hangar
(() => {
  const KEY = 'h51-boutique';
  const load = () => { try { return { achats: {}, depense: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { achats: {}, depense: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const lire = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };

  // tout ce qui rapporte de l'argent dans le hangar
  function gains() {
    const rep = lire('h51-reparation'), quai = lire('h51-quai'), sec = lire('h51-securite'), q = lire('h51-quetes'), j = H.journal?.data?.stats || {};
    const l = [
      ['🔧 Atelier réparation', rep.caisse || 0],
      ['📦 Colis livrés (2 € pièce)', ((quai.stats || {}).livres || 0) * 2],
      ['🛡️ Colis piégés repérés (5 €)', ((quai.stats || {}).signales || 0) * 5],
      ['⚡ Pannes réparées (10 €)', (j.pannes || 0) * 10],
      ['🚨 Intrus arrêtés (20 €)', (sec.arrets || 0) * 20],
      ['🎯 Quêtes accomplies (15 €)', Object.keys(q.faites || {}).length * 15],
      ['🎄 Calendrier et cadeaux du jour', H.surprises?.bonus() || 0],
      ['🕹️ Records d\'arcade (1 € le point)', H.surprises?.arcade() || 0],
      ['⚡ Bonnes réactions aux événements (15 €)', H.evenements?.bonus() || 0],
      ['📜 Capsules du pneumatique (10 €)', H.pneumatique?.bonus() || 0],
      ['🧑‍🔧 Traversées des conduits (15 €)', H.conduits?.gains() || 0],
      ['🌱 Récoltes de la serre', H.serre?.gains() || 0],
      ['🎁 Prime de bienvenue', 50],
    ];
    return { lignes: l, total: l.reduce((a, [, v]) => a + v, 0) };
  }
  const solde = () => gains().total - load().depense;

  const ARTICLES = [
    ['plantes', '🪴', 'Plantes vertes', 'Des plantes en pot dans les coins du hall.', 40],
    ['poster', '🖼️', 'Posters rétro', 'Des affiches d\'informatique vintage dans l\'open space.', 30],
    ['tapis', '🟥', 'Tapis rouge', 'Un tapis rouge devant le Quartier général.', 50],
    ['camion', '🔥', 'Camion décoré', 'Des flammes peintes sur le camion H51 Logistique.', 60],
    ['neon', '💡', 'Enseigne néon', 'Une enseigne « OPEN 24/7 » rose et bleue sur la façade, qui s\'allume le soir.', 80],
    ['aquarium', '🐠', 'Aquarium', 'Un aquarium avec des poissons dans l\'open space.', 90],
    ['feux', '🎆', 'Feu d\'artifice', 'Un bouton pour tirer un feu d\'artifice au-dessus du hangar quand tu veux.', 100],
    ['chat', '🐈', 'Adopter le chat du hangar', 'Le chat noir ne vient plus seulement la nuit : il se promène dans le hall toute la journée.', 120],
    ['guirlandes', '✨', 'Guirlandes lumineuses', 'Des guirlandes qui clignotent au-dessus de chaque zone du hall.', 70],
    ['robot', '🤖', 'Robot aspirateur', 'Un petit robot qui nettoie les allées du hangar en bipant.', 110],
    ['disco', '🪩', 'Boule à facettes', 'Une boule à facettes au plafond de la cafétéria… et du hall.', 150],
  ];
  const possede = id => { const a = load().achats[id]; return !!a && a !== 'off'; };

  function appliquer() {
    const r = document.documentElement;
    ARTICLES.forEach(([id]) => r.classList.toggle('deco-' + id, possede(id)));
  }

  H.view('boutique', {
    title: 'Boutique', icon: 'boutique', sub: 'Dépense tes gains en décorations', zone: 'Annexes',
    render(v) {
      const draw = (msg) => {
        const g = gains(), s = load(), so = g.total - s.depense;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>La boutique</h1><p>Chaque colis livré, chaque panne réparée, chaque intrus arrêté rapporte de l'argent. Ici, tu le dépenses en décorations qui apparaissent vraiment dans le hangar.</p></div>${H.banner('boutique', '#56ccf2')}</div>
          <div class="grid2"><div class="card bq-porte"><h3>👛 Ton porte-monnaie</h3><div class="bq-solde">${so} €</div><table class="sc-tab">${g.lignes.map(([n, x]) => `<tr><td>${n}</td><td style="text-align:right">${x} €</td></tr>`).join('')}<tr><td>🛍️ Achats</td><td style="text-align:right">−${s.depense} €</td></tr></table></div>
          <div class="card"><h3>Comment gagner plus ?</h3><ul class="ax-list"><li>Réparer des ordinateurs à l'atelier (sans erreur, la facture est plus grosse).</li><li>Livrer les colis du quai toutes les 30 minutes, et signaler les piégés.</li><li>Réparer les pannes du sous-sol et arrêter les intrus au PC Sécurité.</li><li>Accomplir les quêtes de la semaine.</li></ul>${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}</div></div>
          <div class="bq-grille">${ARTICLES.map(([id, e, n, d, prix]) => { const a = s.achats[id]; return `<div class="card bq-art ${a ? 'achete' : ''}"><div class="bq-e">${e}</div><h3>${n}</h3><p class="hint">${d}</p><div class="row" style="justify-content:space-between;align-items:center"><b class="bq-prix">${prix} €</b>${a ? (id === 'feux' ? '<button class="btn primary" data-feu>🎆 Tirer</button>' : `<label class="rp-switch"><input type="checkbox" data-on="${id}" ${s.achats[id] === 'off' ? '' : 'checked'}> Affiché</label>`) : `<button class="btn ${so >= prix ? 'primary' : ''}" data-acheter="${id}" ${so >= prix ? '' : 'disabled'}>Acheter</button>`}</div></div>`; }).join('')}</div>`;
        H.$$('[data-acheter]', v).forEach(b => b.onclick = () => {
          const art = ARTICLES.find(x => x[0] === b.dataset.acheter), s2 = load();
          if (solde() < art[4]) return draw(['faute', 'Pas assez d\'argent pour l\'instant.']);
          s2.achats[art[0]] = Date.now(); s2.depense += art[4]; save(s2); appliquer();
          H.journal?.log('boutique', `Achat à la boutique : ${art[2]} (${art[4]} €)`); H.journal?.earn('client');
          if (ARTICLES.every(x => s2.achats[x[0]])) H.journal?.earn('collectionneur');
          H.ambiance?.sound?.chime?.(); draw(['ok', `${art[1]} ${art[2]} acheté ! Va voir dans le hangar.`]);
        });
        H.$$('[data-on]', v).forEach(c => c.onchange = () => { const s2 = load(); s2.achats[c.dataset.on] = c.checked ? Date.now() : 'off'; save(s2); appliquer(); });
        H.$('[data-feu]', v)?.addEventListener('click', () => { H.boutique.feu(); location.hash = ''; });
      };
      draw();
    },
  });

  H.boutique = {
    solde, possede,
    // feu d'artifice au-dessus de la façade, pendant une dizaine de secondes
    feu() {
      setTimeout(() => {
        const f = document.querySelector('.facade'); if (!f) return; scrollTo({ top: 0, behavior: 'smooth' });
        const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'fireworks feu-achete');
        const cols = ['#4f7fe0', '#f5f5f5', '#eb5757', '#f2c230', '#6fcf7f', '#bb6bd9'];
        g.innerHTML = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${120 + (i * 137) % 960} ${40 + (i * 53) % 90})"><g class="fw" style="animation-delay:${(i * .7).toFixed(1)}s">${Array.from({ length: 14 }, (_, k) => `<path d="M0 0L${(Math.cos(k / 14 * 6.283) * 30).toFixed(1)} ${(Math.sin(k / 14 * 6.283) * 30).toFixed(1)}" stroke="${cols[i % 6]}" stroke-width="2.2" stroke-linecap="round"/>`).join('')}</g></g>`).join('');
        f.appendChild(g); [0, .7, 1.4, 2.1, 2.8].forEach(t => setTimeout(() => H.ambiance?.sound?.tonnerre?.(), t * 1000 + 300));
        setTimeout(() => g.remove(), 11000); H.journal?.log('boutique', 'Feu d\'artifice tiré au-dessus du hangar');
      }, 700);
    },
    appliquer, gains,
  };
  appliquer();
})();
