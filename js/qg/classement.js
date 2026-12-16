// Classement partagé : les visiteurs qui le souhaitent publient leurs scores, visibles par tous
(() => {
  const lire = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
  function monScore() {
    const g = H.equipe?.grade() || { nom: 'Stagiaire', xp: 0 }, quai = lire('h51-quai'), rep = lire('h51-reparation'), sec = lire('h51-securite'), pn = lire('h51-pneumatique');
    let pseudo = ''; try { pseudo = localStorage.getItem('h51-pseudo') || ''; } catch {}
    return { pseudo, grade: g.nom, xp: g.xp, colis: (quai.stats || {}).livres || 0, arcade: H.surprises?.arcade() || 0, reparations: rep.total || 0, intrus: sec.arrets || 0, capsules: Object.keys(pn.faits || {}).length };
  }
  const CATS = [['xp', '🎖️', 'Expérience'], ['colis', '📦', 'Colis livrés'], ['arcade', '🕹️', 'Records d\'arcade'], ['reparations', '🔧', 'Réparations'], ['intrus', '🚨', 'Intrus arrêtés'], ['capsules', '📜', 'Capsules décodées']];
  H.view('classement', {
    title: 'Classement', icon: 'classement', sub: 'Les meilleurs agents du hangar',
    render(v) {
      let cat = 'xp', data = null;
      const moi = monScore();
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Le classement des agents</h1><p>Le tableau d'honneur de tous les visiteurs du hangar. Publier ton score est un choix : seuls ton pseudo et tes compteurs sont envoyés, jamais ton nom ni ce que tu tapes dans les outils.</p></div>${H.banner('classement', '#f2c230')}</div>
        <div class="grid2"><div class="card"><h3>🪪 Ma fiche</h3><ul class="ax-list">${CATS.map(([k, e, n]) => `<li>${e} ${n} : <b>${moi[k]}</b></li>`).join('')}</ul>
          <label>Pseudo public <input id="cl-p" maxlength="22" placeholder="Ton pseudo"></label><div class="row" style="margin-top:8px"><button class="btn primary" id="cl-pub">📤 Publier mon score</button></div><div id="cl-fb"></div></div>
          <div class="card"><h3>🏆 Top 10</h3><div class="seg cl-cats">${CATS.map(([k, e, n]) => `<button data-k="${k}" class="${k === cat ? 'on' : ''}" title="${n}">${e}</button>`).join('')}</div><ol class="cl-liste"><li class="hint">Chargement…</li></ol></div></div>`;
      H.$('#cl-p', v).value = moi.pseudo;
      const afficher = () => {
        const ol = H.$('.cl-liste', v); ol.innerHTML = '';
        if (!data) return;
        if (data.erreur) { ol.innerHTML = `<li class="hint">${H.esc(data.erreur)}</li>`; return; }
        const l = data.joueurs.slice().sort((a, b) => b[cat] - a[cat]).slice(0, 10);
        if (!l.length) { ol.innerHTML = '<li class="hint">Personne n\'a encore publié de score. Sois le premier !</li>'; return; }
        l.forEach((j, i) => { const li = document.createElement('li'); li.className = 'cl-j' + (j.pseudo === H.$('#cl-p', v).value.trim() ? ' moi' : ''); li.innerHTML = `<span class="cl-rang">${['🥇', '🥈', '🥉'][i] || i + 1}</span><b></b><span class="cl-grade"></span><span class="cl-val">${j[cat]}</span>`; li.querySelector('b').textContent = j.pseudo; li.querySelector('.cl-grade').textContent = j.grade; ol.appendChild(li); });
      };
      const charger = async () => {
        try {
          const r = await H.foyer.lireClassement();
          if (r.local) data = { joueurs: [{ ...moi, pseudo: moi.pseudo || 'Toi' }], erreur: null, local: true };
          else if (r.ancien) data = { erreur: 'Le script Google du Foyer doit être mis à jour pour activer le classement (voir le README).' };
          else data = r;
        } catch { data = { erreur: 'Impossible de joindre le classement (pas de connexion ?).' }; }
        afficher();
      };
      H.$$('.cl-cats button', v).forEach(b => b.onclick = () => { cat = b.dataset.k; H.$$('.cl-cats button', v).forEach(x => x.classList.toggle('on', x === b)); afficher(); });
      H.$('#cl-pub', v).onclick = async () => {
        const fb = H.$('#cl-fb', v), p = H.$('#cl-p', v).value.trim(); if (!p) { fb.className = 'rp-bulle rpb-info'; fb.textContent = 'Choisis d\'abord un pseudo.'; return; }
        try { localStorage.setItem('h51-pseudo', p); } catch {}
        fb.className = 'rp-bulle rpb-info'; fb.textContent = 'Envoi…';
        try { const r = await H.foyer.poster({ type: 'score', ...monScore(), pseudo: p }); if (r.local) { fb.textContent = 'Le Foyer n\'est pas relié à Google : le classement reste sur cet appareil.'; } else if (r.ok) { fb.className = 'rp-bulle rpb-ok'; fb.textContent = '✔ Score publié !'; H.journal?.earn('celebre'); charger(); } else throw new Error(r.erreur); }
        catch (e) { fb.className = 'rp-bulle rpb-faute'; fb.textContent = 'Envoi impossible : ' + (e.message || 'erreur'); }
      };
      charger();
    },
  });
  H.classement = { monScore };
})();
