// Le bureau du directeur : salle secrète réservée au grade Expert, avec un coffre et l'énigme de mi-parcours
(() => {
  const KEY = 'h51-directeur', NIVEAU = 4; // grade Expert
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const ouvert = () => (H.equipe?.grade().niveau || 0) >= NIVEAU;
  // empreinte du code du coffre (on ne laisse pas le code en clair dans le source)
  const empreinte = s => { let h = 2166136261; for (const c of 'h51-coffre:' + s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(16); };
  const CODE = 'aae16d7f';
  const DOSSIERS = [
    ['plan', 'Plan d\'urgence', 'CONFIDENTIEL — Plan de continuité', 'En cas de crise, chaque équipe doit savoir où aller. Pour mémoire, le premier chiffre du coffre est le nombre de climatiseurs qui protègent nos baies au sous-sol.'],
    ['rh', 'Note des ressources humaines', 'NOTE INTERNE — Motivation des équipes', 'Les défis du lundi fonctionnent très bien. Le deuxième chiffre du coffre est le nombre de quêtes que j\'affiche chaque semaine au tableau.'],
    ['grades', 'Grille des grades', 'RÉSERVÉ À LA DIRECTION — Évolution de carrière', 'Seuls les employés d\'un certain niveau ont accès à ce bureau. Le troisième chiffre est justement le niveau de ce grade, celui qui ouvre ma porte.'],
    ['chiffre', 'Courrier chiffré', 'MESSAGE CHIFFRÉ — Décalage de trois', 'Ghuqlhu fkliiuh gx friiuh : vhsw. Ghfrgh-prl dyhf od vdooh fubswr, rqjohw Fhvdu.'],
  ];
  const LETTRE = `Félicitations.

Si tu lis cette lettre, tu as traversé les salles, réparé les pannes du sous-sol, livré des colis, trié les adresses piégées à la cafétéria, et décodé mon dernier message avec l'outil de César de la salle crypto.

Tu viens de faire ce que fait un vrai analyste : rassembler des indices dispersés, utiliser le bon outil, et ne rien laisser au hasard.

Ce n'est que la moitié du chemin. Le hangar continue de grandir, et la suite t'attend.

Le directeur du Hangar 51`;

  H.view('directeur', {
    title: 'Bureau du directeur', icon: 'directeur', sub: 'Accès réservé au grade Expert',
    render(v) {
      const g = H.equipe?.grade() || { nom: '?', niveau: 0, xp: 0 };
      if (!ouvert()) {
        const seuil = 800, pct = Math.min(100, Math.round(g.xp / seuil * 100));
        v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général · accès restreint</div><h1>Bureau du directeur</h1><p>Une porte capitonnée, un lecteur de badge qui clignote en rouge. Une plaque indique : « Réservé au personnel de grade Expert et plus ».</p></div>${H.banner('directeur', '#eb5757')}</div>
          <div class="card dir-porte"><svg viewBox="0 0 200 260" class="dir-svg" aria-hidden="true"><rect x="30" y="10" width="140" height="240" rx="4" fill="#5a3a2a" stroke="#3a2418" stroke-width="5"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<circle cx="${55 + c * 45}" cy="${45 + r * 55}" r="4" fill="#3a2418"/>`).join('')).join('')}<rect x="66" y="40" width="68" height="20" rx="2" fill="#c9a24a"/><text x="100" y="54" text-anchor="middle" font-size="9" font-weight="700" fill="#3a2418">DIRECTION</text><circle cx="150" cy="140" r="7" fill="#c9a24a"/><rect x="176" y="110" width="18" height="30" rx="3" fill="#2b313b"/><circle class="blink b1" cx="185" cy="120" r="3" fill="#eb5757"/></svg>
            <div><h3>🔒 Accès refusé</h3><p>Ton badge indique <b>${g.nom}</b> (niveau ${g.niveau}). Il faut le grade <b>Expert</b> (niveau ${NIVEAU}).</p><div class="ax-jauge"><i style="width:${pct}%"></i></div><p class="hint">${g.xp} / ${seuil} points d'expérience. Gagne des succès, accomplis les quêtes de la semaine et répare les pannes du sous-sol pour monter en grade.</p><a class="btn" href="#badge">Voir mon badge</a> <a class="btn" href="#quetes">Voir les quêtes</a></div></div>`;
        return;
      }
      const s = load(); s.lus ||= []; if (!s.entre) { s.entre = Date.now(); save(s); H.journal?.log('directeur', 'Entrée dans le bureau du directeur'); H.journal?.earn('vip'); H.toast?.('🟢 Badge accepté. La porte du bureau du directeur s\'ouvre.'); }
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#c9a24a">Quartier général · bureau secret</div><h1>Bureau du directeur</h1><p>Un grand bureau en bois, une lampe verte, des dossiers marqués CONFIDENTIEL et, derrière un tableau, un coffre-fort à quatre chiffres. Le directeur est absent… mais il a laissé des indices.</p></div>${H.banner('directeur', '#c9a24a')}</div>
        <div class="grid2"><div class="card"><h3>🗂️ Dossiers sur le bureau</h3><div class="dossiers">${DOSSIERS.map(([id, t]) => `<button class="dossier ${s.lus.includes(id) ? 'lu' : ''}" data-d="${id}"><span>📁</span>${t}</button>`).join('')}</div><div id="dir-doc" class="dir-doc" aria-live="polite"><p class="hint">Ouvre un dossier pour le lire.</p></div></div>
          <div class="card coffre ${s.ouvert ? 'ouvert' : ''}"><h3>🔐 Le coffre-fort</h3><div id="dir-coffre"></div></div></div>`;
      H.$$('.dossier', v).forEach(b => b.onclick = () => {
        const d = DOSSIERS.find(x => x[0] === b.dataset.d), s2 = load(); s2.lus ||= []; if (!s2.lus.includes(d[0])) { s2.lus.push(d[0]); save(s2); } b.classList.add('lu');
        H.$('#dir-doc', v).innerHTML = `<div class="papier"><div class="tampon">CONFIDENTIEL</div><b></b><p></p>${d[0] === 'chiffre' ? '<p class="hint">Astuce : la salle crypto a un outil César. <a href="#crypto">Y aller</a></p>' : ''}</div>`;
        H.$('#dir-doc b', v).textContent = d[2]; H.$('#dir-doc p', v).textContent = d[3];
      });
      const coffre = H.$('#dir-coffre', v);
      const montrerLettre = () => { coffre.innerHTML = `<div class="papier lettre"><p></p></div><p>🗝️ Dans le coffre, à côté de la lettre : <b>la clé du directeur</b>. Elle rejoint ta salle des trophées.</p>`; H.$('.lettre p', coffre).textContent = LETTRE; };
      if (s.ouvert) { montrerLettre(); return; }
      coffre.innerHTML = `<svg viewBox="0 0 200 170" class="dir-svg" aria-hidden="true"><rect x="20" y="10" width="160" height="150" rx="8" fill="#3a4352" stroke="#5b6270" stroke-width="3"/><rect x="34" y="24" width="132" height="122" rx="5" fill="#2b313b"/><circle cx="100" cy="85" r="34" fill="none" stroke="#cfd6de" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 54v6" stroke="#cfd6de" stroke-width="2" transform="rotate(${i * 30} 100 85)"/>`).join('')}<circle cx="100" cy="85" r="8" fill="#c9a24a"/></svg>
        <div class="code-roues">${[0, 1, 2, 3].map(i => `<div class="roue"><button data-r="${i}" data-d="1" aria-label="Chiffre ${i + 1} plus">▲</button><b id="rc${i}">0</b><button data-r="${i}" data-d="-1" aria-label="Chiffre ${i + 1} moins">▼</button></div>`).join('')}</div>
        <button class="btn primary" id="dir-go">Tourner la poignée</button><p id="dir-fb" class="hint">Quatre chiffres. Les dossiers sur le bureau t'aideront.</p>`;
      const code = [0, 0, 0, 0];
      H.$$('[data-r]', coffre).forEach(b => b.onclick = () => { const i = +b.dataset.r; code[i] = (code[i] + +b.dataset.d + 10) % 10; H.$('#rc' + i, coffre).textContent = code[i]; });
      let essais = 0;
      H.$('#dir-go', coffre).onclick = () => {
        if (empreinte(code.join('')) === CODE) {
          const s2 = load(); s2.ouvert = Date.now(); save(s2);
          H.journal?.log('directeur', 'Coffre du directeur ouvert : énigme de mi-parcours résolue'); H.journal?.earn('cle-directeur');
          H.ambiance?.announce?.('Attention, attention. Le coffre du directeur vient d\'être ouvert. Félicitations à notre nouvel expert.');
          H.$('.coffre', v).classList.add('ouvert'); montrerLettre();
        } else {
          essais++; H.$('#dir-fb', coffre).textContent = essais < 3 ? '✘ Le coffre reste fermé. Relis les dossiers : chacun donne un chiffre, dans l\'ordre.' : '✘ Toujours fermé. As-tu décodé le courrier chiffré ? Chaque lettre est décalée de trois rangs dans l\'alphabet (A devient D).';
          coffre.classList.remove('secoue'); void coffre.offsetWidth; coffre.classList.add('secoue');
        }
      };
    },
  });
  H.directeur = { ouvert, NIVEAU };
})();
