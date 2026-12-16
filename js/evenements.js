// Événements du hangar : situations surprises à choix, coupure de courant à la lampe torche, code secret
(() => {
  const KEY = 'h51-evenements';
  const load = () => { try { return { ok: 0, total: 0, bonus: 0, vus: [], ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ok: 0, total: 0, bonus: 0, vus: [] }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  /* ================= ÉVÉNEMENTS SURPRISES ================= */
  const EVS = [
    ['talonnage', '🚪', 'Quelqu\'un te suit de près', 'Un livreur, les bras chargés de cartons, arrive juste derrière toi à la porte badgée et te sourit pour que tu lui tiennes la porte.', [
      ['Je lui tiens la porte, il est chargé', false, 'C\'est le « talonnage » (tailgating) : la façon la plus simple d\'entrer sans badge. Être poli ne doit pas ouvrir les portes.'],
      ['Je lui propose de poser ses cartons à l\'accueil, qui l\'enregistrera', true, 'Exact : on reste aimable, mais chaque personne passe par l\'accueil ou badge elle-même.'],
      ['Je fais semblant de ne pas le voir', false, 'Il entrera sans doute derrière quelqu\'un d\'autre. Mieux vaut l\'orienter vers l\'accueil.']]],
    ['support', '📞', 'Appel du « support Microsoft »', 'Ton téléphone sonne : « Bonjour, support Microsoft, votre PC envoie des virus. Installez AnyDesk et donnez-moi le code, je vais le nettoyer. »', [
      ['J\'installe, ils ont l\'air sérieux', false, 'Microsoft n\'appelle jamais spontanément. Avec AnyDesk, l\'escroc prend le contrôle de ton PC (et souvent de ton compte bancaire).'],
      ['Je raccroche et je préviens le service informatique', true, 'Bonne réaction : on raccroche, et on signale l\'appel pour que les collègues soient prévenus.'],
      ['Je lui demande son nom pour vérifier', false, 'Il donnera un faux nom sans hésiter. Raccrocher, c\'est la seule bonne vérification.']]],
    ['president', '💼', 'Mail urgent du directeur', '« Je suis en réunion, j\'ai besoin de 5 cartes cadeaux de 100 € pour un client, envoie-moi les codes vite. C\'est confidentiel. » L\'adresse est directeur.hangar51@gmail.com.', [
      ['J\'achète vite, c\'est le directeur', false, 'C\'est l\'arnaque au président : urgence, secret, cartes cadeaux, adresse personnelle. Toutes les alarmes sont au rouge.'],
      ['J\'appelle le directeur sur son numéro habituel pour vérifier', true, 'Parfait : on vérifie par un autre canal que l\'on connaît déjà, jamais en répondant au mail.'],
      ['Je réponds au mail pour lui demander confirmation', false, 'L\'escroc confirmera bien sûr. On vérifie par un autre moyen (téléphone connu, en personne).']]],
    ['qrcode', '🔳', 'Un QR code sur la machine à café', 'Un autocollant tout neuf sur la machine à café : « Paiement sans contact : scannez ce QR code et entrez votre carte bancaire ».', [
      ['Je scanne, c\'est pratique', false, 'C\'est du « quishing » : un faux QR code collé par-dessus mène à un faux site de paiement.'],
      ['Je ne scanne pas et je signale l\'autocollant', true, 'Oui : un QR code collé à la va-vite sur un appareil public doit éveiller la méfiance.'],
      ['Je scanne mais je regarde l\'adresse avant de payer', false, 'C\'est mieux que rien, mais le plus sûr est de ne pas scanner et de signaler.']]],
    ['ecran', '🖥️', 'Un poste resté ouvert', 'Un collègue est parti déjeuner en laissant sa session ouverte, sa messagerie affichée.', [
      ['Je verrouille son écran (Windows + L) et je lui dis gentiment', true, 'Bien vu : un poste ouvert, c\'est son identité accessible à n\'importe qui.'],
      ['J\'envoie un mail « je paie les croissants » depuis son compte', false, 'C\'est une blague classique, mais ça reste utiliser le compte de quelqu\'un d\'autre. On verrouille simplement.'],
      ['Ce n\'est pas mon problème', false, 'N\'importe qui passant par là pourrait lire ou envoyer des mails à sa place.']]],
    ['postit', '📝', 'Un post-it sous le clavier', 'En empruntant un poste, tu trouves un post-it collé sous le clavier : « admin / Hangar51! ».', [
      ['Je le laisse, ça peut servir', false, 'Un mot de passe sur papier, c\'est un mot de passe connu de tous ceux qui passent.'],
      ['Je préviens le propriétaire pour qu\'il change ce mot de passe et utilise un gestionnaire', true, 'Exact : le mot de passe doit être changé (il est compromis) et rangé dans un gestionnaire de mots de passe.'],
      ['Je le jette à la poubelle', false, 'Il reste valable, et quelqu\'un l\'a peut-être déjà vu. Il faut le changer.']]],
    ['pj', '📎', 'Une facture en pièce jointe', 'Un mail d\'un fournisseur inconnu : « Votre facture impayée en pièce jointe : facture_2026.pdf.exe ».', [
      ['J\'ouvre pour voir de quelle facture il s\'agit', false, '« .pdf.exe » : c\'est un programme déguisé en PDF. L\'ouvrir lance le logiciel malveillant.'],
      ['Je ne l\'ouvre pas et je signale le mail comme hameçonnage', true, 'Bien vu : la double extension trahit le piège.'],
      ['Je le transfère à un collègue pour avis', false, 'Tu propages le piège. On signale au service informatique sans transférer.']]],
    ['wifi', '📶', 'Un Wi-Fi gratuit « Hangar51-Free »', 'Ton ordinateur propose un nouveau réseau ouvert « Hangar51-Free », sans mot de passe. Le Wi-Fi officiel est « H51-Pro ».', [
      ['Je m\'y connecte, il est plus rapide', false, 'Un réseau au nom proche, ouvert, apparu d\'un coup : c\'est souvent un faux point d\'accès pour espionner le trafic.'],
      ['Je reste sur le réseau officiel et je signale le faux réseau', true, 'Oui : un « evil twin » doit être signalé pour être localisé et coupé.'],
      ['Je m\'y connecte mais seulement pour regarder des vidéos', false, 'Le simple fait de se connecter expose l\'appareil. On reste sur le réseau officiel.']]],
    ['mdp', '🔑', 'Un collègue a besoin de ton mot de passe', '« Mon compte est bloqué et je dois finir le rapport avant 14 h. Tu peux me donner ton mot de passe deux minutes ? »', [
      ['Je lui donne, c\'est un collègue de confiance', false, 'Un mot de passe est personnel : tout ce qu\'il fera sera fait en ton nom.'],
      ['Je refuse gentiment et je l\'aide à contacter le support pour débloquer son compte', true, 'Exactement : on aide, mais sans partager son identité.'],
      ['Je me connecte pour lui et je le laisse travailler sur ma session', false, 'Même chose : il agit avec tes droits. Le support débloque son compte.']]],
    ['mfa', '📲', 'Une demande de connexion inattendue', 'Ton téléphone affiche : « Approuver la connexion à votre compte ? » alors que tu n\'essaies pas de te connecter. C\'est la quatrième fois ce matin.', [
      ['J\'approuve pour que ça s\'arrête', false, 'C\'est la « fatigue MFA » : l\'attaquant a ton mot de passe et compte sur ta lassitude.'],
      ['Je refuse, je change mon mot de passe et je préviens le service informatique', true, 'Parfait : quelqu\'un connaît ton mot de passe, il faut le changer tout de suite.'],
      ['J\'ignore la notification', false, 'Refuser ne suffit pas : ton mot de passe est connu, il faut le changer.']]],
    ['majpopup', '⚠️', 'Une mise à jour « urgente »', 'Une fenêtre surgit sur un site d\'actualité : « Votre navigateur est obsolète ! Téléchargez la mise à jour Chrome_update.exe ».', [
      ['Je télécharge, la sécurité c\'est important', false, 'Les navigateurs se mettent à jour tout seuls ou depuis leurs menus, jamais via une fenêtre sur un site web.'],
      ['Je ferme la page et je vérifie les mises à jour depuis le menu du navigateur', true, 'Bien vu : les vraies mises à jour passent par le navigateur lui-même.'],
      ['Je clique sur « Plus tard »', false, 'Même le bouton « plus tard » peut lancer le téléchargement. On ferme l\'onglet.']]],
    ['usb', '💾', 'Une clé USB « Salaires 2027 »', 'Sur la table de la cafétéria, une clé USB étiquetée « Salaires 2027 — CONFIDENTIEL ».', [
      ['Je la branche pour retrouver son propriétaire', false, 'C\'est exactement l\'appât : la curiosité. Une clé piégée peut infecter le poste dès qu\'on la branche.'],
      ['Je la remets au service informatique sans la brancher', true, 'Exact : elle sera analysée sur une machine isolée.'],
      ['Je la jette', false, 'Mieux que la brancher, mais le SOC voudra savoir qui a déposé un appât dans le hangar.']]],
  ];
  let ouvert = false;
  function lancer(force) {
    if (ouvert) return; const s = load();
    const restant = EVS.filter(e => !s.vus.includes(e[0])), pool = restant.length ? restant : EVS;
    const ev = pool[Math.floor(Math.random() * pool.length)];
    ouvert = true; H.ambiance?.sound?.chime?.();
    const m = document.createElement('div'); m.className = 'ev-voile'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="ev-carte"><div class="ev-tag">⚡ ÉVÉNEMENT DANS LE HANGAR</div><div class="ev-e">${ev[1]}</div><h2></h2><p class="ev-sit"></p><div class="ev-choix">${ev[4].map((c, i) => `<button class="rp-c" data-i="${i}"></button>`).join('')}</div><div class="ev-res"></div><div class="row" style="justify-content:flex-end"><button class="btn" data-ferme>${force ? 'Fermer' : 'Plus tard'}</button></div></div>`;
    m.querySelector('h2').textContent = ev[2]; m.querySelector('.ev-sit').textContent = ev[3];
    m.querySelectorAll('[data-i]').forEach(b => { b.textContent = ev[4][+b.dataset.i][0]; b.onclick = () => {
      const [, ok, pourquoi] = ev[4][+b.dataset.i], s2 = load(); s2.total++; if (ok) { s2.ok++; s2.bonus += 15; } if (!s2.vus.includes(ev[0])) s2.vus.push(ev[0]); save(s2);
      m.querySelectorAll('[data-i]').forEach(x => { x.disabled = true; if (ev[4][+x.dataset.i][1]) x.classList.add('bon'); }); if (!ok) b.classList.add('faux');
      const r = m.querySelector('.ev-res'); r.className = 'ev-res rp-bulle ' + (ok ? 'rpb-ok' : 'rpb-faute'); r.textContent = (ok ? '✔ Bonne réaction ! +15 € pour la boutique. ' : '✘ ') + pourquoi;
      m.querySelector('[data-ferme]').textContent = 'Continuer';
      H.journal?.log('evenement', `${ev[2]} : ${ok ? 'bonne réaction' : 'mauvaise réaction'}`);
      if (s2.ok >= 1) H.journal?.earn('reflexe'); if (s2.vus.length >= EVS.length) H.journal?.earn('vigilance-totale');
    }; });
    const fermer = () => { m.remove(); ouvert = false; document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') fermer(); };
    m.querySelector('[data-ferme]').onclick = fermer; document.addEventListener('keydown', esc);
    document.body.appendChild(m); m.querySelector('[data-i]').focus();
  }
  // de temps en temps, quand on se promène dans le hall
  let prochain = Date.now() + (4 + Math.random() * 4) * 60e3;
  setInterval(() => {
    if (Date.now() < prochain || document.hidden || H.current !== 'hall' || document.querySelector('.vg, .ev-voile')) return;
    prochain = Date.now() + (8 + Math.random() * 8) * 60e3; lancer(false);
  }, 15000);

  /* ================= COUPURE DE COURANT (lampe torche) ================= */
  let voile = null;
  function coupure() {
    const p = H.soussol?.active(), on = !!p && p.lieu === 'groupe' && H.current === 'hall';
    document.documentElement.classList.toggle('coupure', on);
    const host = document.querySelector('.hangar');
    if (on && host && (!voile || !voile.isConnected)) {
      voile = document.createElement('div'); voile.className = 'coupure-voile'; voile.setAttribute('aria-hidden', 'true');
      voile.innerHTML = '<div class="coupure-msg">⚡ COUPURE DE COURANT · le groupe électrogène est en panne · éclairage de secours seulement</div>';
      host.appendChild(voile);
      voile.style.setProperty('--mx', '50%'); voile.style.setProperty('--my', (scrollY + innerHeight / 2 - host.getBoundingClientRect().top - scrollY) + 'px');
      H.journal?.earn('lampe-torche');
    }
    if (!on && voile) { voile.remove(); voile = null; }
  }
  // la lampe torche suit la souris (ou le doigt)
  const suit = e => { if (!voile || !voile.isConnected) return; const r = voile.parentElement.getBoundingClientRect(), pt = e.touches ? e.touches[0] : e; voile.style.setProperty('--mx', (pt.clientX - r.left) + 'px'); voile.style.setProperty('--my', (pt.clientY - r.top) + 'px'); };
  document.addEventListener('pointermove', suit, { passive: true }); document.addEventListener('touchmove', suit, { passive: true });
  setInterval(coupure, 3000);

  /* ================= CODE SECRET ================= */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let pos = 0;
  document.addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea, select')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === KONAMI[pos] ? pos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (pos === KONAMI.length) { pos = 0; matrix(); }
  });
  function matrix() {
    if (document.querySelector('.matrix')) return;
    const c = document.createElement('canvas'); c.className = 'matrix'; document.body.appendChild(c);
    const x = c.getContext('2d'), w = c.width = innerWidth, h = c.height = innerHeight, col = Math.floor(w / 16), y = Array(col).fill(0).map(() => Math.random() * -50);
    const car = 'アカサタナハマヤラワ0123456789ABCDEFH51ｱｲｳｴｵ';
    H.toast?.('🟩 Code secret trouvé : bienvenue dans la Matrice du hangar.'); H.journal?.earn('neo'); H.journal?.log('evenement', 'Code secret trouvé : mode Matrice');
    let n = 0; const go = () => {
      x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 0, w, h); x.font = '15px monospace';
      y.forEach((v, i) => { x.fillStyle = Math.random() < .05 ? '#e8ffe8' : '#2bdc5c'; x.fillText(car[Math.floor(Math.random() * car.length)], i * 16, v * 16); y[i] = v * 16 > h && Math.random() > .97 ? 0 : v + 1; });
      if (++n < 520) requestAnimationFrame(go); else { c.classList.add('fin'); setTimeout(() => c.remove(), 900); }
    };
    go(); c.onclick = () => { n = 520; };
  }

  // le 1er janvier, de minuit à minuit vingt : feux d'artifice automatiques et vœux au haut-parleur
  let dernierFeu = 0;
  setInterval(() => {
    const d = new Date(); if (d.getMonth() !== 0 || d.getDate() !== 1 || d.getHours() !== 0 || d.getMinutes() > 20 || H.current !== 'hall' || Date.now() - dernierFeu < 90e3) return;
    if (!dernierFeu) H.ambiance?.announce?.(`Bonne année ${d.getFullYear()} à toute l'équipe du Hangar 51 ! Pensez à changer vos mots de passe… et à bien vous reposer.`);
    dernierFeu = Date.now(); H.boutique?.feu(); H.journal?.earn('bonne-annee');
  }, 10000);
  H.evenements = { lancer, bonus: () => load().bonus, matrix, EVS };
})();
