// Systèmes intelligents d'Atlas : Radar, Predict, Translator, Voice Control, Memory Core, Laboratory, Agents, Autopilot.
// Hors ligne par défaut ; les fonctions « modèle IA » utilisent la configuration d'Atlas (Ollama ou API compatible).
(() => {
  const lire = (k, d) => { try { return { ...structuredClone(d), ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#f2c230';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">◉ Atlas Intelligence</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const cfg = () => lire('h51-atlas', { engine: 'offline', url: '', model: '', key: '' });
  const md = t => esc(t).split(/```[\w-]*\n?([\s\S]*?)```/).map((x, i) => i % 2 ? `<pre class="out">${x}</pre>` : x.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/_([^_\n]+)_$/gm, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>')).join('');
  const ev = () => H.journal?.data?.events || [];

  // appel à un modèle (non diffusé en continu)
  async function llm(messages, opt = {}) {
    const c = { ...cfg(), ...opt };
    if (c.engine === 'offline' && !opt.engine) throw new Error('Atlas est en mode hors ligne : configure un modèle (Ollama ou API) dans le panneau d\'Atlas.');
    if (c.engine === 'ollama') {
      const base = (c.url || 'http://localhost:11434').replace(/\/$/, ''), t0 = performance.now();
      const r = await fetch(base + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: c.model || 'llama3.1', messages, stream: false }) });
      if (!r.ok) throw new Error(`Ollama a répondu ${r.status}`);
      const j = await r.json(); return { texte: j.message?.content || '', ms: performance.now() - t0, tokens: j.eval_count, tps: j.eval_count && j.eval_duration ? j.eval_count / (j.eval_duration / 1e9) : null };
    }
    const base = (c.url || 'https://api.openai.com/v1').replace(/\/$/, ''), t0 = performance.now();
    const r = await fetch(base + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.key }, body: JSON.stringify({ model: c.model || 'gpt-4o-mini', messages }) });
    if (!r.ok) throw new Error(`L'API a répondu ${r.status}`);
    const j = await r.json(); return { texte: j.choices?.[0]?.message?.content || '', ms: performance.now() - t0, tokens: j.usage?.completion_tokens, tps: null };
  }
  const horsLigne = q => { try { return (typeof Atlas !== 'undefined' ? Atlas.offline(q) : '') || ''; } catch { return ''; } };

  // nom d'un lieu à partir du texte « room » d'un événement → identifiant
  const NOMS = () => { const m = {}; Object.entries(H.views || {}).forEach(([id, x]) => { if (x.title) m[x.title.toLowerCase()] = id; }); Object.entries(H.rooms || {}).forEach(([id, r]) => { if (r.name) m[r.name.toLowerCase()] = id; }); return m; };
  const ZONE_DE = id => H.views?.[id]?.zone || (H.rooms?.[id] ? 'Salles d\'outils' : 'Hall');

  /* ======================= 62. ATLAS RADAR ======================= */
  const ZONES_R = [['Salles d\'outils', 0, 0, 3, 2], ['Quartier général', 3, 0, 2, 1], ['Laboratoires avancés', 5, 0, 2, 1], ['Annexes', 3, 1, 2, 1], ['Sous-sol', 5, 1, 2, 1], ['Zone restreinte', 0, 2, 2, 1], ['Infrastructure', 2, 2, 2, 1], ['Gestion', 4, 2, 1, 1], ['Systèmes', 5, 2, 1, 1], ['Cabinet pro', 6, 2, 1, 1], ['Installations spéciales', 0, 3, 4, 1], ['Atlas Intelligence', 4, 3, 3, 1]];
  const zoneNorm = z => ({ 'Formation': 'Salles d\'outils', 'Quai': 'Annexes', 'Hall': 'Quartier général', 'Laboratoires': 'Laboratoires avancés' })[z] || z;
  H.view('atlas-radar', {
    title: 'Atlas Radar', icon: 'atlas-radar', sub: 'La carte des événements du hangar', zone: 'Atlas Intelligence',
    render(v) {
      let fen = 24, type = '', vus = new Set(ev().slice(0, 50).map(e => e.t + e.text));
      const draw = () => {
        const N = NOMS(), lim = Date.now() - fen * 3600e3, E = ev().filter(e => new Date(e.t) >= lim && (!type || e.type === type));
        const parZ = {}; E.forEach(e => { const id = N[(e.room || '').toLowerCase()], z = zoneNorm(id ? ZONE_DE(id) : 'Quartier général'); (parZ[z] ||= []).push(e); });
        (H.incidents?.ouverts() || []).forEach(i => { const z = zoneNorm(ZONE_DE(i.lieu)); (parZ[z] ||= []).alerte = 1; });
        if (H.reseau?.incident()) (parZ.Infrastructure ||= []).alerte = 1;
        const max = Math.max(1, ...Object.values(parZ).map(x => x.length)), types = [...new Set(ev().map(e => e.type))].sort();
        v.innerHTML = tete('atlas-radar', '📡 Atlas Radar', 'Atlas place sur une carte tout ce qui se passe dans les installations : visites, actions, pannes, incidents. Plus une zone pulse fort, plus elle a été active ; une zone rouge a un incident ouvert.') +
          `<div class="card row" style="gap:6px;flex-wrap:wrap">${[[1, '1 h'], [24, '24 h'], [168, '7 jours'], [720, '30 jours']].map(([h, n]) => `<button class="btn ${fen === h ? 'primary' : ''}" data-fen="${h}">${n}</button>`).join('')}<select id="ar-type"><option value="">Tous les types</option>${types.map(t => `<option ${t === type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select><span class="hint" style="margin:0">${E.length} événement(s)</span></div>
          <div class="ar-wrap"><div class="ar-carte">${ZONES_R.map(([z, x, y, w, h]) => { const L = parZ[z] || [], n = L.length, int = n / max; return `<div class="ar-z ${L.alerte ? 'alerte' : ''}" style="grid-column:${x + 1}/span ${w};grid-row:${y + 1}/span ${h};--int:${int.toFixed(2)}"><b>${z}</b><span>${n}</span>${n ? `<i class="ar-ping" style="animation-duration:${(2.6 - int * 1.8).toFixed(2)}s"></i>` : ''}${L.alerte ? '<em>🚨 incident ouvert</em>' : ''}</div>`; }).join('')}</div>
            <div class="card"><h3>🛰️ Derniers signaux</h3><ul class="cm-fil ar-fil">${E.slice(0, 18).map(e => `<li class="${vus.has(e.t + e.text) ? '' : 'neuf'}"><small>${new Date(e.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small> ${H.journal?.TYPE_ICON?.[e.type] || '•'} ${esc(e.text)}</li>`).join('') || '<li class="hint">Aucun événement dans cette fenêtre.</li>'}</ul></div></div>`;
        E.slice(0, 50).forEach(e => vus.add(e.t + e.text));
        H.$$('[data-fen]', v).forEach(b => b.onclick = () => { fen = +b.dataset.fen; draw(); });
        H.$('#ar-type', v).onchange = e => { type = e.target.value; draw(); };
      };
      draw(); H.journal?.earn('radar-atlas');
      const t = setInterval(() => { if (location.hash !== '#atlas-radar') return clearInterval(t); if (!v.contains(document.activeElement)) draw(); }, 5000);
    },
  });

  /* ======================= 63. ATLAS PREDICT ======================= */
  function predictions() {
    const P = [];
    (H.maintenance?.MACHINES || []).forEach(m => { const u = H.maintenance.usure(m[0]), reste = (100 - u) / 100 * m[4]; P.push({ cat: '🔧 Maintenance', titre: `${m[1]} ${m[2]}`, score: u, quand: u >= 100 ? 'en panne maintenant' : `panne probable dans ${reste < 1 ? Math.round(reste * 60) + ' min' : Math.round(reste) + ' h'}`, conseil: u >= 70 ? 'Faire la maintenance préventive maintenant.' : 'Rien à faire pour l\'instant.', lien: 'maintenance', base: `usure ${u} %, durée de vie ${m[4]} h` }); });
    (H.infra?.SERVEURS || []).forEach(S => { try { const a = H.infra.serveur(S[0]), b = H.infra.serveur(S[0], Date.now() - 3600e3), pente = a.temp - b.temp, dans2h = a.temp + pente * 2; if (a.etat === 'arrete') return; const sc = Math.max(0, Math.min(100, Math.round((dans2h - 30) * 5))); P.push({ cat: '🌡️ Serveurs', titre: S[1], score: sc, quand: `${a.temp.toFixed(1)} °C maintenant, environ ${dans2h.toFixed(1)} °C dans 2 h`, conseil: dans2h > 42 ? 'Baisser la consigne de climatisation ou migrer des charges.' : 'Température sous contrôle.', lien: 'refroidissement', base: `tendance ${pente >= 0 ? '+' : ''}${pente.toFixed(1)} °C/h sur la dernière heure` }); } catch {} });
    try { const L = H.incidents.load().liste, sem = Date.now() - 7 * 864e5, cat = {}; L.filter(i => i.t > sem).forEach(i => cat[i.cat] = (cat[i.cat] || 0) + 1); Object.entries(cat).forEach(([c, n]) => { const p = 1 - Math.exp(-n / 7); P.push({ cat: '🚨 Incidents', titre: c, score: Math.round(p * 100), quand: `${Math.round(p * 100)} % de risque d'un nouvel incident dans les 24 h`, conseil: p > .6 ? 'Catégorie récurrente : chercher la cause profonde plutôt que corriger au cas par cas.' : 'Fréquence normale.', lien: 'incidents', base: `${n} incident(s) sur 7 jours` }); }); } catch {}
    const A = H.reseau?.audit() || []; P.push({ cat: '📶 Réseau', titre: 'Segmentation', score: Math.min(100, A.length * 25 + (H.reseau?.incident() ? 40 : 0)), quand: A.length ? `${A.length} règle(s) trop permissive(s)` : 'segmentation propre', conseil: A.length ? 'Corriger les règles signalées réduit la propagation des prochains incidents.' : 'Continuer à auditer après chaque changement.', lien: 'reseau-hangar', base: H.reseau?.incident() ? 'incident en cours' : 'aucun incident en cours' });
    try { const cv = JSON.parse(localStorage.getItem('h51-cve') || '{}'), n = Object.values(cv.suivi || {}).filter(x => x.statut === 'corriger').length; if (n) P.push({ cat: '🩹 Vulnérabilités', titre: 'CVE à corriger', score: Math.min(100, n * 20), quand: `${n} CVE en attente de correctif`, conseil: 'Appliquer d\'abord les correctifs des CVE exploitées activement (KEV).', lien: 'cve', base: 'gestionnaire CVE' }); } catch {}
    return P.sort((a, b) => b.score - a.score);
  }
  H.atlasPredict = predictions;
  H.view('atlas-predict', {
    title: 'Atlas Predict', icon: 'atlas-predict', sub: 'Anticiper les pannes et les risques', zone: 'Atlas Intelligence',
    render(v) {
      const P = predictions(), glob = P.length ? Math.round(P.slice(0, 5).reduce((a, x) => a + x.score, 0) / Math.min(5, P.length)) : 0;
      const col = x => x >= 70 ? '#eb5757' : x >= 40 ? '#f2994a' : '#6fcf7f';
      v.innerHTML = tete('atlas-predict', '🔮 Atlas Predict', 'Atlas analyse l\'historique des simulations (usure des machines, températures des serveurs, fréquence des incidents, état du réseau, CVE) pour anticiper ce qui va casser. Ce sont des estimations simples (tendances linéaires, fréquences) : chaque carte indique sur quoi elle se fonde.') +
        `<div class="stats"><div class="stat"><b style="color:${col(glob)}">${glob}/100</b><span>risque global</span></div><div class="stat"><b>${P.filter(x => x.score >= 70).length}</b><span>risques élevés</span></div><div class="stat"><b>${P.length}</b><span>éléments suivis</span></div></div>
        <div class="ap-liste">${P.map(p => `<div class="ap-it" style="--c:${col(p.score)}"><div class="ap-sc">${p.score}</div><div><small>${p.cat}</small><b>${esc(p.titre)}</b><p>${esc(p.quand)}</p><p class="hint" style="margin:0">💡 ${esc(p.conseil)} <i>(${esc(p.base)})</i></p></div><a class="btn" href="#${p.lien}">Agir →</a></div>`).join('')}</div>`;
      H.journal?.earn('oracle');
    },
  });

  /* ======================= 64. ATLAS TRANSLATOR ======================= */
  const LANGS = { fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch' };
  const GLOSS = [['mot de passe', 'password', 'contraseña', 'Passwort'], ['échec', 'failure', 'fallo', 'Fehler'], ['échoué', 'failed', 'fallido', 'fehlgeschlagen'], ['accepté', 'accepted', 'aceptado', 'akzeptiert'], ['utilisateur', 'user', 'usuario', 'Benutzer'], ['utilisateur invalide', 'invalid user', 'usuario no válido', 'ungültiger Benutzer'], ['connexion', 'connection', 'conexión', 'Verbindung'], ['connexion fermée', 'connection closed', 'conexión cerrada', 'Verbindung geschlossen'], ['depuis', 'from', 'desde', 'von'], ['pour', 'for', 'para', 'für'], ['port', 'port', 'puerto', 'Port'], ['clé publique', 'publickey', 'clave pública', 'öffentlicher Schlüssel'], ['session ouverte', 'session opened', 'sesión abierta', 'Sitzung geöffnet'], ['session fermée', 'session closed', 'sesión cerrada', 'Sitzung geschlossen'], ['refusé', 'denied', 'denegado', 'verweigert'], ['autorisé', 'allowed', 'permitido', 'erlaubt'], ['bloqué', 'blocked', 'bloqueado', 'blockiert'], ['pare-feu', 'firewall', 'cortafuegos', 'Firewall'], ['vulnérabilité', 'vulnerability', 'vulnerabilidad', 'Schwachstelle'], ['correctif', 'patch', 'parche', 'Patch'], ['mise à jour', 'update', 'actualización', 'Aktualisierung'], ['logiciel malveillant', 'malware', 'malware', 'Schadsoftware'], ['rançongiciel', 'ransomware', 'ransomware', 'Ransomware'], ['hameçonnage', 'phishing', 'suplantación (phishing)', 'Phishing'], ['chiffrement', 'encryption', 'cifrado', 'Verschlüsselung'], ['sauvegarde', 'backup', 'copia de seguridad', 'Datensicherung'], ['journal', 'log', 'registro', 'Protokoll'], ['alerte', 'alert', 'alerta', 'Warnung'], ['erreur', 'error', 'error', 'Fehler'], ['avertissement', 'warning', 'advertencia', 'Warnung'], ['serveur', 'server', 'servidor', 'Server'], ['réseau', 'network', 'red', 'Netzwerk'], ['hôte', 'host', 'host', 'Host'], ['délai dépassé', 'timeout', 'tiempo agotado', 'Zeitüberschreitung'], ['introuvable', 'not found', 'no encontrado', 'nicht gefunden'], ['interdit', 'forbidden', 'prohibido', 'verboten'], ['non autorisé', 'unauthorized', 'no autorizado', 'nicht autorisiert'], ['requête', 'request', 'solicitud', 'Anfrage'], ['réponse', 'response', 'respuesta', 'Antwort'], ['incident', 'incident', 'incidente', 'Vorfall'], ['analyse', 'analysis', 'análisis', 'Analyse'], ['recommandation', 'recommendation', 'recomendación', 'Empfehlung'], ['impact', 'impact', 'impacto', 'Auswirkung'], ['gravité', 'severity', 'gravedad', 'Schweregrad'], ['critique', 'critical', 'crítico', 'kritisch'], ['élevée', 'high', 'alta', 'hoch'], ['moyenne', 'medium', 'media', 'mittel'], ['faible', 'low', 'baja', 'niedrig'], ['attaquant', 'attacker', 'atacante', 'Angreifer'], ['compte', 'account', 'cuenta', 'Konto'], ['droits', 'privileges', 'privilegios', 'Rechte'], ['élévation de privilèges', 'privilege escalation', 'escalada de privilegios', 'Rechteausweitung'], ['injection SQL', 'SQL injection', 'inyección SQL', 'SQL-Injection'], ['force brute', 'brute force', 'fuerza bruta', 'Brute-Force'], ['tentative', 'attempt', 'intento', 'Versuch'], ['adresse', 'address', 'dirección', 'Adresse'], ['démarré', 'started', 'iniciado', 'gestartet'], ['arrêté', 'stopped', 'detenido', 'gestoppt'], ['redémarrage', 'reboot', 'reinicio', 'Neustart'], ['disque plein', 'disk full', 'disco lleno', 'Festplatte voll']];
  const CMDS = { ls: ['liste le contenu d\'un dossier', 'lists directory contents'], cd: ['change de dossier', 'changes directory'], pwd: ['affiche le dossier courant', 'prints the working directory'], cat: ['affiche le contenu d\'un fichier', 'prints a file\'s contents'], grep: ['cherche un motif dans du texte', 'searches text for a pattern'], tail: ['affiche la fin d\'un fichier (-f : en continu)', 'shows the end of a file (-f: follow)'], chmod: ['change les permissions d\'un fichier', 'changes file permissions'], chown: ['change le propriétaire d\'un fichier', 'changes file owner'], sudo: ['exécute une commande avec les droits administrateur', 'runs a command as administrator'], ssh: ['ouvre une session à distance chiffrée', 'opens an encrypted remote session'], ps: ['liste les processus', 'lists processes'], kill: ['envoie un signal (arrêt) à un processus', 'sends a signal (stop) to a process'], ss: ['liste les connexions et ports ouverts', 'lists sockets and open ports'], netstat: ['liste les connexions réseau (ancien outil)', 'lists network connections (legacy)'], ping: ['teste si un hôte répond', 'checks whether a host responds'], curl: ['envoie une requête HTTP', 'sends an HTTP request'], find: ['cherche des fichiers', 'searches for files'], systemctl: ['gère les services', 'manages services'], journalctl: ['lit les journaux système', 'reads system logs'], tcpdump: ['capture le trafic réseau', 'captures network traffic'], openssl: ['outils de cryptographie et de certificats', 'cryptography and certificate toolkit'], sha256sum: ['calcule une empreinte SHA-256', 'computes a SHA-256 hash'], ip: ['affiche et règle les interfaces réseau', 'shows and configures network interfaces'], iptables: ['règles du pare-feu Linux', 'Linux firewall rules'] };
  function traduireGloss(t, de, vers) {
    const ci = Object.keys(LANGS).indexOf(de), co = Object.keys(LANGS).indexOf(vers); if (ci === co) return [t, 0];
    let n = 0; const G = [...GLOSS].sort((a, b) => b[ci].length - a[ci].length);
    G.forEach(g => { const re = new RegExp(`(^|[^\\p{L}])(${g[ci].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}])`, 'giu'); t = t.replace(re, (m, p) => { n++; return p + g[co]; }); });
    return [t, n];
  }
  H.view('atlas-translator', {
    title: 'Atlas Translator', icon: 'atlas-translator', sub: 'Traduire rapports, commandes et journaux', zone: 'Atlas Intelligence',
    render(v) {
      const s = lire('h51-translator', { de: 'en', vers: 'fr', mode: 'gloss', txt: 'Dec 17 02:14:02 srv-web-01 sshd[1301]: Failed password for invalid user admin from 203.0.113.99 port 40007 ssh2\nDec 17 02:14:40 srv-web-01 sshd[1320]: Accepted password for deploy from 203.0.113.99 port 40122 ssh2' });
      const save = () => ecrire('h51-translator', s);
      const draw = (sortie = '', info = '') => {
        v.innerHTML = tete('atlas-translator', '🌍 Atlas Translator', 'Traduis des journaux, rapports techniques et commandes entre le français, l\'anglais, l\'espagnol et l\'allemand. Hors ligne, Atlas remplace le vocabulaire technique grâce à un glossaire (pratique pour les journaux) ; avec un modèle IA configuré, il traduit des textes complets.') +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><div class="tabs" style="margin:0;border:0">${[['gloss', '📘 Glossaire hors ligne'], ['ia', '🤖 Modèle IA'], ['cmd', '⌨️ Expliquer des commandes']].map(([k, n]) => `<button class="tab ${s.mode === k ? 'active' : ''}" data-mode="${k}">${n}</button>`).join('')}</div>${s.mode !== 'cmd' ? `<select id="tr-de">${Object.entries(LANGS).map(([k, n]) => `<option value="${k}" ${s.de === k ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn" id="tr-inv">⇄</button><select id="tr-vers">${Object.entries(LANGS).map(([k, n]) => `<option value="${k}" ${s.vers === k ? 'selected' : ''}>${n}</option>`).join('')}</select>` : `<select id="tr-vers">${['fr', 'en'].map(k => `<option value="${k}" ${s.vers === k ? 'selected' : ''}>${LANGS[k]}</option>`).join('')}</select>`}</div>
          <div class="grid2"><div class="card"><h3>📥 Texte</h3><textarea id="tr-txt" rows="10" spellcheck="false">${esc(s.txt)}</textarea><button class="btn primary" id="tr-go">${s.mode === 'cmd' ? 'Expliquer' : 'Traduire'}</button></div>
            <div class="card"><h3>📤 Résultat</h3><pre class="out tr-out">${esc(sortie)}</pre><p class="hint">${info}</p>${sortie ? '<button class="btn" id="tr-copy">📋 Copier</button>' : ''}</div></div>`;
        H.$$('[data-mode]', v).forEach(b => b.onclick = () => { s.mode = b.dataset.mode; if (s.mode === 'cmd') s.txt = 'sudo tail -f /var/log/auth.log | grep Failed\nss -tlnp\nchmod 600 ~/.ssh/id_ed25519'; save(); draw(); });
        const de = H.$('#tr-de', v); if (de) de.onchange = e => { s.de = e.target.value; save(); };
        H.$('#tr-vers', v).onchange = e => { s.vers = e.target.value; save(); };
        const inv = H.$('#tr-inv', v); if (inv) inv.onclick = () => { [s.de, s.vers] = [s.vers, s.de]; save(); draw(); };
        H.$('#tr-txt', v).oninput = e => { s.txt = e.target.value; save(); };
        const cp = H.$('#tr-copy', v); if (cp) cp.onclick = () => { navigator.clipboard?.writeText(sortie); H.toast?.('📋 Copié'); };
        H.$('#tr-go', v).onclick = async () => {
          H.journal?.earn('traducteur-atlas');
          if (s.mode === 'gloss') { const [t, n] = traduireGloss(s.txt, s.de, s.vers); H.journal?.log('atlas', `Atlas Translator : ${n} terme(s) traduit(s)`); return draw(t, `${n} terme(s) technique(s) remplacé(s) par le glossaire (${GLOSS.length} entrées). Le reste du texte est laissé tel quel : pour une traduction complète, utilise le mode « Modèle IA ».`); }
          if (s.mode === 'cmd') { const L = s.txt.split('\n').filter(l => l.trim()).map(l => { const parts = l.split('|').map(p => p.trim()); return `$ ${l}\n` + parts.map(p => { const w = p.split(/\s+/), c = w[0] === 'sudo' ? w[1] : w[0], d = CMDS[c]; return `  • ${w[0] === 'sudo' ? (s.vers === 'fr' ? 'sudo (en administrateur) : ' : 'sudo (as admin): ') : ''}${c} : ${d ? d[s.vers === 'fr' ? 0 : 1] : (s.vers === 'fr' ? 'commande inconnue du glossaire' : 'command not in glossary')}${w.length > (w[0] === 'sudo' ? 2 : 1) ? `  [${w.slice(w[0] === 'sudo' ? 2 : 1).join(' ')}]` : ''}`; }).join('\n'); }).join('\n\n'); return draw(L, `${Object.keys(CMDS).length} commandes connues. Les options entre crochets sont recopiées telles quelles.`); }
          draw('⏳ Traduction en cours…');
          try { const r = await llm([{ role: 'system', content: `Tu es un traducteur technique en cybersécurité. Traduis fidèlement de ${LANGS[s.de]} vers ${LANGS[s.vers]}. Garde intacts les adresses IP, noms de fichiers, commandes, horodatages et identifiants. Réponds uniquement par la traduction.` }, { role: 'user', content: s.txt }]); draw(r.texte, `Traduit par le modèle en ${(r.ms / 1000).toFixed(1)} s.`); }
          catch (e) { const [t, n] = traduireGloss(s.txt, s.de, s.vers); draw(t, `⚠️ ${esc(e.message)} Repli sur le glossaire : ${n} terme(s) traduit(s).`); }
        };
      };
      draw();
    },
  });

  /* ======================= 65. ATLAS VOICE CONTROL ======================= */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const parler = t => { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} };
  const sansAccent = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ').trim();
  function trouverLieu(q) {
    const n = sansAccent(q).replace(/^(la|le|les|l|au|aux|a la|du|de la)\s+/, ''); if (!n) return null;
    const C2 = [...Object.entries(H.views || {}).map(([id, x]) => [id, x.title || id]), ...Object.entries(H.rooms || {}).map(([id, r]) => [id, r.name || id])];
    let best = null, bs = 0; C2.forEach(([id, t]) => { const a = sansAccent(t), mots = n.split(' ').filter(w => w.length > 2); const sc = (a === n ? 100 : 0) + (a.includes(n) ? 50 : 0) + mots.filter(w => a.includes(w) || sansAccent(id).includes(w)).length * 10; if (sc > bs) { bs = sc; best = id; } });
    return bs >= 10 ? best : null;
  }
  function commande(texte) {
    const t = sansAccent(texte); let m;
    if (/^(aide|que peux tu faire|commandes)/.test(t)) return ['Je comprends : ouvre ou va à un lieu, retour au hall, état du hangar, combien d\'incidents, quelle heure, simule un incident ver, scan, intrus ou déni de service, annonce suivi d\'un message, allume l\'ordinateur, demande à Atlas suivi d\'une question.'];
    if (/(retour|reviens|va|aller).*(hall|accueil)|^accueil$|^hall$/.test(t)) { location.hash = ''; return ['Retour au hall.']; }
    if (/allume.*ordinateur|ouvre.*h51 ?os/.test(t)) { location.hash = 'h51os'; return ['J\'allume l\'ordinateur.']; }
    if (/(quelle heure|l heure)/.test(t)) return [`Il est ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`];
    if (/combien.*incident|incidents? (ouverts?|en cours)/.test(t)) { const n = H.incidents?.ouverts().length || 0; return [n ? `Il y a ${n} incident${n > 1 ? 's' : ''} ouvert${n > 1 ? 's' : ''}.` : 'Aucun incident ouvert.']; }
    if (/etat (du )?hangar|rapport|situation/.test(t)) { const P = predictions().filter(p => p.score >= 70); return [`${H.incidents?.ouverts().length || 0} incident(s) ouvert(s). ${H.reseau?.incident() ? 'Un incident réseau est en cours. ' : ''}${P.length ? `${P.length} risque(s) élevé(s), le premier : ${P[0].titre}.` : 'Aucun risque élevé prévu.'}`]; }
    if ((m = t.match(/simule (un |une )?(incident )?(ver|scan|intrus|appareil inconnu|deni de service|ddos)/))) { const ty = { ver: 'ver', scan: 'scan', intrus: 'intrus', 'appareil inconnu': 'intrus', 'deni de service': 'ddos', ddos: 'ddos' }[m[3]]; const ok = H.reseau?.simuler(ty); return [ok ? 'Incident réseau simulé. Bonne chance.' : 'Un incident réseau est déjà en cours.', ok ? 'reseau-hangar' : null]; }
    if ((m = texte.match(/^\s*annonce[rz]?\s+(.+)/i))) { H.interphone?.annoncer?.(m[1]); return ['Annonce diffusée.']; }
    if ((m = texte.match(/^\s*(demande a atlas|demande à atlas|atlas)\s*[,:]?\s+(.+)/i))) { const r = horsLigne(m[2]); return [r ? r.replace(/\*\*|`|#+\s/g, '').slice(0, 400) : 'Je n\'ai pas de réponse précise.']; }
    if ((m = t.match(/^(ouvre|va|aller|vas|emmene moi|montre moi|affiche)( a| au| aux| dans| vers)?\s+(.+)/))) { const id = trouverLieu(m[3]); if (id) { const nom = H.views?.[id]?.title || H.rooms?.[id]?.name; setTimeout(() => location.hash = id, 900); return [`J'ouvre ${nom}.`]; } return ['Je ne trouve pas ce lieu.']; }
    const id = trouverLieu(t); if (id && t.split(' ').length <= 4) { setTimeout(() => location.hash = id, 900); return [`J'ouvre ${H.views?.[id]?.title || H.rooms?.[id]?.name}.`]; }
    return ['Je n\'ai pas compris. Dis « aide » pour la liste des commandes.'];
  }
  H.atlasVoix = { commande };
  H.view('atlas-voice', {
    title: 'Atlas Voice Control', icon: 'atlas-voice', sub: 'Commander le hangar à la voix', zone: 'Atlas Intelligence',
    render(v) {
      const s = lire('h51-voice', { histo: [], repondre: true }); let rec = null, ecoute = false;
      const draw = () => {
        v.innerHTML = tete('atlas-voice', '🎙️ Atlas Voice Control', `Parle à Atlas pour piloter le hangar. ${SR ? 'Clique sur le micro et parle en français : la reconnaissance vocale est assurée par ton navigateur.' : 'Ton navigateur ne propose pas la reconnaissance vocale (essaie Chrome ou Edge) : tu peux taper les commandes ci-dessous.'}`) +
          `<div class="card av-micro"><button class="av-btn ${ecoute ? 'on' : ''}" id="av-mic" ${SR ? '' : 'disabled'}>${ecoute ? '⏺' : '🎙️'}</button><div><b>${ecoute ? 'J\'écoute… parle maintenant.' : 'Micro coupé'}</b><p class="hint" style="margin:0">Exemples : « ouvre le réseau du hangar », « combien d'incidents », « simule un incident ver », « annonce pause café », « retour au hall ».</p></div></div>
          <div class="card row" style="gap:6px"><input id="av-txt" placeholder="…ou tape une commande" style="flex:1"><button class="btn primary" id="av-go">Envoyer</button><label class="row" style="gap:4px;margin:0"><input type="checkbox" id="av-rep" ${s.repondre ? 'checked' : ''}> réponse vocale</label></div>
          <div class="card"><h3>🗒️ Historique</h3><ul class="cm-fil">${s.histo.slice(0, 12).map(([t, q, r]) => `<li><small>${new Date(t).toLocaleTimeString('fr-FR')}</small> 🗣️ <b>${esc(q)}</b><br>◉ ${esc(r)}</li>`).join('') || '<li class="hint">Aucune commande pour l\'instant.</li>'}</ul></div>`;
        const exec = q => { const [r, aller] = commande(q); s.histo.unshift([Date.now(), q, r]); s.histo.length = Math.min(s.histo.length, 40); ecrire('h51-voice', s); if (s.repondre) parler(r); H.journal?.log('atlas', `Commande vocale : « ${q.slice(0, 60)} »`); H.journal?.earn('commande-vocale'); if (aller) setTimeout(() => location.hash = aller, 900); if (location.hash === '#atlas-voice') draw(); };
        H.$('#av-go', v).onclick = () => { const q = H.$('#av-txt', v).value.trim(); if (q) exec(q); };
        H.$('#av-txt', v).onkeydown = e => { if (e.key === 'Enter') H.$('#av-go', v).click(); };
        H.$('#av-rep', v).onchange = e => { s.repondre = e.target.checked; ecrire('h51-voice', s); };
        const mic = H.$('#av-mic', v); if (mic && SR) mic.onclick = () => {
          if (ecoute) { rec?.stop(); ecoute = false; return draw(); }
          rec = new SR(); rec.lang = 'fr-FR'; rec.interimResults = false; rec.maxAlternatives = 1;
          rec.onresult = e => { const q = e.results[0][0].transcript; ecoute = false; exec(q); };
          rec.onerror = e => { ecoute = false; draw(); H.toast?.('🎙️ ' + (e.error === 'not-allowed' ? 'Accès au micro refusé.' : 'Reconnaissance interrompue : ' + e.error)); };
          rec.onend = () => { if (ecoute) { ecoute = false; draw(); } };
          try { rec.start(); ecoute = true; draw(); } catch { ecoute = false; }
        };
      };
      draw();
    },
  });

  /* ======================= 66. ATLAS MEMORY CORE ======================= */
  H.view('atlas-memory', {
    title: 'Atlas Memory Core', icon: 'atlas-memory', sub: 'Projets, missions, personnes et événements', zone: 'Atlas Intelligence',
    render(v) {
      const s = lire('h51-memory', { onglet: 'projets', souvenirs: [], q: '' }), save = () => ecrire('h51-memory', s);
      const projets = () => { const L = []; try { (lire('h51-projets', { projets: null }).projets || []).forEach(p => L.push({ nom: p.nom, src: 'Bureau des projets', det: `${p.taches.filter(t => t[1] === 'fait').length}/${p.taches.length} tâches terminées`, lien: 'projets' })); } catch {} const r = lire('h51-rapport', { findings: [] }); if (r.findings?.length) L.push({ nom: r.titre || 'Rapport de pentest', src: 'Cabinet pro', det: `${r.findings.length} constat(s) · ${r.client || ''}`, lien: 'rapport-pentest' }); (lire('h51-procedures', { liste: [] }).liste || []).forEach(p => L.push({ nom: p.titre, src: 'Procédures', det: `v${p.version} · ${p.etapes.length} étapes`, lien: 'procedures' })); (lire('h51-preuves', { dossiers: [] }).dossiers || []).forEach(d => L.push({ nom: d.nom, src: 'Gestionnaire de preuves', det: `${d.preuves.length} preuve(s)`, lien: 'preuves' })); return L; };
      const missions = () => { const L = [], st = lire('h51-missions', {}); (H.views?.missions?.MISSIONS || []).forEach(m => { const f = m.steps.filter((_, k) => st[m.id + k]).length; L.push({ nom: m.titre, src: 'Missions d\'enquête', det: `${f}/${m.steps.length} étapes · ${m.niveau}`, lien: 'missions', fait: f === m.steps.length }); }); const os = lire('h51-os', { mission: {} }); Object.entries(H.h51os?.SESSIONS || {}).filter(([k]) => k !== 'agent').forEach(([k, x]) => L.push({ nom: x.nom.replace('Mission : ', ''), src: 'H51 OS', det: os.mission?.[k]?.fini ? 'accomplie' : 'en cours ou pas commencée', lien: 'h51os', fait: !!os.mission?.[k]?.fini })); return L; };
      const personnes = () => (H.employes?.EMP || []).map(e => { const n = ev().filter(x => (x.text || '').includes(e[1].split(' ')[0])).length; return { nom: e[1], src: e[2], det: `${e[3]} · ${e[4]} · ${n} événement(s) le mentionnent`, lien: 'equipe-hangar', c: e[5] }; });
      const evenements = () => { const J = {}; ev().slice(0, 400).forEach(e => { const d = new Date(e.t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); (J[d] ||= []).push(e); }); return J; };
      const draw = msg => {
        const q = s.q.toLowerCase(), f = x => !q || JSON.stringify(x).toLowerCase().includes(q);
        const O = [['projets', '📁 Projets'], ['missions', '🎯 Missions'], ['personnes', '👥 Personnes'], ['evenements', '🗓️ Événements'], ['souvenirs', '💭 Souvenirs']];
        const carte = x => `<a class="mc-it" href="#${x.lien}" style="${x.c ? `--c:${x.c}` : ''}"><b>${x.fait ? '✅ ' : ''}${esc(x.nom)}</b><small>${esc(x.src)}</small><span>${esc(x.det)}</span></a>`;
        let corps = '';
        if (s.onglet === 'projets') corps = `<div class="mc-g">${projets().filter(f).map(carte).join('') || '<p class="hint">Aucun projet trouvé.</p>'}</div>`;
        if (s.onglet === 'missions') corps = `<div class="mc-g">${missions().filter(f).map(carte).join('')}</div>`;
        if (s.onglet === 'personnes') corps = `<div class="mc-g">${personnes().filter(f).map(carte).join('')}</div>`;
        if (s.onglet === 'evenements') { const J = evenements(); corps = Object.entries(J).map(([d, L]) => { const L2 = L.filter(f); return L2.length ? `<h4>${d} <small class="hint">${L2.length}</small></h4><ul class="cm-fil">${L2.slice(0, 30).map(e => `<li><small>${new Date(e.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small> ${H.journal?.TYPE_ICON?.[e.type] || '•'} ${esc(e.text)}</li>`).join('')}</ul>` : ''; }).join('') || '<p class="hint">Aucun événement.</p>'; }
        if (s.onglet === 'souvenirs') corps = `<div class="grid2"><div>${s.souvenirs.filter(f).map((x, i) => `<div class="mc-sv"><b>${esc(x.titre)}</b><small>${new Date(x.t).toLocaleDateString('fr-FR')} · ${esc(x.tags)}</small><p>${esc(x.texte)}</p><button class="icon-btn" data-sup="${i}">🗑️</button></div>`).join('') || '<p class="hint">Aucun souvenir enregistré.</p>'}</div><div class="card"><h3>➕ Nouveau souvenir</h3><label class="pro-f"><span>Titre</span><input id="mc-t"></label><label class="pro-f"><span>Étiquettes (projet, personne, mission…)</span><input id="mc-g" placeholder="valdorne, ines"></label><label class="pro-f"><span>Ce qu'Atlas doit retenir</span><textarea id="mc-x" rows="4"></textarea></label><button class="btn primary" id="mc-add">Retenir</button></div></div>`;
        v.innerHTML = tete('atlas-memory', '🧠 Atlas Memory Core', 'La mémoire organisée d\'Atlas : tout ce qui s\'est passé dans le hangar, rangé par projets, missions, personnes virtuelles et événements, plus les souvenirs que tu lui demandes de garder. La recherche fouille tous les tiroirs à la fois.') + bulle(msg) +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><div class="tabs" style="margin:0;border:0">${O.map(([k, n]) => `<button class="tab ${s.onglet === k ? 'active' : ''}" data-o="${k}">${n}</button>`).join('')}</div><input id="mc-q" placeholder="🔎 chercher partout" value="${esc(s.q)}" style="flex:1;min-width:160px"></div>
          <div class="stats"><div class="stat"><b>${projets().length}</b><span>projets</span></div><div class="stat"><b>${missions().length}</b><span>missions</span></div><div class="stat"><b>${(H.employes?.EMP || []).length}</b><span>personnes</span></div><div class="stat"><b>${ev().length}</b><span>événements</span></div><div class="stat"><b>${s.souvenirs.length}</b><span>souvenirs</span></div></div><div class="card">${corps}</div>`;
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { s.onglet = b.dataset.o; save(); draw(); });
        const qi = H.$('#mc-q', v); qi.oninput = () => { s.q = qi.value; save(); clearTimeout(qi._t); qi._t = setTimeout(() => { draw(); const n = H.$('#mc-q', v); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
        const add = H.$('#mc-add', v); if (add) add.onclick = () => { const titre = H.$('#mc-t', v).value.trim(), texte = H.$('#mc-x', v).value.trim(); if (!titre || !texte) return draw(['faute', 'Titre et contenu obligatoires.']); s.souvenirs.unshift({ t: Date.now(), titre, texte, tags: H.$('#mc-g', v).value.trim() }); save(); H.journal?.log('atlas', `Memory Core : souvenir « ${titre} »`); H.journal?.earn('memoire-atlas'); draw(['ok', '✔ Atlas s\'en souviendra.']); };
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { s.souvenirs.splice(+b.dataset.sup, 1); save(); draw(); });
      };
      draw();
    },
  });
  H.atlasMemoire = () => lire('h51-memory', { souvenirs: [] }).souvenirs;

  /* ======================= 67. ATLAS LABORATORY ======================= */
  const PROMPTS = [['Expliquer une faille', 'Explique en 5 phrases simples ce qu\'est une injection SQL et comment s\'en protéger.'], ['Analyser un journal', 'Que se passe-t-il dans ce journal ?\nFailed password for invalid user admin from 203.0.113.99 port 40007 ssh2 (x12)\nAccepted password for deploy from 203.0.113.99 port 40122 ssh2'], ['Écrire une règle', 'Écris une règle Sigma qui détecte vssadmin delete shadows.'], ['Résumer', 'Résume en 3 points les étapes de la réponse à incident selon le NIST.']];
  H.view('atlas-lab', {
    title: 'Atlas Laboratory', icon: 'atlas-lab', sub: 'Comparer des modèles IA locaux (Ollama)', zone: 'Atlas Intelligence',
    render(v) {
      const s = lire('h51-atlas-lab', { url: cfg().url && cfg().engine === 'ollama' ? cfg().url : 'http://localhost:11434', modeles: [], choisis: [], prompt: PROMPTS[0][1], systeme: 'Tu es Atlas, assistant de cybersécurité. Réponds en français, de façon concise et exacte.', temp: 0.3, histo: [] });
      const save = () => ecrire('h51-atlas-lab', s); let res = {}, etat = '';
      const draw = msg => {
        const cols = [...s.choisis, 'atlas-hors-ligne'];
        v.innerHTML = tete('atlas-lab', '🧪 Atlas Laboratory', 'Teste plusieurs modèles IA locaux avec Ollama et compare leurs réponses au même message : durée, vitesse (jetons par seconde), longueur, et ta propre note. La réponse d\'Atlas hors ligne sert de point de comparaison. Rien ne sort de ta machine.') + bulle(msg) +
          `<div class="card"><div class="row" style="gap:6px;flex-wrap:wrap"><label class="pro-f" style="flex:1;min-width:220px"><span>Adresse d'Ollama</span><input id="al-url" value="${esc(s.url)}"></label><button class="btn" id="al-list">🔄 Lister les modèles</button><span class="hint" style="margin:0">${etat}</span></div>
            <div class="al-mods">${s.modeles.map(m => `<label><input type="checkbox" data-mod="${esc(m)}" ${s.choisis.includes(m) ? 'checked' : ''}> ${esc(m)}</label>`).join('') || '<p class="hint">Aucun modèle listé. Lance Ollama sur ta machine (<code>ollama serve</code>) en autorisant le navigateur : <code>OLLAMA_ORIGINS=* ollama serve</code>, puis clique sur « Lister les modèles ». Exemples : <code>ollama pull llama3.2</code>, <code>ollama pull mistral</code>, <code>ollama pull qwen2.5</code>.</p>'}</div></div>
          <div class="card"><div class="row" style="gap:6px;flex-wrap:wrap">${PROMPTS.map((p, i) => `<button class="btn" data-pr="${i}">${p[0]}</button>`).join('')}</div><label class="pro-f"><span>Consigne système</span><input id="al-sys" value="${esc(s.systeme)}"></label><label class="pro-f"><span>Message</span><textarea id="al-p" rows="4">${esc(s.prompt)}</textarea></label><button class="btn primary" id="al-go">▶ Lancer la comparaison</button></div>
          <div class="al-cols" style="grid-template-columns:repeat(${cols.length},minmax(240px,1fr))">${cols.map(m => { const r = res[m]; return `<div class="card al-col"><h3>${m === 'atlas-hors-ligne' ? '◉ Atlas hors ligne' : '🤖 ' + esc(m)}</h3>${r ? (r.err ? `<div class="rp-bulle rpb-faute">${esc(r.err)}</div>` : r.enCours ? '<p class="hint">⏳ génération…</p>' : `<div class="al-met"><span>⏱️ ${(r.ms / 1000).toFixed(1)} s</span>${r.tps ? `<span>⚡ ${r.tps.toFixed(1)} jet./s</span>` : ''}<span>📏 ${r.texte.length} car.</span></div><div class="al-txt">${md(r.texte)}</div><div class="al-note">${[1, 2, 3, 4, 5].map(n => `<button data-note="${esc(m)}:${n}" class="${r.note >= n ? 'on' : ''}">★</button>`).join('')}</div>`) : '<p class="hint">En attente.</p>'}</div>`; }).join('')}</div>
          ${s.histo.length ? `<div class="card"><h3>📊 Historique des comparaisons</h3><table class="pro-tab"><tr><th>Date</th><th>Message</th><th>Modèle</th><th>Durée</th><th>Vitesse</th><th>Note</th></tr>${s.histo.slice(0, 20).map(h => `<tr><td>${new Date(h.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</td><td>${esc(h.p.slice(0, 40))}…</td><td>${esc(h.m)}</td><td>${(h.ms / 1000).toFixed(1)} s</td><td>${h.tps ? h.tps.toFixed(1) : '—'}</td><td>${'★'.repeat(h.note || 0)}</td></tr>`).join('')}</table></div>` : ''}`;
        H.$('#al-url', v).onchange = e => { s.url = e.target.value.trim(); save(); };
        H.$('#al-sys', v).oninput = e => { s.systeme = e.target.value; save(); };
        H.$('#al-p', v).oninput = e => { s.prompt = e.target.value; save(); };
        H.$$('[data-pr]', v).forEach(b => b.onclick = () => { s.prompt = PROMPTS[+b.dataset.pr][1]; save(); draw(); });
        H.$$('[data-mod]', v).forEach(c => c.onchange = () => { s.choisis = c.checked ? [...new Set([...s.choisis, c.dataset.mod])].slice(0, 3) : s.choisis.filter(x => x !== c.dataset.mod); save(); draw(); });
        H.$('#al-list', v).onclick = async () => { etat = '⏳'; draw(); try { const r = await fetch(s.url.replace(/\/$/, '') + '/api/tags'); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); s.modeles = (j.models || []).map(m => m.name); save(); etat = `${s.modeles.length} modèle(s) trouvé(s)`; draw(); } catch (e) { etat = ''; draw(['faute', `Ollama ne répond pas à ${esc(s.url)} (${esc(e.message)}). Vérifie qu'il tourne et qu'il accepte les requêtes du navigateur (variable OLLAMA_ORIGINS).`]); } };
        H.$$('[data-note]', v).forEach(b => b.onclick = () => { const [m, n] = b.dataset.note.split(':'); if (res[m]) { res[m].note = +n; const h = s.histo.find(x => x.id === res[m].id); if (h) h.note = +n; save(); draw(); } });
        H.$('#al-go', v).onclick = async () => {
          res = {}; const t0 = performance.now(), off = horsLigne(s.prompt); res['atlas-hors-ligne'] = { texte: off || 'Pas de réponse hors ligne pour ce message.', ms: performance.now() - t0 };
          s.choisis.forEach(m => res[m] = { enCours: 1 }); draw();
          for (const m of s.choisis) {
            try { const r = await llm([{ role: 'system', content: s.systeme }, { role: 'user', content: s.prompt }], { engine: 'ollama', url: s.url, model: m }); res[m] = { ...r, id: Math.random().toString(36).slice(2, 8) }; s.histo.unshift({ id: res[m].id, t: Date.now(), p: s.prompt, m, ms: r.ms, tps: r.tps }); s.histo.length = Math.min(s.histo.length, 60); save(); H.journal?.earn('labo-ia'); }
            catch (e) { res[m] = { err: e.message }; }
            draw();
          }
          H.journal?.log('atlas', `Atlas Laboratory : comparaison de ${s.choisis.length} modèle(s)`);
        };
      };
      draw();
    },
  });

  /* ======================= 68. ATLAS AGENTS ======================= */
  const AGENTS = [
    ['soc', '🛡️', 'Atlas SOC', 'détection', '#56ccf2', 'Tu es Atlas SOC, analyste de détection. Tu proposes quoi surveiller, quelles alertes et quelles requêtes de recherche dans les journaux.'],
    ['dfir', '🔬', 'Atlas DFIR', 'investigation', '#bb6bd9', 'Tu es Atlas DFIR, enquêteur numérique. Tu proposes comment préserver les preuves, construire la chronologie et trouver la cause.'],
    ['red', '🎯', 'Atlas Red Team', 'audit en laboratoire', '#eb5757', 'Tu es Atlas Red Team. Tu travailles uniquement en laboratoire, sur le périmètre fictif du hangar, avec autorisation : tu listes les faiblesses à vérifier et les tests de contrôle à mener dans les salles d\'entraînement, sans fournir de code offensif.'],
    ['osint', '🔎', 'Atlas OSINT', 'renseignement', '#f2994a', 'Tu es Atlas OSINT, analyste du renseignement en sources ouvertes. Tu relies les indicateurs (IP, domaines, groupes) et proposes des vérifications.'],
    ['dev', '💻', 'Atlas Dev', 'programmation', '#6fcf7f', 'Tu es Atlas Dev. Tu proposes de petits scripts défensifs (analyse de journaux, automatisation) clairs et sûrs.'],
    ['prof', '🎓', 'Atlas Teacher', 'formation', '#f2c230', 'Tu es Atlas Teacher. Tu expliques simplement les notions en jeu et proposes des exercices du hangar pour progresser.'],
  ];
  const THEMES = [['phishing', /phishing|hame[cç]on|courriel|mail|pi[eè]ce jointe/i], ['ransomware', /ran[cç]on|ransomware|chiffr/i], ['ver', /\bver\b|propag|worm/i], ['ssh', /ssh|force brute|brute force|mot de passe/i], ['web', /web|sql|xss|site|injection/i], ['reseau', /r[ée]seau|vlan|pare-feu|firewall|scan/i], ['malware', /malware|virus|svch0st|processus|ex[ée]cutable/i], ['fuite', /fuite|exfiltr|donn[ée]es/i]];
  function contribution(a, tache) {
    const th = THEMES.filter(t => t[1].test(tache)).map(t => t[0]), inc = H.reseau?.incident(), ouv = H.incidents?.ouverts() || [];
    const has = x => th.includes(x);
    switch (a) {
      case 'soc': return `**Détection.** ${ouv.length ? `${ouv.length} incident(s) déjà ouvert(s), dont « ${ouv[0].titre} ». ` : ''}${inc ? `Le réseau signale : ${inc.nom}. ` : ''}Je surveille ${has('ssh') ? 'les échecs d\'authentification SSH par IP (alerte au-delà de 5 en 1 minute) et toute connexion réussie qui suit' : has('phishing') ? 'les processus lancés par Word ou Outlook (PowerShell encodé, certutil)' : has('ver') ? 'les connexions SMB entre postes, anormales dans un réseau segmenté' : has('web') ? 'les erreurs 500 en rafale et les motifs d\'injection dans les URL' : 'les connexions sortantes inhabituelles et les nouveaux processus non signés'}. Outils : [analyseur de logs](#logs), [générateur Sigma](#sigma-gen).`;
      case 'dfir': return `**Investigation.** 1) Préserver : copier la mémoire puis le disque, empreinte SHA-256 dans le [gestionnaire de preuves](#preuves). 2) Chronologie : premier signe, propagation, actions de l\'attaquant. 3) Cause : ${has('phishing') ? 'retrouver le courriel d\'origine et la pièce jointe' : has('ssh') ? 'le compte utilisé et la provenance de la connexion' : has('ver') ? 'le premier poste infecté (patient zéro)' : 'le point d\'entrée'}. Le [labo DFIR](#dfir) aide à ordonner les événements.`;
      case 'red': return `**Audit en laboratoire** (périmètre fictif du hangar, autorisé). À vérifier : ${[...new Set((H.reseau?.audit() || []).map(x => x[1].split(' : ')[0]))].slice(0, 3).join(' ; ') || 'la segmentation semble propre'}. ${has('web') ? 'Contrôler la validation des entrées dans la [salle web](#web) et le [labo de vulnérabilités](#vuln). ' : ''}${has('ssh') ? 'Vérifier que l\'authentification par mot de passe SSH est coupée ([comparateur de configurations](#comparateur)). ' : ''}Chaque constat va dans le [rapport de pentest](#rapport-pentest) avec son score [CVSS](#cvss).`;
      case 'osint': { const ips = (tache.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || []); return `**Renseignement.** ${ips.length ? `Indicateurs repérés dans la demande : ${ips.join(', ')}. ` : ''}Je croise avec les rapports et les autres sources du [centre de renseignement](#renseignement) et la [Threat Intel](#threatintel). ${has('phishing') ? 'Vérifier le domaine de l\'expéditeur (homoglyphes, date de création).' : has('ransomware') ? 'Chercher une revendication et les indicateurs connus du groupe.' : 'Relier les IP aux groupes déjà suivis.'}`; }
      case 'dev': return `**Automatisation.** Petit script défensif proposé :\n\`\`\`\n# compter les échecs d'authentification par IP\nimport re, collections\nc = collections.Counter(re.findall(r"Failed password .* from (\\S+)", open("auth.log").read()))\nfor ip, n in c.most_common(10): print(ip, n)\n\`\`\`\nÀ adapter${has('web') ? ' (pour un journal web, compter les codes 4xx/5xx par IP)' : ''}.`;
      case 'prof': return `**Formation.** Notions en jeu : ${th.length ? th.map(t => ({ phishing: 'hameçonnage et double extension', ransomware: 'rançongiciel et sauvegardes 3-2-1', ver: 'propagation latérale et segmentation', ssh: 'authentification forte et force brute', web: 'injection et validation des entrées', reseau: 'VLAN et moindre privilège réseau', malware: 'processus déguisés et persistance', fuite: 'exfiltration et RGPD (notification sous 72 h)' })[t]).join(', ') : 'réponse à incident (préparer, détecter, contenir, éradiquer, rétablir, tirer les leçons)'}. Pour t\'entraîner : [quiz du jour](#quiz), [missions d'enquête](#missions).`;
    }
  }
  H.view('atlas-agents', {
    title: 'Atlas Agents', icon: 'atlas-agents', sub: 'Six assistants spécialisés qui travaillent ensemble', zone: 'Atlas Intelligence',
    render(v) {
      const s = lire('h51-agents', { tache: 'Le poste pc-compta-07 contacte 203.0.113.66 après l\'ouverture d\'une pièce jointe.', actifs: AGENTS.map(a => a[0]), ia: false, fil: [] }), save = () => ecrire('h51-agents', s);
      let enCours = false;
      const draw = msg => {
        v.innerHTML = tete('atlas-agents', '🤝 Atlas Agents', 'Six assistants spécialisés se partagent une tâche : chacun apporte son regard (détection, investigation, audit en laboratoire, renseignement, programmation, formation), puis Atlas en fait un plan d\'action. Hors ligne, ils s\'appuient sur l\'état réel du hangar ; avec un modèle configuré, chacun interroge le modèle avec son propre rôle.') + bulle(msg) +
          `<div class="card"><label class="pro-f"><span>Tâche à confier à l'équipe</span><textarea id="ag-t" rows="3">${esc(s.tache)}</textarea></label><div class="ag-choix">${AGENTS.map(a => `<label style="--c:${a[4]}"><input type="checkbox" data-ag="${a[0]}" ${s.actifs.includes(a[0]) ? 'checked' : ''}> ${a[1]} ${a[2]} <small>${a[3]}</small></label>`).join('')}</div>
            <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="ag-go" ${enCours ? 'disabled' : ''}>▶ Lancer l'équipe</button><label class="row" style="gap:4px;margin:0"><input type="checkbox" id="ag-ia" ${s.ia ? 'checked' : ''}> utiliser le modèle IA configuré (${esc(cfg().engine)})</label></div></div>
          <div class="ag-fil">${s.fil.map(([id, t]) => { const a = AGENTS.find(x => x[0] === id) || ['atlas', '◉', 'Atlas (coordination)', 'synthèse', C]; return `<div class="ag-msg" style="--c:${a[4]}"><b>${a[1]} ${a[2]}</b><div>${md(t).replace(/\[([^\]]+)\]\(#([\w-]+)\)/g, '<a href="#$2">$1</a>').replace(/<code>([^<]*)<\/code>/g, '<code>$1</code>')}</div></div>`; }).join('')}</div>`;
        H.$('#ag-t', v).oninput = e => { s.tache = e.target.value; save(); };
        H.$$('[data-ag]', v).forEach(c => c.onchange = () => { s.actifs = AGENTS.map(a => a[0]).filter(id => id === c.dataset.ag ? c.checked : s.actifs.includes(id)); save(); });
        H.$('#ag-ia', v).onchange = e => { s.ia = e.target.checked; save(); };
        H.$('#ag-go', v).onclick = async () => {
          if (!s.tache.trim() || !s.actifs.length) return draw(['faute', 'Décris une tâche et choisis au moins un agent.']);
          enCours = true; s.fil = [['atlas', `Tâche reçue : « ${s.tache} ». Je la confie à ${s.actifs.length} agent(s).`]]; save(); draw();
          for (const id of s.actifs) {
            const a = AGENTS.find(x => x[0] === id); let t;
            if (s.ia) { try { const prev = s.fil.slice(1).map(([k, x]) => `${k} : ${x}`).join('\n\n'); t = (await llm([{ role: 'system', content: a[5] + ' Réponds en français en 4 phrases maximum.' }, { role: 'user', content: `Tâche : ${s.tache}\n\nContributions des collègues :\n${prev || '(aucune)'}` }])).texte; } catch (e) { t = contribution(id, s.tache) + `\n_(modèle indisponible : ${e.message})_`; } }
            else { await new Promise(r => setTimeout(r, 350)); t = contribution(id, s.tache); }
            s.fil.push([id, t]); save(); draw();
          }
          const P = ['Contenir d\'abord (isoler la machine touchée, bloquer les indicateurs).', 'Préserver les preuves avant de nettoyer.', 'Chercher l\'étendue (autres machines, autres comptes).', 'Corriger la cause et durcir la configuration.', 'Documenter : rapport, leçons apprises, formation.'];
          s.fil.push(['atlas', `**Plan d'action proposé** :\n${P.map((x, i) => `${i + 1}. ${x}`).join('\n')}\nLes actions qui modifient le hangar passent par [Atlas Autopilot](#atlas-autopilot), avec ta validation.`]); save(); enCours = false;
          H.journal?.log('atlas', `Atlas Agents : ${s.actifs.length} agent(s) sur « ${s.tache.slice(0, 50)} »`); H.journal?.earn('chef-agents'); draw();
        };
      };
      draw();
    },
  });

  /* ======================= 69. ATLAS AUTOPILOT ======================= */
  function analyser() {
    const A = [], now = Date.now();
    const inc = H.reseau?.incident(); if (inc) { const comp = (H.reseau.hotes() || []).filter(h => (h.comp || (inc.type === 'intrus' && h.ip === '10.51.40.66')) && !h.isole); comp.forEach(h => A.push({ id: 'iso-' + h.ip, imp: 1, titre: `Isoler ${h.nom} (${h.ip})`, pourquoi: `Incident réseau en cours : ${inc.nom}. Cette machine est compromise ou suspecte.`, faire: () => H.reseau.isoler(h.ip), lien: 'reseau-hangar' })); if (inc.type === 'ddos') A.push({ id: 'ddos', imp: 0, titre: 'Ouvrir la console réseau pour activer la protection anti-DDoS', pourquoi: 'Le site web de la DMZ est saturé.', lien: 'reseau-hangar' }); }
    (H.reseau?.regles() || []).forEach((r, i) => { if (r[3] === 'allow' && r[0] === 'invites' && r[1] !== 'internet') A.push({ id: 'regle-' + i, imp: 1, titre: `Bloquer la règle ${i + 1} (Wi-Fi invités → ${r[1]})`, pourquoi: 'Le Wi-Fi invités ne devrait atteindre qu\'Internet ; cette règle « temporaire » ouvre les serveurs.', faire: () => H.reseau.majRegle(i, 'deny'), lien: 'reseau-hangar' }); });
    predictions().filter(p => p.cat.includes('Maintenance') && p.score >= 80).forEach(p => A.push({ id: 'maint-' + p.titre, imp: 0, titre: `Planifier la maintenance : ${p.titre}`, pourquoi: p.quand + '.', lien: 'maintenance' }));
    try { const cv = JSON.parse(localStorage.getItem('h51-cve') || '{}'); ['CVE-2021-44228', 'CVE-2020-1472', 'CVE-2019-0708'].forEach(id => { const st = cv.suivi?.[id]?.statut || 'analyser'; if (st === 'analyser') A.push({ id: 'cve-' + id, imp: 1, titre: `Passer ${id} en « à corriger »`, pourquoi: 'CVE critique exploitée activement (catalogue KEV), toujours « à analyser ».', faire: () => { const c = JSON.parse(localStorage.getItem('h51-cve') || '{}'); c.suivi ||= {}; (c.suivi[id] ||= {}).statut = 'corriger'; localStorage.setItem('h51-cve', JSON.stringify(c)); return true; }, lien: 'cve' }); }); } catch {}
    const ouv = H.incidents?.ouverts() || []; if (ouv.length) A.push({ id: 'rapport-sit', imp: 0, auto: 1, titre: 'Rapport de situation préparé', pourquoi: `${ouv.length} incident(s) ouvert(s) : rapport prêt à télécharger.`, lien: null });
    try { const r = JSON.parse(localStorage.getItem('h51-rapport') || '{}'); if ((r.findings || []).length) A.push({ id: 'resultats', imp: 0, auto: 1, titre: 'Résultats du pentest organisés', pourquoi: `${r.findings.length} constat(s) classés par gravité dans le rapport de situation.`, lien: 'rapport-pentest' }); } catch {}
    return A;
  }
  function rapportSituation() {
    const ouv = H.incidents?.ouverts() || [], P = predictions().slice(0, 6), inc = H.reseau?.incident(); let F = [];
    try { F = (JSON.parse(localStorage.getItem('h51-rapport') || '{}').findings || []).map(f => [f.titre, H.cvss?.scoreVect(f.vecteur)?.score || 0]).sort((a, b) => b[1] - a[1]); } catch {}
    return `# Rapport de situation du Hangar 51\n\nPréparé automatiquement par Atlas Autopilot le ${new Date().toLocaleString('fr-FR')}.\n\n## Incidents ouverts (${ouv.length})\n\n${ouv.map(i => `- ${i.num} · ${i.prio} · ${i.titre}`).join('\n') || '- Aucun'}\n\n## Réseau\n\n- ${inc ? 'Incident en cours : ' + inc.nom : 'Aucun incident réseau'}\n- ${(H.reseau?.audit() || []).length} alerte(s) d'audit de segmentation\n\n## Risques anticipés (Atlas Predict)\n\n${P.map(p => `- ${p.score}/100 · ${p.titre} : ${p.quand}`).join('\n')}\n\n## Résultats du pentest\n\n${F.map(([t, sc]) => `- ${sc.toFixed(1)} · ${t}`).join('\n') || '- Aucun constat'}\n\n## Prochaines étapes proposées\n\n${analyser().filter(a => !a.auto).map((a, i) => `${i + 1}. ${a.titre}${a.imp ? ' (validation requise)' : ''}`).join('\n') || '1. Rien d\'urgent : poursuivre la surveillance.'}\n`;
  }
  H.view('atlas-autopilot', {
    title: 'Atlas Autopilot', icon: 'atlas-autopilot', sub: 'Préparer, organiser, proposer… et attendre ta validation', zone: 'Atlas Intelligence',
    render(v) {
      const s = lire('h51-autopilot', { auto: false, decisions: [], refus: {} }), save = () => ecrire('h51-autopilot', s);
      const draw = msg => {
        const A = analyser().filter(a => !s.refus[a.id]), imp = A.filter(a => a.imp), prep = A.filter(a => !a.imp);
        v.innerHTML = tete('atlas-autopilot', '🧭 Atlas Autopilot', 'Atlas surveille le hangar, prépare les rapports, organise les résultats et propose les prochaines étapes. Il fait seul ce qui ne change rien (rédiger, classer, résumer). Tout ce qui modifie le hangar (isoler une machine, changer une règle du pare-feu, changer un statut) attend ta validation.') + bulle(msg) +
          `<div class="card row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="ap-run">🔄 Analyser maintenant</button><label class="row" style="gap:4px;margin:0"><input type="checkbox" id="ap-auto" ${s.auto ? 'checked' : ''}> analyse automatique toutes les 2 minutes (sur cette page)</label><button class="btn" id="ap-dl">⬇ Rapport de situation</button></div>
          <div class="grid2"><div class="card"><h3>✋ En attente de ta validation (${imp.length})</h3>${imp.map(a => `<div class="ap-act"><b>${esc(a.titre)}</b><p class="hint" style="margin:2px 0">${esc(a.pourquoi)}</p><div class="row" style="gap:6px;margin:0"><button class="btn primary" data-ok="${esc(a.id)}">✔ Valider</button><button class="btn" data-non="${esc(a.id)}">✘ Refuser</button>${a.lien ? `<a class="btn" href="#${a.lien}">Voir</a>` : ''}</div></div>`).join('') || '<p class="hint">Rien à valider.</p>'}</div>
            <div class="card"><h3>🤖 Préparé par Atlas (${prep.length})</h3>${prep.map(a => `<div class="ap-act prep"><b>${a.auto ? '✅' : '💡'} ${esc(a.titre)}</b><p class="hint" style="margin:2px 0">${esc(a.pourquoi)}</p>${a.lien ? `<a href="#${a.lien}">Ouvrir →</a>` : a.id === 'rapport-sit' ? '<a href="#" data-dl2>Télécharger →</a>' : ''}</div>`).join('') || '<p class="hint">Rien à préparer.</p>'}</div></div>
          <div class="card"><h3>📜 Journal des décisions</h3><ul class="cm-fil">${s.decisions.slice(0, 15).map(([t, x, r]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small> ${r === 'ok' ? '✔ validé' : '✘ refusé'} : ${esc(x)}</li>`).join('') || '<li class="hint">Aucune décision pour l\'instant.</li>'}</ul></div>`;
        H.$('#ap-run', v).onclick = () => { H.journal?.log('atlas', 'Atlas Autopilot : analyse du hangar'); draw(['ok', `✔ Analyse terminée : ${analyser().length} élément(s).`]); };
        H.$('#ap-auto', v).onchange = e => { s.auto = e.target.checked; save(); };
        const dl = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rapportSituation()], { type: 'text/markdown' })); a.download = 'rapport-situation-h51.md'; a.click(); H.journal?.earn('autopilote'); };
        H.$('#ap-dl', v).onclick = dl; const d2 = H.$('[data-dl2]', v); if (d2) d2.onclick = e => { e.preventDefault(); dl(); };
        H.$$('[data-ok]', v).forEach(b => b.onclick = () => { const a = analyser().find(x => x.id === b.dataset.ok); if (!a) return draw(); const r = a.faire?.(); s.decisions.unshift([Date.now(), a.titre, 'ok']); save(); H.journal?.log('atlas', `Autopilot : action validée (${a.titre})`); H.journal?.earn('autopilote'); draw(r === false ? ['faute', 'L\'action n\'a pas pu être appliquée.'] : ['ok', `✔ ${esc(a.titre)} : fait.`]); });
        H.$$('[data-non]', v).forEach(b => b.onclick = () => { const a = analyser().find(x => x.id === b.dataset.non); s.refus[b.dataset.non] = Date.now(); s.decisions.unshift([Date.now(), a?.titre || b.dataset.non, 'non']); save(); draw(); });
      };
      draw();
      const t = setInterval(() => { if (location.hash !== '#atlas-autopilot') return clearInterval(t); if (lire('h51-autopilot', {}).auto && !v.contains(document.activeElement)) draw(); }, 120000);
    },
  });
})();
