// Le point de collecte DEEE : trier le vieux matériel du hangar dans le bon bac.
// Le piège : tout ce qui contient des données doit passer par la destruction sécurisée.
(() => {
  const KEY = 'h51-recyclage';
  const load = () => { try { return { gains: 0, jours: {}, parties: 0, record: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { gains: 0, jours: {}, parties: 0, record: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const jour = () => new Date().toDateString();

  const BACS = {
    donnees: ['🔒', 'Destruction sécurisée', 'Tout ce qui garde des données', '#bb6bd9'],
    dangereux: ['☣️', 'Déchets dangereux', 'Piles, batteries, néons', '#eb5757'],
    reemploi: ['🔁', 'Réemploi', 'Fonctionne encore : don ou revente', '#6fcf7f'],
    recyclage: ['♻️', 'Recyclage', 'Cassé et sans données', '#56ccf2'],
  };
  // [emoji, objet, état, bac, explication]
  const OBJETS = [
    ['💽', 'Disque dur', 'retiré d\'un vieux PC de la compta', 'donnees', 'Un disque contient encore les fichiers, même « supprimés ». Effacement certifié ou broyage obligatoire.'],
    ['💾', 'Clé USB', 'trouvée dans un tiroir', 'donnees', 'Une clé peut contenir des données sensibles : on l\'efface de façon sécurisée ou on la détruit.'],
    ['📱', 'Smartphone pro', 'écran fissuré', 'donnees', 'Messages, comptes, photos : un téléphone se réinitialise et se chiffre avant tout départ, sinon destruction.'],
    ['🔲', 'SSD', 'sorti du serveur de fichiers', 'donnees', 'Les SSD gardent des données dans des zones cachées : effacement sécurisé du fabricant ou broyage.'],
    ['📇', 'Carte SIM', 'd\'un ancien employé', 'donnees', 'Elle est liée à une ligne et peut garder des contacts : on la découpe.'],
    ['🖨️', 'Imprimante multifonction', 'en panne', 'donnees', 'Piège ! Beaucoup de copieurs ont un disque dur interne qui garde les documents scannés.'],
    ['🔋', 'Batterie de portable', 'gonflée', 'dangereux', 'Une batterie lithium gonflée peut prendre feu : collecte spécialisée, jamais à la poubelle.'],
    ['🪫', 'Piles', 'des télécommandes', 'dangereux', 'Les piles contiennent des métaux lourds : bac de collecte dédié.'],
    ['💡', 'Tube néon', 'du plafond de l\'atelier', 'dangereux', 'Les tubes fluorescents contiennent du mercure.'],
    ['🔌', 'Onduleur', 'batterie au plomb usée', 'dangereux', 'La batterie au plomb est un déchet dangereux.'],
    ['🖥️', 'Écran 24 pouces', 'fonctionne parfaitement', 'reemploi', 'Un écran sans données qui marche peut resservir : don à une association ou une école.'],
    ['⌨️', 'Clavier', 'fonctionne, quelques miettes', 'reemploi', 'Un petit coup de nettoyage et il repart pour des années.'],
    ['🖱️', 'Souris sans fil', 'fonctionne', 'reemploi', 'Matériel fonctionnel et sans données : réemploi.'],
    ['🎧', 'Casque audio', 'fonctionne', 'reemploi', 'Il peut resservir à quelqu\'un d\'autre.'],
    ['🔗', 'Câbles RJ45', 'abîmés, connecteurs cassés', 'recyclage', 'Le cuivre et le plastique se recyclent.'],
    ['🧩', 'Carte mère', 'grillée', 'recyclage', 'Sans disque ni données, elle part au recyclage pour récupérer les métaux.'],
    ['🌀', 'Ventilateur', 'bloqué', 'recyclage', 'Cassé et sans données : recyclage.'],
    ['🖱️', 'Souris filaire', 'molette cassée', 'recyclage', 'Cassée et sans données : recyclage.'],
  ];
  const N = 10;

  let partie = null;
  const nouvelle = () => { const l = [...OBJETS].sort(() => Math.random() - .5).slice(0, N); partie = { l, k: 0, bons: 0, fb: null }; };

  H.view('recyclage', {
    title: 'Point de collecte DEEE', icon: 'recyclage', sub: 'Trier le vieux matériel', zone: 'Annexes',
    render(v) {
      const draw = () => {
        const s = load(), payee = !s.jours[jour()];
        let jeu;
        if (!partie) jeu = `<div class="card rc-debut"><div class="rc-tas">💽🔋🖥️⌨️📱🧩</div><h3>Une palette de vieux matériel vient d'arriver</h3><p>${N} objets à trier, un par un. ${payee ? 'Première partie du jour : <b>2 € par bon tri</b>.' : 'Tu as déjà été payé aujourd\'hui : cette partie est pour l\'entraînement.'}</p><button class="btn primary" data-trier>♻️ Commencer le tri</button></div>`;
        else if (partie.k >= N) jeu = `<div class="card rc-debut"><div class="rc-tas">${partie.bons === N ? '🏆' : partie.bons >= 7 ? '👍' : '📚'}</div><h3>${partie.bons}/${N} bien triés</h3><p>${partie.gain ? `+${partie.gain} € pour le hangar.` : 'Partie d\'entraînement.'} Rappel : <b>tout ce qui garde des données</b> (disques, SSD, clés, téléphones, copieurs) passe par la destruction sécurisée.</p><button class="btn primary" data-trier>Rejouer</button></div>`;
        else {
          const o = partie.l[partie.k];
          jeu = `<div class="rc-tapis"><div class="rc-progres">Objet ${partie.k + 1}/${N} · ${partie.bons} bon${partie.bons > 1 ? 's' : ''}</div><div class="rc-objet"><span>${o[0]}</span><b>${o[1]}</b><small>${o[2]}</small></div></div>
            <div class="rc-bacs">${Object.entries(BACS).map(([id, [e, n, d, c]]) => `<button class="rc-bac ${partie.fb && id === o[3] ? 'bon' : ''} ${partie.fb && partie.fb.choix === id && id !== o[3] ? 'faux' : ''}" style="--c:${c}" data-bac="${id}" ${partie.fb ? 'disabled' : ''}><span>${e}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div>
            ${partie.fb ? `<div class="rp-bulle rpb-${partie.fb.ok ? 'ok' : 'faute'}">${partie.fb.ok ? '✔ Bien trié !' : `✘ Non : ${BACS[o[3]][0]} ${BACS[o[3]][1]}.`} ${H.esc(o[4])} <button class="btn primary" data-suite style="margin-left:8px">Objet suivant →</button></div>` : ''}`;
        }
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Point de collecte DEEE</h1><p>Les déchets d'équipements électriques et électroniques (DEEE) ne vont jamais à la poubelle. Et en cybersécurité, un vieux disque dur jeté sans précaution, c'est une fuite de données offerte. À toi de trier !</p></div>${H.banner('recyclage', '#56ccf2')}</div>
          <div class="stats"><div class="stat"><b>${s.parties}</b><span>palettes triées</span></div><div class="stat"><b>${s.record}/${N}</b><span>meilleur score</span></div><div class="stat"><b>${s.gains} €</b><span>gagnés au tri</span></div></div>
          ${jeu}`;
        H.$('[data-trier]', v)?.addEventListener('click', () => { nouvelle(); draw(); });
        H.$$('[data-bac]', v).forEach(b => b.onclick = () => {
          const o = partie.l[partie.k], ok = b.dataset.bac === o[3];
          partie.fb = { ok, choix: b.dataset.bac }; if (ok) { partie.bons++; H.ambiance?.sound?.chime?.(); }
          draw();
        });
        H.$('[data-suite]', v)?.addEventListener('click', () => {
          partie.k++; partie.fb = null;
          if (partie.k >= N) {
            const s2 = load(); s2.parties++; s2.record = Math.max(s2.record, partie.bons);
            if (!s2.jours[jour()]) { s2.jours[jour()] = partie.bons; partie.gain = partie.bons * 2; s2.gains += partie.gain; }
            save(s2); H.journal?.log('recyclage', `Tri DEEE : ${partie.bons}/${N} objets bien triés`); H.journal?.earn('trieur'); if (partie.bons === N) H.journal?.earn('zero-fuite');
          }
          draw();
        });
      };
      draw();
    },
  });
  H.recyclage = { gains: () => load().gains, fait: () => !!load().jours[jour()] };
})();
