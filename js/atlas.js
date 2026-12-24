// Atlas — l'assistant IA du hangar
const Atlas = (() => {
  const cfg = Object.assign({ engine: 'offline', url: '', model: '', key: '' }, (() => { try { return JSON.parse(localStorage.getItem('h51-atlas') || '{}'); } catch { return {}; } })());
  const history = []; let room = 'hall';
  // personnalités d'Atlas : [nom, emoji, ton pour le modèle, phrase d'introduction hors ligne]
  const PERSONAS = {
    instructeur: ['Instructeur', '🎓', 'Tu es un professeur patient : tu expliques pas à pas, avec des analogies simples, et tu termines par une petite question pour vérifier la compréhension.', 'Reprenons calmement, étape par étape.'],
    soc: ['Analyste SOC', '🛡️', 'Tu es un analyste SOC : tu raisonnes en alertes, journaux, indicateurs de compromission et priorités de traitement.', 'Analyse SOC : voici ce que je regarderais en premier.'],
    enqueteur: ['Enquêteur', '🕵️', 'Tu es un enquêteur DFIR : tu poses des hypothèses, tu cherches les preuves et tu reconstitues la chronologie.', 'Mon hypothèse de travail, et les preuves à chercher :'],
    technicien: ['Technicien', '🔧', 'Tu es un technicien de terrain : réponses très concrètes, commandes exactes, procédures courtes.', 'Concrètement, voilà comment faire.'],
    directeur: ['Directeur', '🗝️', 'Tu es le directeur du hangar : tu donnes une vue d\'ensemble, les risques, les priorités et les décisions à prendre.', 'Vue d\'ensemble et priorités :'],
  };
  if (!PERSONAS[cfg.persona]) cfg.persona = 'instructeur';
  const $ = id => document.getElementById(id);

  const GENERAL = [
    [['intrus','intrusion','badge clone','badge cloné','camera','caméra','securite physique'], 'Pour une intrusion, on croise trois sources : les caméras (qui ?), le journal des badges (par où, avec quel badge ?) et les alertes réseau (où est-il maintenant ?). Un badge utilisé par quelqu\'un qui est en congés est le signe d\'un badge cloné. On réagit dans l\'ordre : désactiver le badge, verrouiller la zone, envoyer une équipe (jamais seul), puis conserver les preuves.'],
    [['batterie gonflee','batterie gonflée','lithium','batterie'], 'Une batterie lithium gonflée est dangereuse : on ne la perce pas, on ne la plie pas et on ne fait pas levier dessous. On la dévisse, on la soulève à plat et on la dépose dans un bac de recyclage, jamais à la poubelle. La remplaçante doit avoir la même tension, le même connecteur et la référence du constructeur.'],
    [['pate thermique','pâte thermique','surchauffe','ventilateur'], 'Pour une surchauffe : on sort le ventilateur pour le souffler (pales bloquées), on desserre le radiateur dans l\'ordre inverse des numéros, on nettoie l\'ancienne pâte à l\'alcool isopropylique, on met une noisette de pâte neuve (taille d\'un grain de riz) et on resserre en croix dans l\'ordre des numéros.'],
    [['demontage','démontage','vis','reparation','réparation','antistatique'], 'Règles d\'atelier : éteindre et débrancher, bracelet antistatique, ranger les vis à leur place (une vis longue dans un trou court perce ce qu\'il y a au-dessus), ouvrir avec du plastique, déconnecter la batterie en premier et la reconnecter en dernier, sauvegarder les données avant de toucher un disque.'],
    [['raspberry','pi ','sdr','esp32','atelier','montage'], 'À l\'atelier, chaque montage se construit pièce par pièce : glisse une pièce sur son emplacement (ou clique la pièce puis l\'emplacement). Les pièces inutiles du bac sont des pièges. Les montages réussis s\'exposent dans la vitrine du hall.'],
    [['directeur','bureau','coffre'], 'Le bureau du directeur s\'ouvre au grade Expert (niveau 4). À l\'intérieur, chaque dossier donne un chiffre du coffre, dans l\'ordre. Le dernier est chiffré par décalage : la salle crypto a un outil César qui essaie les 25 décalages.'],
    [['nuit','veille','chat','neon','néon'], 'La nuit (de 20h à 6h30, ou en forçant la nuit dans la Régie), le hangar passe en veille : les zones s\'éclairent tour à tour, le garde fait sa ronde, et de temps en temps un chat traverse, un néon grésille ou une livraison spéciale arrive au quai.'],
    [['grade','experience','expérience','xp','niveau','promotion','quete','quête'], 'Ton grade monte avec ton expérience : 50 points par succès, 40 par quête de la semaine, 25 par panne réparée, 10 par salle visitée, et 1 par événement du journal (300 max). Les grades : Stagiaire, Technicien, Analyste, Expert, Chef d\'équipe, Chef de hangar, puis Légende du hangar. Les quêtes changent chaque lundi.'],
    [['pue','refroidissement','surchauffe','climatiseur','allee chaude','allée chaude'], 'Le PUE (Power Usage Effectiveness) divise l\'énergie totale du data center par celle des serveurs : 1,0 serait parfait, 1,3 à 1,6 est courant. Pour refroidir efficacement, on alterne allées froides (devant les baies) et allées chaudes (derrière), et on prévoit un climatiseur de plus que nécessaire (N+1).'],
    [['onduleur','ups','groupe electrogene','groupe électrogène','coupure de courant'], 'L\'onduleur (UPS) alimente les serveurs sur batterie dès que le courant tombe, quelques minutes seulement. Le groupe électrogène démarre, se stabilise (230 V, 50 Hz), puis l\'inverseur de source bascule la charge sur lui. On le teste chaque mois en charge réelle.'],
    [['3-2-1','sauvegarde','backup','restaurer','restauration'], 'Règle 3-2-1 : 3 copies des données, sur 2 supports différents, dont 1 hors site, et idéalement une copie hors ligne ou immuable qu\'un rançongiciel ne peut pas chiffrer. Pour restaurer, on prend la sauvegarde complète, vérifiée et la plus récente AVANT l\'incident, et on corrige la faille avant de remettre en service.'],
    [['relais','sans contact','keyless','cle de voiture','clé de voiture'], 'Attaque par relais : un complice capte le signal de la clé sans contact (restée dans la maison) et le relaie jusqu\'à la voiture, qui croit que la clé est à côté. Parades : pochette anti-ondes, désactiver le sans-contact, ou une clé qui mesure le temps de trajet du signal (UWB).'],
    [['gps','spoofing','leurrage'], 'Le leurrage GPS consiste à émettre de faux signaux satellites plus forts que les vrais pour tromper un récepteur sur sa position ou l\'heure. Défense : croiser le GPS avec d\'autres capteurs (centrale inertielle, caméra, réseau mobile) et détecter les sauts de position impossibles.'],
    [['punycode','xn--','homographe'], 'Un domaine qui commence par xn-- contient des caractères non latins encodés (punycode). Les attaquants s\'en servent pour imiter un vrai nom avec des lettres qui se ressemblent (un а cyrillique au lieu d\'un a latin) : c\'est une attaque par homographe.'],
    [['lire une adresse','lire une url','domaine','arcade','hameçon express'], 'Pour lire une adresse web : repère le premier / après https://. Juste avant, tu as le domaine. Lis-le de droite à gauche : l\'extension (.fr, .com), puis le nom (impots.gouv). Tout ce qui est plus à gauche est un sous-domaine que n\'importe qui peut choisir, et tout ce qui est avant un @ est ignoré.'],
    [['colis','livraison','quai','camion'], 'Toutes les 30 minutes (à l\'heure pile et à la demie), un camion dépose au quai un colis par salle. Ouvre chaque colis puis livre-le à sa salle : il apparaît dans la liste « colis reçus » de la salle. Deux ou trois colis sont piégés à chaque livraison : ceux-là, on les signale au SOC sans les ouvrir.'],
    [['usb','cle usb','clé usb','suspect','piege','piégé'], 'Un objet trouvé ou envoyé sans raison (clé USB, câble, chargeur, QR code) est un classique de l\'ingénierie sociale : il peut contenir un logiciel malveillant ou se faire passer pour un clavier. Règle d\'or : on ne le branche pas, on le remet à l\'équipe sécurité.'],
    [['foyer','message','mur','post-it'], 'Le Foyer est la salle commune du hangar : chacun peut y laisser un message public sur le mur. Le propriétaire reçoit un e-mail à chaque nouveau message et peut masquer un message en cochant la colonne « Masqué » de sa feuille Google. N\'y écris ni mot de passe, ni adresse, ni téléphone.'],
    [['bonjour','salut','hello','coucou'], 'Salut ! Je suis Atlas, l\'IA du hangar. Choisis une salle, lance un outil, puis clique sur « Demander à Atlas » : je verrai ton résultat et je t\'expliquerai quoi en faire.'],
    [['qui es','tu es qui','atlas'], 'Je suis Atlas, l\'assistant du Hangar 51. En mode hors ligne je réponds avec ma base intégrée. Branche-moi sur Ollama (⚙) pour des réponses libres générées par un vrai modèle, sans que rien ne quitte ta machine.'],
    [['ollama','modele','modèle','llm','ia locale'], 'Pour me brancher sur Ollama : installe-le, fais « ollama pull llama3.1 », puis lance « OLLAMA_ORIGINS=* ollama serve ». Dans ⚙ choisis Ollama, URL http://localhost:11434, modèle llama3.1.'],
    [['legal','légal','autoris','droit','permis'], 'Règle du hangar : on n\'utilise ces outils que sur ce qui t\'appartient, un labo, une plateforme d\'entraînement (TryHackMe, Root-Me) ou un périmètre couvert par une autorisation écrite. Article 323-1 du Code pénal : accéder sans droit à un système, c\'est jusqu\'à 3 ans de prison.'],
    [['write-up','writeup','rapport','carnet','journal'], 'Un bon write-up suit l\'ordre de l\'enquête : contexte, reconnaissance, chaque piste (même les impasses courtes), la preuve, puis la remédiation. Épingle tes résultats au journal de bord au fur et à mesure, raconte la session dans un récit (le bouton ✨ prépare un brouillon depuis la chronologie), puis exporte le tout en Markdown : c\'est ta trame.'],
    [['salle','outil','quoi faire','aide','help'], 'Le hangar compte 24 salles en cinq ailes. Nord (analyse) : chimie, rétro-ingénierie, crypto, stéganographie, forensic, hasard. Ouest (infrastructure) : serveurs, réseau, Linux, Windows, cloud, certificats. Est (applications) : web, API, dépendances, DevSecOps, vulnérabilités. Sud (défense) : OSINT, courrier, vie privée, SOC, détection, crise. Formation : salle de cours. Au Quartier général : journal de bord, missions, trophées et régie. Astuce : Ctrl K pour chercher un outil.'],
  ];
  const SUGGEST = {
    quai: ['Pourquoi signaler un colis suspect ?', 'Une clé USB trouvée, que faire ?', 'Quand arrive la prochaine livraison ?'],
    foyer: ['Que puis-je écrire au Foyer ?', 'Qui voit mes messages ?', 'Comment masquer un message ?'],
    securite: ['Comment repérer un badge cloné ?', 'Que faire en premier face à un intrus ?', 'Pourquoi croiser les sources ?'],
    reparation: ['Pourquoi déconnecter la batterie en premier ?', 'Comment changer la pâte thermique ?', 'Que faire d\'une batterie gonflée ?'],
    atelier: ['Pourquoi une bonne alimentation pour un Pi ?', 'C\'est quoi une clé SDR ?', 'Comment sécuriser un ESP32 ?'],
    directeur: ['Comment entrer dans le bureau ?', 'Comment décoder un message César ?', 'Comment monter en grade ?'],
    quetes: ['Comment gagner de l\'expérience ?', 'Quand changent les quêtes ?', 'Comment livrer des colis ?'],
    badge: ['Comment monter en grade ?', 'Quels sont les grades ?', 'Comment télécharger mon badge ?'],
    datacenter: ['C\'est quoi le PUE ?', 'Pourquoi des allées chaudes et froides ?', 'Que faire en cas de surchauffe ?'],
    groupe: ['À quoi sert un onduleur ?', 'Dans quel ordre démarrer le secours ?', 'Pourquoi tester le groupe ?'],
    archives: ['C\'est quoi la règle 3-2-1 ?', 'Comment choisir une sauvegarde à restaurer ?', 'Pourquoi une copie hors ligne ?'],
    toit: ['À quoi sert l\'antenne ?', 'Quand arrive l\'hélicoptère ?', 'Que voit-on au télescope ?'],
    garage: ['C\'est quoi une attaque par relais ?', 'Comment piéger un GPS ?', 'Un véhicule connecté, c\'est risqué ?'],
    cafeteria: ['Comment lire une adresse web ?', 'C\'est quoi le punycode ?', 'Pourquoi se méfier des liens raccourcis ?'],
    hall: ['Quelles salles existent ?', 'Comment te brancher sur Ollama ?', 'Qu\'est-ce que j\'ai le droit de tester ?'],
    serveurs: ['Explique le CIDR', 'Que fait nmap -sS ?', 'Quels ports sont dangereux ?'],
    chimie: ['Comment reconnaître du Base64 ?', 'Comment casser un XOR ?', 'À quoi sert l\'entropie ?'],
    retro: ['Que sont les magic bytes ?', 'Mon fichier est-il packé ?', 'Par où commencer dans Ghidra ?'],
    crypto: ['Différence hash et chiffrement ?', 'Pourquoi saler ?', 'Comment casser Vigenère ?'],
    web: ['Quelles attaques sur un JWT ?', 'Une bonne CSP ?', 'C\'est quoi une IDOR ?'],
    osint: ['C\'est quoi un dork ?', 'Comment trouver des sous-domaines ?', 'Est-ce légal ?'],
    soc: ['Que faire après une connexion réussie ?', 'C\'est quoi fail2ban ?', 'Comment écrire un rapport d\'incident ?'],
    devsecops: ['J\'ai poussé une clé, que faire ?', 'Un Dockerfile sûr ?', 'Un pipeline DevSecOps minimal ?'],
    courrier: ['C\'est quoi SPF, DKIM, DMARC ?', 'Comment lire les en-têtes Received ?', 'J\'ai cliqué sur un lien, que faire ?'],
    windows: ['Que signifie l\'événement 1102 ?', 'C\'est quoi le Kerberoasting ?', 'Pourquoi -EncodedCommand ?'],
    vuln: ['Comment choisir la portée CVSS ?', 'CVE ou CWE, quelle différence ?', 'Comment rédiger une fiche de vulnérabilité ?'],
    detection: ['Comment écrire une bonne règle YARA ?', 'Comment éviter les faux positifs ?', 'C\'est quoi Sigma ?'],
    certificats: ['Pourquoi le SAN et pas le CN ?', 'C\'est quoi la PFS ?', 'Une bonne config TLS ?'],
    stegano: ['Comment marche le LSB ?', 'Quels outils en CTF ?', 'Pourquoi le JPEG détruit le message ?'],
    journal: ['Comment rédiger un write-up ?', 'Quelles salles existent ?'],
    reseau: ['Comment capturer du trafic ?', 'C\'est quoi le SNI ?', 'Comment repérer un tunnel DNS ?'],
    linux: ['Comment durcir SSH ?', 'Pourquoi le SUID est dangereux ?', 'Une bonne règle sudo ?'],
    cloud: ['C\'est quoi le moindre privilège ?', 'Pourquoi iam:PassRole est risqué ?', 'C\'est quoi IMDSv2 ?'],
    forensic: ['Pourquoi tout mettre en UTC ?', 'Quels outils forensic ?', 'C\'est quoi la chaîne de garde ?'],
    hasard: ['C\'est quoi Diceware ?', 'Pourquoi pas Math.random ?', 'Combien de bits faut-il ?'],
    deps: ['C\'est quoi OSV ?', 'Comment automatiser les mises à jour ?', 'Dépendances transitives ?'],
    api: ['C\'est quoi le BOLA ?', 'Affectation de masse ?', 'Où mettre une clé d\'API ?'],
    vieprivee: ['C\'est quoi l\'empreinte canvas ?', 'Comment me protéger ?', 'Est-ce légal ?'],
    crise: ['Que faire face à un rançongiciel ?', 'Qui prévenir ?', 'C\'est quoi une main courante ?'],
    ecole: ['Par où commencer ?', 'Quels quiz existent ?'],
    missions: ['Quelles salles existent ?', 'Comment rédiger un write-up ?'],
    trophees: ['Quelles salles existent ?'],
    regie: ['Comment te brancher sur Ollama ?'],
  };

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function offline(q, withResult) {
    const nq = norm(q), nr = withResult ? norm(H.lastResult) : '';
    const pools = [[(H.rooms[room]?.kb) || [], 1.5], ...Object.entries(H.rooms).filter(([id]) => id !== room).map(([, r]) => [r.kb, 1]), [GENERAL, 1.2]];
    const scored = [];
    pools.forEach(([kb, w], i) => kb.forEach(([keys, ans]) => {
      let s = 0; keys.forEach(k => { const nk = norm(k); if (nq.includes(nk)) s += 2; if (i === 0 && nr && nr.includes(nk)) s += 1; });
      if (s) scored.push([s * w, ans]);
    }));
    scored.sort((a, b) => b[0] - a[0]);
    const picks = [...new Set(scored.slice(0, withResult ? 3 : 2).map(x => x[1]))];
    let out = PERSONAS[cfg.persona][3] + '\n\n';
    if (withResult && H.lastResult) {
      const first = H.lastResult.split('\n')[0];
      out += `J'ai regardé ton résultat (« ${first} »).\n\n`;
    }
    if (picks.length) out += picks.join('\n\n');
    else out += `Ma base hors ligne n'a pas de réponse précise à ça. Dans cette salle je peux t'aider sur : ${(SUGGEST[room] || SUGGEST.hall).join(' · ')}.\n\nPour des réponses libres, branche-moi sur un modèle avec le bouton ⚙.`;
    return out;
  }

  function systemPrompt() {
    const r = H.rooms[room];
    return PERSONAS[cfg.persona][2] + ' ' + `Tu es Atlas, l'assistant IA du « Hangar 51 », une boîte à outils de cybersécurité organisée en salles. Tu réponds en français, de façon claire et pédagogique, à un étudiant en cybersécurité. Sois concret et concis : commandes, exemples, étapes. Rappelle le cadre légal si une demande vise un système sans autorisation, et refuse d'aider à attaquer des cibles réelles non autorisées.
Salle actuelle : ${r ? `${r.name} (${r.tools})` : 'Hall d\'entrée'}.` + (H.lastResult ? `\nDernier résultat affiché dans la salle :\n${H.lastResult}` : '');
  }

  // lit une réponse en flux (NDJSON pour Ollama, SSE pour OpenAI) et appelle onChunk à chaque morceau
  async function stream(r, pick, onChunk) {
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', full = '';
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const l of lines) { const t = pick(l.trim()); if (t) { full += t; onChunk(full); } }
    }
    const t = pick(buf.trim()); if (t) { full += t; onChunk(full); }
    return full;
  }
  async function llm(q, onChunk) {
    const msgs = [{ role: 'system', content: systemPrompt() }, ...history.slice(-10), { role: 'user', content: q }];
    if (cfg.engine === 'ollama') {
      const base = (cfg.url || 'http://localhost:11434').replace(/\/$/, '');
      const r = await fetch(base + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: cfg.model || 'llama3.1', messages: msgs, stream: true }) });
      if (!r.ok) throw new Error(`Ollama a répondu ${r.status}`);
      return stream(r, l => { if (!l) return ''; try { return JSON.parse(l).message?.content || ''; } catch { return ''; } }, onChunk);
    }
    const base = (cfg.url || 'https://api.openai.com/v1').replace(/\/$/, '');
    const r = await fetch(base + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.key }, body: JSON.stringify({ model: cfg.model || 'gpt-4o-mini', messages: msgs, stream: true }) });
    if (!r.ok) throw new Error(`L'API a répondu ${r.status}`);
    return stream(r, l => { if (!l.startsWith('data:') || l.includes('[DONE]')) return ''; try { return JSON.parse(l.slice(5)).choices[0].delta?.content || ''; } catch { return ''; } }, onChunk);
  }

  const fmt = s => H.esc(s).replace(/```[\w-]*\n?([\s\S]*?)```/g, '<code style="display:block;white-space:pre-wrap">$1</code>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  function say(who, text) {
    const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = fmt(text);
    $('atlas-log').appendChild(d); $('atlas-log').scrollTop = 1e9; return d;
  }
  function suggestions() {
    const s = document.createElement('div'); s.className = 'suggest';
    (SUGGEST[room] || SUGGEST.hall).forEach(q => { const b = document.createElement('button'); b.textContent = q; b.onclick = () => ask(q); s.appendChild(b); });
    $('atlas-log').appendChild(s); $('atlas-log').scrollTop = 1e9;
  }

  async function ask(q, withResult = false) {
    open(); q = q.trim(); if (!q) return;
    if (H.journal) { H.journal.log('atlas', 'Question à Atlas : ' + q.slice(0, 80)); if (H.journal.count('atlas') >= 5) H.journal.earn('confident'); }
    say('user', q + (withResult && H.lastResult ? '\n📎 résultat joint' : ''));
    const crochet = (H.atlasCrochets || []).map(f => { try { return f(q); } catch { return null; } }).find(Boolean);
    if (crochet) { say('bot', crochet); return; }
    let answer;
    if (cfg.engine === 'offline') { answer = offline(q, withResult); say('bot', answer); }
    else {
      const live = say('bot', '…'); live.classList.add('typing');
      try { answer = await llm(q, t => { live.innerHTML = fmt(t); $('atlas-log').scrollTop = 1e9; }); live.classList.remove('typing'); if (!answer) throw new Error('réponse vide'); }
      catch (e) { live.remove(); answer = `Je n'arrive pas à joindre le modèle (${e.message}). Vérifie qu'il tourne et qu'il accepte les requêtes du navigateur (pour Ollama : OLLAMA_ORIGINS=*). En attendant, voici ma réponse hors ligne :\n\n` + offline(q, withResult); say('bot', answer); }
    }
    history.push({ role: 'user', content: q }, { role: 'assistant', content: answer });
    if (voix) parler(answer);
    return answer;
  }

  function open() { $('atlas').classList.add('open'); $('atlas').setAttribute('aria-hidden', 'false'); $('atlas-toggle').setAttribute('aria-expanded', 'true'); }
  function close() { $('atlas').classList.remove('open'); $('atlas').setAttribute('aria-hidden', 'true'); $('atlas-toggle').setAttribute('aria-expanded', 'false'); }
  function showMode() { const m = $('atlas-mode'); m.textContent = { offline: 'hors ligne', ollama: 'Ollama · ' + (cfg.model || 'llama3.1'), openai: 'API · ' + (cfg.model || 'gpt-4o-mini') }[cfg.engine]; m.classList.toggle('on', cfg.engine !== 'offline'); }

  function setRoom(id) {
    if (id === room && $('atlas-log').childElementCount) return;
    room = id; const r = H.rooms[id];
    $('atlas-room').textContent = r ? `Salle ${r.num} — ${r.name}` : H.views[id] ? 'Quartier général — ' + H.views[id].title : 'Hall d\'entrée';
    say('bot', r ? `Tu entres dans : ${r.name}. Lance un outil puis « Demander à Atlas » pour que je lise ton résultat.` : 'Bienvenue au Hangar 51. Je suis Atlas : pose-moi une question ou choisis une salle sur le plan.');
    suggestions();
  }

  // mode vocal : reconnaissance de la parole (micro) et lecture des réponses
  let voix = (() => { try { return localStorage.getItem('h51-atlas-voix') === 'on'; } catch { return false; } })();
  function parler(t) { if (!('speechSynthesis' in window)) return; try { const u = new SpeechSynthesisUtterance(t.replace(/[`*#>]/g, '').slice(0, 600)); u.lang = 'fr-FR'; u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }
  function majVoix() { const b = $('atlas-voix'); if (b) { b.textContent = voix ? '🔊' : '🔇'; b.title = voix ? 'Atlas lit ses réponses à voix haute' : 'Lecture à voix haute désactivée'; } }
  function ecouter() {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { say('bot', 'Ton navigateur ne permet pas la reconnaissance vocale. Essaie avec Chrome ou Edge.'); return; }
    const r = new R(); r.lang = 'fr-FR'; r.interimResults = false; const b = $('atlas-micro'); b.classList.add('ecoute');
    r.onresult = e => { const t = e.results[0][0].transcript; if (!voix) { voix = true; majVoix(); } ask(t); H.journal?.earn('voix-atlas'); };
    r.onend = () => b.classList.remove('ecoute'); r.onerror = () => { b.classList.remove('ecoute'); say('bot', 'Je n\'ai pas bien entendu (micro refusé ou silence).'); };
    r.start();
  }
  // branchement de l'interface
  $('atlas-toggle').onclick = () => $('atlas').classList.contains('open') ? close() : open();
  $('atlas-close').onclick = close;
  $('atlas-settings-btn').onclick = () => { $('atlas-settings').hidden = !$('atlas-settings').hidden; };
  ['engine', 'url', 'model', 'key'].forEach(k => { $('atlas-' + k).value = cfg[k] || ''; });
  $('atlas-engine').value = cfg.engine;
  $('atlas-save').onclick = () => {
    ['engine', 'url', 'model', 'key'].forEach(k => cfg[k] = $('atlas-' + k).value.trim());
    try { localStorage.setItem('h51-atlas', JSON.stringify(cfg)); } catch {}
    showMode(); $('atlas-settings').hidden = true; say('bot', 'Réglages enregistrés.');
  };
  $('atlas-form').onsubmit = e => { e.preventDefault(); const q = $('atlas-input').value; $('atlas-input').value = ''; ask(q); };
  $('atlas-input').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('atlas-form').requestSubmit(); } };
  showMode(); majVoix();
  $('atlas-voix')?.addEventListener('click', () => { voix = !voix; try { localStorage.setItem('h51-atlas-voix', voix ? 'on' : 'off'); } catch {} majVoix(); if (!voix) speechSynthesis?.cancel(); });
  $('atlas-micro')?.addEventListener('click', ecouter);
  const sel = $('atlas-persona'); if (sel) { sel.innerHTML = Object.entries(PERSONAS).map(([k, [n, e]]) => `<option value="${k}">${e} ${n}</option>`).join(''); sel.value = cfg.persona; sel.onchange = () => { cfg.persona = sel.value; try { localStorage.setItem('h51-atlas', JSON.stringify(cfg)); } catch {} say('bot', `${PERSONAS[cfg.persona][1]} Mode « ${PERSONAS[cfg.persona][0]} » activé. ${PERSONAS[cfg.persona][3]}`); H.journal?.earn('multi-atlas'); }; }

  return { ask, open, close, setRoom, offline, say, parler, PERSONAS, persona: () => cfg.persona };
})();
