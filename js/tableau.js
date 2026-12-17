// Tableau d'affichage à palettes du hall, comme dans les gares : l'état du hangar en direct
(() => {
  const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:/·.-+%€°!?';
  const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 :/·.\-+%€°!?]/g, ' ');
  let el = null, iv = 0;
  const hh = d => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  function lignes() {
    const L = [];
    if (H.quai) { const prochaine = new Date((H.quai.slotNow() + 1) * 30 * 60e3); L.push(['📦', 'QUAI', `PROCHAINE LIVRAISON ${hh(prochaine)}`, H.quai.waiting() ? `${H.quai.waiting()} COLIS` : 'A JOUR', H.quai.waiting() ? 'jaune' : 'vert', '#quai']); }
    if (H.soussol) { const p = H.soussol.active(); L.push(['⚡', 'SOUS-SOL', p ? `PANNE : ${H.soussol.NOMS[p.lieu]}` : 'TOUS SYSTEMES OK', p ? 'ALERTE' : 'RAS', p ? 'rouge' : 'vert', p ? '#' + p.lieu : '#datacenter']); }
    if (H.securite) { const a = H.securite.alerte(); L.push(['🚨', 'SECURITE', a ? 'INTRUSION : BADGE ANORMAL' : 'AUCUNE INTRUSION', a ? 'ALERTE' : 'RAS', a ? 'rouge' : 'vert', '#securite']); }
    const m = H.meteoReelle?.infos(); L.push(['🌦️', 'METEO', m ? `${m.ville} ${m.temp}°C ${m.libelle}` : `PISTE : ${({ degage: 'CIEL DEGAGE', nuageux: 'NUAGEUX', pluie: 'PLUIE', brouillard: 'BROUILLARD', neige: 'NEIGE' })[H.exterior?.meteo()] || ''}`, m ? `SOLEIL ${m.coucher}` : 'SIMULEE', 'bleu', '#regie']);
    if (H.equipe) { const q = H.equipe.quetes(), g = H.equipe.grade(); L.push(['🎯', 'QUETES', `${q.filter(x => x.ok).length}/3 CETTE SEMAINE`, g.nom, 'jaune', '#quetes']); }
    try { const r = JSON.parse(localStorage.getItem('h51-reparation') || '{}'); L.push(['🔧', 'ATELIER', `${H.reparation?.TICKETS.length || 0} TICKETS AU COMPTOIR`, `CAISSE ${r.caisse || 0}€`, 'vert', '#reparation']); } catch {}
    if (H.surprises) L.push(['🎁', H.surprises.avent() ? 'AVENT' : 'CADEAU', H.surprises.avent() ? `J-${Math.max(0, 25 - new Date().getDate())} AVANT NOEL` : 'CADEAU DU JOUR', H.surprises.dispo() ? 'A OUVRIR' : 'OUVERT', H.surprises.dispo() ? 'rouge' : 'vert', '#calendrier']);
    { const d = new Date(); if (d.getMonth() === 11 && d.getDate() >= 25) L.push(['🥂', 'NOUVEL AN', `J-${32 - d.getDate()} AVANT ${d.getFullYear() + 1}`, 'BIENTOT', 'jaune', '#']); }
    if (H.serre) { const p = H.serre.pretes(), so = H.serre.soif(); L.push(['🌱', 'SERRE', p ? `${p} RECOLTE(S) PRETE(S)` : so ? `${so} PLANTE(S) ASSOIFFEE(S)` : 'TOUT POUSSE BIEN', p ? 'A RECOLTER' : so ? 'A ARROSER' : 'OK', p ? 'vert' : so ? 'jaune' : 'vert', '#serre']); }
    if (H.pneumatique) { const n = H.pneumatique.dispo(); L.push(['📜', 'TUBE', n ? `${n} CAPSULE(S) A DECODER` : 'TOUTES DECODEES', n ? 'NOUVEAU' : 'OK', n ? 'jaune' : 'vert', '#pneumatique']); }
    if (H.quiz) { const r = H.quiz.restantes(); L.push(['🧠', 'QUIZ', r ? `${r} QUESTION(S) DU JOUR` : 'TERMINE POUR AUJOURD HUI', `SERIE ${H.quiz.serie()} J`, r ? 'jaune' : 'vert', '#quiz']); }
    if (H.incidents) { const n = H.incidents.ouverts().length; L.push(['🚨', 'INCIDENTS', n ? `${n} INCIDENT(S) OUVERT(S)` : 'AUCUN INCIDENT', n ? 'EN COURS' : 'RAS', n ? 'rouge' : 'vert', '#incidents']); }
    if (H.reco) { const vol = H.reco.enVol(), r = H.reco.sortiesRestantes(); L.push(['🛸', 'DRONE RECO', vol ? 'EN VOL' : r > 0 ? `${r} SORTIE(S) DISPONIBLE(S)` : 'BATTERIE A PLAT', vol ? 'EN VOL' : r > 0 ? 'PRET' : 'DEMAIN', vol ? 'bleu' : r > 0 ? 'vert' : 'jaune', '#reconnaissance']); }
    if (H.courrier) { const n = H.courrier.nouvelle(); L.push(['✉️', 'COURRIER', n ? '1 NOUVELLE LETTRE' : 'BOITE VIDE', n ? 'A LIRE' : 'LU', n ? 'jaune' : 'vert', '#boiteauxlettres']); }
    if (H.motdujour) { const f = H.motdujour.fait(); L.push(['🔤', 'MOT DU JOUR', f ? 'PARTIE TERMINEE' : '5 LETTRES A DEVINER', f ? 'OK' : '6 ESSAIS', f ? 'vert' : 'jaune', '#motdujour']); }
    if (H.boutique) { const p = H.boutique.promo(), sans = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); L.push(['🛍️', 'BOUTIQUE', `PROMO -30% : ${sans(p[2])}`, `SOLDE ${H.boutique.solde()}€`, 'jaune', '#boutique']); }
    const n = H.nuit?.actif() ? 'VEILLE DE NUIT' : 'HANGAR OUVERT'; L.push(['🕐', 'HANGAR', n, H.ambiance?.periode ? H.ambiance.periode().nom : '', 'bleu', '#']);
    return L;
  }
  function cellules(txt, n) { const t = norm(txt).slice(0, n).padEnd(n, ' '); return t; }
  function rendre(premier) {
    if (!el || !el.isConnected) return stop();
    const L = lignes(), etroit = innerWidth < 760, n1 = etroit ? 20 : 30, n2 = etroit ? 0 : 14;
    L.forEach(([ic, lab, val, etat, coul, lien], k) => {
      let row = el.querySelector(`[data-l="${k}"]`);
      if (!row) { row = document.createElement('a'); row.className = 'tb-row'; row.dataset.l = k; row.innerHTML = `<span class="tb-ic"></span><span class="tb-lab"></span><span class="tb-val"></span><span class="tb-etat"></span>`; el.querySelector('.tb-rows').appendChild(row); }
      row.href = lien; row.querySelector('.tb-ic').textContent = ic; row.querySelector('.tb-lab').textContent = lab;
      row.querySelector('.tb-etat').className = 'tb-etat ' + coul;
      [['.tb-val', val, n1], ['.tb-etat', etat, n2]].forEach(([sel, txt, n]) => {
        const box = row.querySelector(sel), cible = cellules(txt, n);
        if (box.children.length !== n) box.innerHTML = Array.from({ length: n }, () => '<i> </i>').join('');
        [...box.children].forEach((c, i) => {
          const fin = cible[i]; if (c.textContent === fin && !premier) return;
          if (premier && fin === ' ') { c.textContent = ' '; return; }
          // la palette tourne quelques crans avant de tomber sur la bonne lettre
          let tours = 2 + Math.floor(Math.random() * 5); c.classList.add('flip');
          const t = setInterval(() => { c.textContent = --tours > 0 ? CH[Math.floor(Math.random() * CH.length)] : fin; if (tours <= 0) { clearInterval(t); c.classList.remove('flip'); } }, 70);
        });
      });
    });
  }
  function stop() { clearInterval(iv); el = null; }
  H.tableau = {
    hall(host) {
      stop(); const pa = document.querySelector('.pa'); if (!host) return;
      el = document.createElement('div'); el.className = 'tableau'; el.setAttribute('aria-label', 'Tableau d\'affichage du hangar');
      el.innerHTML = '<div class="tb-tete"><span>TABLEAU D\'AFFICHAGE</span><span class="tb-h"></span></div><div class="tb-rows"></div>';
      (pa || host).insertAdjacentElement(pa ? 'afterend' : 'beforebegin', el);
      const horloge = () => { const h = el?.querySelector('.tb-h'); if (h) h.textContent = new Date().toLocaleTimeString('fr-FR'); };
      rendre(true); horloge(); iv = setInterval(() => { horloge(); if (new Date().getSeconds() % 5 === 0) rendre(false); }, 1000);
    },
    stop,
  };
})();
