// Le laboratoire abandonné : une salle des années 80 restée fermée depuis l'arrêt du « Projet ÉCHO » (fictif).
// On fouille la pièce (objets cliquables), on lit l'histoire de la sécurité informatique,
// et on utilise le vieux terminal pour déverrouiller le dernier fichier.
(() => {
  const KEY = 'h51-abandonne';
  const load = () => { try { return { vus: {}, ouvert: false, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { vus: {}, ouvert: false, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  // objets de la pièce : [id, nom, texte]
  const OBJETS = {
    tableau: ['🧑‍🏫 Le tableau noir', 'À la craie, à moitié effacé : « Ne jamais oublier le premier. En 1971, sur l\'ARPANET, il sautait de machine en machine en affichant : I\'M THE ______ : CATCH ME IF YOU CAN. » Dessous, souligné deux fois : « mot de passe = son nom ».'],
    disquettes: ['💾 La boîte de disquettes', 'Des disquettes 5¼ pouces étiquetées « BRAIN — NE PAS DÉMARRER ». En 1986, Brain fut l\'un des premiers virus pour PC : il se cachait dans le secteur de démarrage des disquettes. Les disquettes passaient de main en main… et le virus avec.'],
    journal: ['📓 Le carnet du chercheur', '« 3 novembre 1988. Tout le réseau universitaire est à genoux. Un ver se recopie partout, encore et encore. » C\'est le ver Morris : une erreur de conception le faisait réinfecter les mêmes machines, qui finissaient saturées. Son auteur fut le premier condamné aux États-Unis au titre de la loi sur la fraude informatique.'],
    photo: ['🖼️ La photo jaunie', 'L\'équipe du Projet ÉCHO devant une baie de serveurs, 1989. Au dos : « ÉCHO écoutait tout le réseau pour reconnaître les attaques avant qu\'elles ne frappent. » Une idée qu\'on appellera plus tard un système de détection d\'intrusion (IDS).'],
    ecran: ['🖥️ Le vieux terminal', 'Un écran vert qui grésille. Contre toute attente, il s\'allume encore. Tape <code>help</code> dans le terminal ci-dessous.'],
  };
  const FICHIERS = {
    'LISEZMOI.TXT': 'PROJET ECHO - LABORATOIRE 7\nAcces reserve. Tout fichier .dat est chiffre.\nPour l\'ouvrir : unlock <mot de passe>\nLe mot de passe est ecrit quelque part dans la salle.',
    'journal_1989.txt': '12/03/1989 : ECHO detecte sa premiere intrusion reelle.\n02/06/1989 : budget coupe. Le labo ferme a la fin du mois.\n30/06/1989 : j\'ai tout mis dans echo.dat. Que quelqu\'un s\'en souvienne.',
    'echo.dat': null,
  };
  const ECHO = 'ECHO.DAT - DECHIFFRE\n-----------------------------\nSi tu lis ceci, le hangar n\'a pas oublie.\nLecon d\'ECHO : on ne protege bien que ce qu\'on observe.\nJournaux, alertes, curiosite : c\'est tout le metier.\n\n-- Dr. M. Aubertin, Laboratoire 7, 1989\n\n[+] Prime de decouverte : 30 EUR\n[+] Insigne : Archeologue numerique';

  let lignes = ['ECHO-OS v1.3  (c) 1988 Laboratoire 7', 'Tape help pour la liste des commandes.', ''], choix = null;

  function commande(txt) {
    const [cmd, ...args] = txt.trim().split(/\s+/), arg = args.join(' '), s = load();
    lignes.push('> ' + txt);
    switch ((cmd || '').toLowerCase()) {
      case '': break;
      case 'help': lignes.push('help, ls, cat <fichier>, unlock <mot>, whoami, date, clear'); break;
      case 'ls': lignes.push(Object.keys(FICHIERS).map(f => f + (f === 'echo.dat' && !s.ouvert ? '  [CHIFFRE]' : '')).join('\n')); break;
      case 'whoami': lignes.push('invite (session de maintenance)'); break;
      case 'date': lignes.push('30/06/1989 23:59 (l\'horloge s\'est arretee)'); break;
      case 'clear': lignes = []; break;
      case 'cat': {
        const f = Object.keys(FICHIERS).find(x => x.toLowerCase() === arg.toLowerCase());
        if (!f) lignes.push('cat: ' + (arg || '?') + ' : fichier introuvable');
        else if (f === 'echo.dat') lignes.push(s.ouvert ? ECHO : '%$#@!&*... donnees chiffrees. Utilise unlock <mot de passe>.');
        else lignes.push(FICHIERS[f]);
        break;
      }
      case 'unlock':
        if (s.ouvert) lignes.push('echo.dat est deja dechiffre. cat echo.dat');
        else if (arg.toLowerCase() === 'creeper') { s.ouvert = true; s.gains += 30; save(s); lignes.push('ACCES ACCORDE. echo.dat dechiffre.\nTape : cat echo.dat'); H.journal?.log('abandonne', 'Laboratoire abandonné : echo.dat déchiffré'); H.journal?.earn('echo-dechiffre'); H.ambiance?.sound?.chime?.(); }
        else lignes.push('MOT DE PASSE INCORRECT.' + (arg ? '' : ' Usage : unlock <mot>'));
        break;
      default: lignes.push(cmd + ' : commande inconnue. Tape help.');
    }
    if (lignes.length > 80) lignes = lignes.slice(-80);
  }

  function scene(vus) {
    const zone = (id, x, y, w, h) => `<rect class="ab-zone ${vus[id] ? 'vu' : ''}" data-obj="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" tabindex="0" role="button" aria-label="${OBJETS[id][0].replace(/^\S+\s/, '')}"/>`;
    return `<svg class="ab-svg" viewBox="0 0 800 380" role="img" aria-label="Le laboratoire abandonné">
      <rect width="800" height="380" fill="#1a1f1e"/><rect y="290" width="800" height="90" fill="#2b2620"/>
      <g opacity=".9"><rect x="590" y="20" width="180" height="200" fill="#3b4a47"/><rect x="596" y="26" width="80" height="90" fill="#9fb5a8" opacity=".35"/><rect x="684" y="26" width="80" height="90" fill="#9fb5a8" opacity=".3"/><rect x="596" y="124" width="80" height="90" fill="#9fb5a8" opacity=".25"/><rect x="684" y="124" width="80" height="90" fill="#9fb5a8" opacity=".2"/><path class="ab-rayon" d="M590 30L420 380H560L770 200z" fill="#d8e4c8" opacity=".07"/></g>
      <rect x="40" y="30" width="230" height="130" fill="#1f2b25" stroke="#6b5a3a" stroke-width="6"/><g font-family="Comic Sans MS,cursive" font-size="12" fill="#e8e8d8" opacity=".75"><text x="56" y="62">I'M THE ______ :</text><text x="56" y="82">CATCH ME IF YOU CAN</text><text x="56" y="110">1971 · ARPANET</text><text x="56" y="138">mdp = son nom</text></g>
      <rect x="20" y="230" width="560" height="14" fill="#5a4a36"/><rect x="30" y="244" width="12" height="60" fill="#4a3c2c"/><rect x="560" y="244" width="12" height="60" fill="#4a3c2c"/>
      ${[0, 1, 2].map(i => `<g transform="translate(${70 + i * 150} 140)"><rect width="110" height="90" rx="10" fill="#cfc6a8"/><rect x="10" y="10" width="90" height="62" rx="6" fill="#0c1a10"/>${i === 1 ? '<g class="ab-texte" fill="#5cff8a" font-family="ui-monospace,monospace" font-size="7"><text x="16" y="24">ECHO-OS v1.3</text><text x="16" y="34">&gt; _</text></g>' : '<path d="M20 20l70 40M30 60l50-30" stroke="#203a28" stroke-width="1"/>'}<rect x="40" y="90" width="30" height="10" fill="#b0a888"/></g>`).join('')}
      <g transform="translate(300 250)"><rect width="70" height="40" fill="#8a6a44"/><rect x="6" y="-10" width="10" height="18" fill="#222"/><rect x="18" y="-12" width="10" height="20" fill="#333"/><rect x="30" y="-9" width="10" height="17" fill="#222"/><text x="35" y="26" text-anchor="middle" font-size="7" fill="#f4e4c0">BRAIN</text></g>
      <g transform="translate(110 256) rotate(-8)"><rect width="60" height="40" fill="#7a2f2a"/><rect x="4" y="4" width="52" height="32" fill="#e8dcc0"/><path d="M10 14h40M10 22h36M10 30h30" stroke="#888" stroke-width="1"/></g>
      <g transform="translate(470 40)"><rect width="90" height="66" fill="#d8c79a"/><rect x="6" y="6" width="78" height="44" fill="#8a7a5a"/>${[0, 1, 2, 3].map(i => `<circle cx="${20 + i * 17}" cy="28" r="6" fill="#5a4a36"/>`).join('')}<text x="45" y="60" text-anchor="middle" font-size="7" fill="#5a4a36">ÉQUIPE ÉCHO 1989</text></g>
      ${Array.from({ length: 14 }, (_, i) => `<path d="M${40 + i * 40} 244 q 20 ${40 + (i % 3) * 20} ${10 + i % 4 * 10} ${60 + i % 2 * 30}" stroke="#2a2a2a" stroke-width="2" fill="none"/>`).join('')}
      <circle class="ab-poussiere" cx="500" cy="200" r="1.5" fill="#fff" opacity=".3"/><circle class="ab-poussiere d2" cx="650" cy="150" r="1" fill="#fff" opacity=".3"/>
      ${zone('tableau', 36, 26, 238, 138)}${zone('ecran', 216, 136, 118, 108)}${zone('disquettes', 296, 232, 80, 60)}${zone('journal', 100, 244, 78, 56)}${zone('photo', 466, 36, 98, 74)}
    </svg>`;
  }

  H.view('abandonne', {
    title: 'Le laboratoire abandonné', icon: 'abandonne', sub: 'Projet ÉCHO, 1989', zone: 'Zone restreinte',
    render(v) {
      const draw = (garder) => {
        const s = load(), n = Object.keys(s.vus).length;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#6fcf7f">🚧 Zone restreinte</div><h1>Le laboratoire abandonné</h1><p>Au bout d'un couloir condamné, une porte s'ouvre sur une salle figée en 1989 : écrans cathodiques, câbles partout, poussière dans la lumière. C'était le laboratoire du « Projet ÉCHO ». Fouille la pièce (clique sur les objets) et fais parler le vieux terminal.</p></div>${H.banner('abandonne', '#6fcf7f')}</div>
          <div class="card ab-cadre">${scene(s.vus)}<p class="hint">${n}/${Object.keys(OBJETS).length} objets examinés${s.ouvert ? ' · 🔓 echo.dat déchiffré' : ''}</p>${choix ? `<div class="ab-fiche"><h3>${OBJETS[choix][0]}</h3><p>${OBJETS[choix][1]}</p></div>` : '<p class="hint">👆 Clique sur le tableau noir, le terminal, les disquettes, le carnet ou la photo.</p>'}</div>
          <div class="card"><h3>🖥️ Terminal ECHO-OS</h3><div class="ab-term" id="ab-term"><pre>${H.esc(lignes.join('\n'))}</pre><div class="ab-ligne"><span>&gt;</span><input id="ab-in" autocomplete="off" spellcheck="false" aria-label="Commande"></div></div></div>`;
        const t = H.$('#ab-term', v); t.scrollTop = t.scrollHeight;
        const inp = H.$('#ab-in', v);
        inp.onkeydown = e => { if (e.key === 'Enter') { commande(inp.value); draw(true); } };
        t.onclick = () => inp.focus();
        if (garder) inp.focus({ preventScroll: true });
        H.$$('[data-obj]', v).forEach(z => { const go = () => { choix = z.dataset.obj; const s2 = load(); if (!s2.vus[choix]) { s2.vus[choix] = 1; save(s2); H.journal?.log('abandonne', `Laboratoire abandonné : ${OBJETS[choix][0].replace(/^\S+\s/, '')} examiné`); } if (Object.keys(OBJETS).every(k => s2.vus[k])) H.journal?.earn('fouilleur'); draw(); }; z.onclick = go; z.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
      };
      draw();
    },
  });
  H.abandonne = { gains: () => load().gains, ouvert: () => load().ouvert };
})();
