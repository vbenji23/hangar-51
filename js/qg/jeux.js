// Salle de jeux cyber : Terminal Challenge, Code Breaker, Escape Room Cyber, Cyber Arcade, Memory Forensics, Duel contre Atlas.
(() => {
  const { lire, ecrire, hash, rng, jour, bulle, esc } = H.kit;
  const C = '#f06ab0', tete = H.kit.tete('Salle de jeux cyber', '🕹️', C), K$ = H.kit.caisse('h51-jeux-gains');
  H.jeux = { gains: K$.total };
  const log = t => H.journal?.log('jeu', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;

  /* ======================= TERMINAL CHALLENGE ======================= */
  const authLog = (() => { const r = rng('auth'), L = []; for (let i = 0; i < 60; i++) { const h = String(Math.floor(r() * 24)).padStart(2, '0') + ':' + String(Math.floor(r() * 60)).padStart(2, '0'); L.push(r() < .7 ? `Dec 18 ${h} hangar sshd[${1000 + i}]: Failed password for root from 203.0.113.${Math.floor(r() * 250)} port ${40000 + i}` : `Dec 18 ${h} hangar sshd[${1000 + i}]: Accepted publickey for agent from 10.0.1.${Math.floor(r() * 50)}`); } L.splice(37, 0, 'Dec 18 03:14 hangar sshd[1337]: FLAG{GREP-TROUVE-TOUT} note laissée par l\'admin'); return L.join('\n'); })();
  const FS = { '/': ['home', 'var', 'etc', 'root'], '/home': ['agent'], '/home/agent': ['bienvenue.txt', '.secret', 'logs', 'message.b64'], '/home/agent/.secret': ['flag.txt'], '/home/agent/logs': ['auth.log'], '/var': ['backups', 'www'], '/var/backups': ['config.bak', 'vieux.tar'], '/var/www': ['index.html'], '/etc': ['motd', 'hostname'], '/root': ['flag.txt'] };
  const FILES = { '/home/agent/bienvenue.txt': 'Bienvenue dans le terminal du hangar.\nPremier drapeau : FLAG{PREMIERS-PAS}\nIndice pour la suite : certains fichiers commencent par un point et ne s\'affichent pas avec ls tout court.', '/home/agent/.secret/flag.txt': 'FLAG{FICHIER-CACHE}\nIndice suivant : 61 lignes de journaux dans logs/auth.log… une seule contient FLAG.', '/home/agent/logs/auth.log': authLog, '/home/agent/message.b64': 'RkxBR3tCQVNFNjQtTidFU1QtUEFTLURVLUNISUZGUkVNRU5UfQpJbmRpY2UgOiB1bmUgc2F1dmVnYXJkZSBlbiAuYmFrIHRyYcOubmUgcXVlbHF1ZSBwYXJ0IHN1ciBsZSBzeXN0w6htZS4gRXNzYWllIGZpbmQu', '/var/backups/config.bak': 'db_user=hangar\ndb_pass=********\n# FLAG{FIND-LE-RETROUVE}', '/var/backups/vieux.tar': '(archive binaire)', '/var/www/index.html': '<h1>Hangar 51</h1>', '/etc/motd': 'Hangar 51, accès réservé.', '/etc/hostname': 'hangar', '/root/flag.txt': null };
  const FLAGS = ['FLAG{PREMIERS-PAS}', 'FLAG{FICHIER-CACHE}', 'FLAG{GREP-TROUVE-TOUT}', 'FLAG{BASE64-N\'EST-PAS-DU-CHIFFREMENT}', 'FLAG{FIND-LE-RETROUVE}'];
  const NIVEAUX = ['Lire un fichier (ls, cat)', 'Trouver un fichier caché (ls -a, cd)', 'Chercher dans un gros journal (grep)', 'Décoder du base64 (base64 -d)', 'Retrouver un fichier perdu (find)'];
  H.view('terminal-challenge', {
    title: 'Terminal Challenge', icon: 'terminal-challenge', sub: 'Cinq drapeaux à trouver en ligne de commande', zone: 'Salle de jeux',
    render(v) {
      const K = 'h51-termchal', D = { flags: [] };
      let cwd = '/home/agent', sortie = 'Tape help pour la liste des commandes. Les drapeaux ont la forme FLAG{…}.\n';
      const absolu = p => { if (!p || p === '~') return '/home/agent'; let parts = (p.startsWith('/') ? p : cwd + '/' + p).split('/'), r = []; for (const x of parts) { if (!x || x === '.') continue; if (x === '..') r.pop(); else r.push(x); } return '/' + r.join('/'); };
      const estDir = p => !!FS[p], existe = p => estDir(p) || p in FILES;
      const exec = ligne => {
        const [cmd, ...a] = ligne.trim().split(/\s+/), args = a.filter(x => !x.startsWith('-')), opts = a.filter(x => x.startsWith('-')).join('');
        switch (cmd) {
          case '': return '';
          case 'help': return 'Commandes : ls [-a] [-l] [dossier], cd dossier, pwd, cat fichier, grep MOT fichier, find dossier -name MOTIF, base64 -d fichier, whoami, clear';
          case 'pwd': return cwd;
          case 'whoami': return 'agent';
          case 'clear': sortie = ''; return null;
          case 'ls': { const p = absolu(args[0] || cwd); if (!estDir(p)) return existe(p) ? args[0] : `ls: ${args[0]}: aucun fichier ou dossier`; if (p === '/root') return 'ls: /root: permission refusée'; const L = FS[p].filter(n => opts.includes('a') || !n.startsWith('.')); return opts.includes('l') ? L.map(n => `${estDir(p + '/' + n) ? 'drwxr-xr-x' : '-rw-r--r--'} agent agent ${n}`).join('\n') : L.join('  '); }
          case 'cd': { const p = absolu(args[0]); if (!estDir(p)) return `cd: ${args[0]}: pas un dossier`; if (p === '/root') return 'cd: /root: permission refusée'; cwd = p; return ''; }
          case 'cat': { if (!args[0]) return 'cat: fichier manquant'; const p = absolu(args[0]); if (estDir(p)) return `cat: ${args[0]}: est un dossier`; if (!(p in FILES)) return `cat: ${args[0]}: aucun fichier`; if (FILES[p] === null) return `cat: ${args[0]}: permission refusée (et c'est normal : /root appartient à root)`; return p.endsWith('auth.log') ? FILES[p].split('\n').slice(0, 8).join('\n') + '\n… (61 lignes : utilise grep pour chercher dedans)' : FILES[p]; }
          case 'grep': { const [mot, f] = args; if (!mot || !f) return 'usage : grep MOT fichier'; const p = absolu(f); if (!FILES[p]) return `grep: ${f}: aucun fichier lisible`; return FILES[p].split('\n').filter(l => l.toLowerCase().includes(mot.toLowerCase())).join('\n') || '(aucune ligne)'; }
          case 'find': { const i = a.indexOf('-name'); if (i < 0 || !a[i + 1]) return 'usage : find dossier -name "*.bak"'; const motif = new RegExp('^' + a[i + 1].replace(/["']/g, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'), base = absolu(a[0] && !a[0].startsWith('-') ? a[0] : '.'), R = [];
            const parc = d => { if (d === '/root') { R.push('find: /root: permission refusée'); return; } (FS[d] || []).forEach(n => { const p = (d === '/' ? '' : d) + '/' + n; if (motif.test(n)) R.push(p); if (FS[p]) parc(p); }); }; parc(base); return R.join('\n') || '(rien)'; }
          case 'base64': { if (!opts.includes('d') || !args[0]) return 'usage : base64 -d fichier'; const p = absolu(args[0]); if (!FILES[p]) return 'base64: fichier introuvable'; try { return new TextDecoder().decode(Uint8Array.from(atob(FILES[p].trim()), c => c.charCodeAt(0))); } catch { return 'base64: entrée invalide'; } }
          case 'sudo': return 'agent n\'est pas dans le fichier sudoers. Cet incident sera signalé. 😉';
          default: return `${cmd}: commande introuvable (tape help)`;
        }
      };
      const draw = msg => {
        const s = lire(K, D);
        v.innerHTML = tete('terminal-challenge', '⌨️ Terminal Challenge', 'Un vrai petit terminal Linux (simulé) avec cinq drapeaux cachés. Chaque drapeau t\'apprend une commande. Quand tu en trouves un, colle-le dans la case de validation.') + bulle(msg) +
          `<div class="grid2"><div class="card jx-term"><pre id="tc-out">${esc(sortie)}</pre><div class="jx-prompt"><span>agent@hangar:${esc(cwd.replace('/home/agent', '~'))}$</span><input id="tc-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="commande"></div></div>
            <div class="card"><h3>🚩 Drapeaux (${s.flags.length} / 5)</h3><ol class="sq-defis">${NIVEAUX.map((n, i) => `<li>${s.flags.includes(i) ? '✅' : '⬜'} ${n}</li>`).join('')}</ol><div class="row" style="gap:6px"><input id="tc-f" placeholder="FLAG{…}" style="flex:1"><button class="btn primary" id="tc-v">Valider</button></div><button class="btn" id="tc-rz" style="margin-top:8px">↺ Remettre les drapeaux à zéro</button></div></div>`;
        const inp = H.$('#tc-in', v), out = H.$('#tc-out', v); out.scrollTop = out.scrollHeight;
        const hist = []; let hi = 0;
        inp.onkeydown = e => { if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi]; e.preventDefault(); return; } if (e.key !== 'Enter') return; const l = inp.value; hist.push(l); hi = hist.length; const r = exec(l); if (r !== null) sortie += `agent@hangar:${cwd.replace('/home/agent', '~')}$ ${l}\n${r ? r + '\n' : ''}`; draw(); H.$('#tc-in', v).focus(); };
        H.$('#tc-v', v).onclick = () => { const f = H.$('#tc-f', v).value.trim(), i = FLAGS.indexOf(f); if (i < 0) return draw(['faute', '✘ Ce n\'est pas un drapeau valide.']); const s2 = lire(K, D); if (!s2.flags.includes(i)) s2.flags.push(i); ecrire(K, s2); K$.gagner('flag' + i, 4); log(`Terminal Challenge : drapeau ${i + 1}`); if (s2.flags.length === 5) { earn('terminal-maitre'); return draw(['ok', '✔ Les cinq drapeaux ! Tu maîtrises ls, cd, cat, grep, base64 et find.']); } draw(['ok', `✔ Drapeau ${i + 1} : ${NIVEAUX[i]}.`]); };
        H.$('#tc-rz', v).onclick = () => { ecrire(K, D); draw(); };
        if (!msg) inp.focus({ preventScroll: true });
      };
      draw();
    },
  });

  /* ======================= CODE BREAKER ======================= */
  const CESAR = ['LE PARE FEU EST TON AMI', 'NE CLIQUE JAMAIS SUR LE LIEN', 'ATLAS VEILLE SUR LE HANGAR', 'CHANGE TES MOTS DE PASSE', 'LA SAUVEGARDE TE SAUVERA'];
  const decale = (t, k) => t.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65));
  H.view('code-breaker', {
    title: 'Code Breaker', icon: 'code-breaker', sub: 'Casser un code PIN et un message chiffré', zone: 'Salle de jeux',
    render(v) {
      const K = 'h51-codebreaker', D = { code: null, essais: [], gagnes: 0, record: null, cesar: '' };
      const nouveau = () => Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)).join('');
      let dec = 0;
      const cle = 3 + hash('ces' + jour()) % 20, clair = CESAR[hash(jour()) % CESAR.length], chiffre = decale(clair, cle);
      const draw = msg => {
        const s = lire(K, D); if (!s.code) { s.code = nouveau(); ecrire(K, s); }
        const fini = s.essais.some(e => e.g === s.code) || s.essais.length >= 10;
        v.innerHTML = tete('code-breaker', '🔢 Code Breaker', 'Deux défis de casseur de codes. Le premier montre pourquoi un code PIN court se devine vite quand le système en dit trop. Le second, pourquoi le chiffre de César ne protège rien : il n\'y a que 25 clés possibles.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔐 Le coffre à 4 chiffres</h3><p class="hint">Après chaque essai, le coffre indique 🟢 chiffres bien placés et 🟡 chiffres présents mais mal placés. 10 essais.</p>
              <table class="sc-tab"><tr><th>#</th><th>Essai</th><th>🟢</th><th>🟡</th></tr>${s.essais.map((e, i) => `<tr><td>${i + 1}</td><td><code class="jx-pin">${e.g}</code></td><td>${e.b}</td><td>${e.m}</td></tr>`).join('')}</table>
              ${fini ? `<p>${s.essais.some(e => e.g === s.code) ? `✔ Ouvert en ${s.essais.length} essais !` : `✘ Le code était <b>${s.code}</b>.`}</p><button class="btn primary" id="cb-new">🔁 Nouveau coffre</button>` : `<div class="row" style="gap:6px"><input id="cb-g" inputmode="numeric" maxlength="4" placeholder="0000" style="width:110px;font-family:var(--mono);font-size:18px"><button class="btn primary" id="cb-go">Essayer</button></div>`}
              <p class="hint">Coffres ouverts : ${s.gagnes}${s.record ? ` · record : ${s.record} essais` : ''}. Un vrai système ne dit jamais quels chiffres sont justes, et bloque après quelques échecs.</p></div>
            <div class="card"><h3>🏛️ Le message de César du jour</h3><p class="jx-cesar">${chiffre}</p><label class="sx-l">Décalage essayé : <b>${dec}</b><input type="range" min="0" max="25" value="${dec}" id="cb-d"></label><p class="jx-cesar clair">${decale(chiffre, -dec)}</p>
              <div class="row" style="gap:6px"><input id="cb-c" placeholder="Le message en clair" style="flex:1"><button class="btn primary" id="cb-cv">Valider</button></div>${s.cesar === jour() ? '<p>✅ Message du jour décodé.</p>' : ''}<p class="hint">Astuce : en français, la lettre la plus fréquente est E. Cherche la lettre qui revient le plus dans le message chiffré.</p></div></div>`;
        const go = H.$('#cb-go', v); if (go) { const g = H.$('#cb-g', v); g.onkeydown = e => { if (e.key === 'Enter') go.click(); }; go.onclick = () => { const x = g.value.trim(); if (!/^\d{4}$/.test(x)) return draw(['faute', 'Il faut exactement 4 chiffres.']); const s2 = lire(K, D), c = s2.code; let b = 0; const rc = [], rx = []; for (let i = 0; i < 4; i++) { if (x[i] === c[i]) b++; else { rc.push(c[i]); rx.push(x[i]); } } let m = 0; rx.forEach(d => { const j = rc.indexOf(d); if (j >= 0) { m++; rc.splice(j, 1); } }); s2.essais.push({ g: x, b, m }); let ms = null; if (b === 4) { s2.gagnes++; if (!s2.record || s2.essais.length < s2.record) s2.record = s2.essais.length; earn('casseur-code'); K$.gagner('cb-' + jour(), 5); log(`Code Breaker : coffre ouvert en ${s2.essais.length} essais`); ms = ['ok', `✔ Coffre ouvert en ${s2.essais.length} essais.`]; } ecrire(K, s2); draw(ms); H.$('#cb-g', v)?.focus(); }; }
        const nw = H.$('#cb-new', v); if (nw) nw.onclick = () => { const s2 = lire(K, D); s2.code = nouveau(); s2.essais = []; ecrire(K, s2); draw(); };
        H.$('#cb-d', v).oninput = e => { dec = +e.target.value; draw(); };
        H.$('#cb-cv', v).onclick = () => { const t = H.$('#cb-c', v).value.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' '); if (t !== clair) return draw(['faute', '✘ Ce n\'est pas le message. Fais glisser le décalage jusqu\'à lire du français.']); const s2 = lire(K, D); s2.cesar = jour(); ecrire(K, s2); earn('cesar'); K$.gagner('ces-' + jour(), 4); log('Code Breaker : message de César décodé'); draw(['ok', `✔ Clé ${cle} : « ${clair} ».`]); };
      };
      draw();
    },
  });

  /* ======================= ESCAPE ROOM CYBER ======================= */
  const FICHIERS_ER = [['rapport_final.docx', 'rapport'], ['notes.txt', 'notes'], ['test.txt', 'test'], ['image.png', 'image']];
  H.view('escape-room-cyber', {
    title: 'Escape Room Cyber', icon: 'escape-room-cyber', sub: 'Trois salles, dix minutes', zone: 'Salle de jeux',
    render(v) {
      const K = 'h51-escape', D = { debut: 0, salle: 0, fin: 0, record: null, hashs: {} };
      let tic = null;
      const draw = msg => {
        const s = lire(K, D), reste = s.debut && !s.fin ? Math.max(0, 600 - Math.floor((Date.now() - s.debut) / 1000)) : 600, perdu = s.debut && !s.fin && reste === 0;
        const mm = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
        let corps = '';
        if (!s.debut) corps = `<p>Le serveur du hangar s'est verrouillé et tu es enfermé dans la salle informatique. Trois portes, trois énigmes, dix minutes.</p><button class="btn primary" id="er-go">▶ Commencer</button>`;
        else if (s.fin) corps = `<p>🎉 Sorti en <b>${mm(Math.round((s.fin - s.debut) / 1000))}</b> !</p><button class="btn" id="er-rz">🔁 Rejouer</button>`;
        else if (perdu) corps = `<p>⏰ Temps écoulé : les portes restent fermées.</p><button class="btn" id="er-rz">🔁 Réessayer</button>`;
        else if (s.salle === 0) corps = `<h3>🚪 Salle 1 : le bureau de Léa</h3><div class="jx-scene"><div>📝 Post-it sur l'écran : « mot de passe = nom du chat + année d'arrivée au hangar »</div><div>🖼️ Photo encadrée : un chat roux, avec écrit « Pixel » en bas</div><div>🪪 Badge posé sur le bureau : « Léa Moreau · arrivée le 04/03/2019 »</div><div>☕ Une tasse « Meilleure admin réseau »</div></div><div class="row" style="gap:6px"><input id="er-a" placeholder="Mot de passe de la session"><button class="btn primary" data-rep="0">Ouvrir</button></div><p class="hint">Moralité : un mot de passe construit avec des infos visibles se devine en 30 secondes.</p>`;
        else if (s.salle === 1) corps = `<h3>🚪 Salle 2 : le tableau blanc</h3><div class="jx-scene"><div>Sur le tableau, quelqu'un a écrit : <code>Q09ERSBEVSBDT0ZGUkUgOiA0Mjc=</code></div><div>Le coffre de la salle attend un code à 3 chiffres.</div></div><div class="row" style="gap:6px"><input id="er-a" inputmode="numeric" placeholder="Code du coffre"><button class="btn primary" data-rep="1">Ouvrir</button></div><p class="hint">Les deux signes = à la fin trahissent un encodage courant. Le décodeur de CyberDecoder ou le Terminal Challenge peuvent t'aider. Ce n'est pas du chiffrement : pas besoin de clé.</p>`;
        else corps = `<h3>🚪 Salle 3 : le serveur</h3><div class="jx-scene"><div>L'écran affiche : « Pour déverrouiller, ouvre le fichier dont l'empreinte SHA-256 commence par <code>9f86d081</code>. »</div></div><div class="jx-fichiers">${FICHIERS_ER.map(([n], i) => `<div><b>📄 ${n}</b><code>${s.hashs[i] ? s.hashs[i].slice(0, 16) + '…' : '— empreinte non calculée —'}</code><span><button class="btn" data-h="${i}">#️⃣ Calculer</button> <button class="btn" data-o="${i}">Ouvrir</button></span></div>`).join('')}</div><p class="hint">Une empreinte identifie un contenu : si un seul caractère change, elle change complètement.</p>`;
        v.innerHTML = tete('escape-room-cyber', '🔓 Escape Room Cyber', 'Une mini escape room dans le hangar : observation, décodage et empreintes. Pour la version complète en 30 minutes, il y a aussi Opération Minuit.') + bulle(msg) +
          `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><b>${['Salle 1', 'Salle 2', 'Salle 3', 'Sortie'][Math.min(3, s.fin ? 3 : s.salle)]}</b><b class="jx-chrono ${reste < 60 ? 'urgent' : ''}">⏱️ ${mm(reste)}</b></div><div class="jx-portes">${[0, 1, 2].map(i => `<span class="${s.fin || s.salle > i ? 'ouverte' : ''}">${s.fin || s.salle > i ? '🔓' : '🔒'}</span>`).join('')}</div>${corps}<p class="hint">${s.record ? `Meilleur temps : ${mm(s.record)}` : ''}</p></div>`;
        const g = H.$('#er-go', v); if (g) g.onclick = () => { ecrire(K, { ...D, record: s.record, debut: Date.now() }); draw(); };
        const rz = H.$('#er-rz', v); if (rz) rz.onclick = () => { ecrire(K, { ...D, record: s.record }); draw(); };
        H.$$('[data-rep]', v).forEach(b => { const i = H.$('#er-a', v); i.onkeydown = e => { if (e.key === 'Enter') b.click(); }; b.onclick = () => { const x = i.value.trim(), s2 = lire(K, D), bon = s2.salle === 0 ? /^pixel2019$/i.test(x) : x === '427'; if (!bon) return draw(['faute', '✘ Ça ne s\'ouvre pas.']); s2.salle++; ecrire(K, s2); draw(['ok', '🔓 La porte s\'ouvre !']); }; });
        H.$$('[data-h]', v).forEach(b => b.onclick = async () => { const i = +b.dataset.h, buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(FICHIERS_ER[i][1])), hx = [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join(''), s2 = lire(K, D); s2.hashs[i] = hx; ecrire(K, s2); draw(); });
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D); if (+b.dataset.o !== 2) { s2.debut -= 30000; ecrire(K, s2); return draw(['faute', '✘ Mauvais fichier : alarme ! −30 secondes.']); } s2.fin = Date.now(); const t = Math.round((s2.fin - s2.debut) / 1000); if (!s2.record || t < s2.record) s2.record = t; ecrire(K, s2); earn('evade'); K$.gagner('escape', 10); log(`Escape Room Cyber : sorti en ${t} s`); draw(['ok', '🎉 Le serveur se déverrouille : tu es libre !']); });
        clearInterval(tic); if (s.debut && !s.fin && !perdu) tic = setInterval(() => { if (!ici('escape-room-cyber') || !v.isConnected) return clearInterval(tic); const c = H.$('.jx-chrono', v); if (!c) return; const r = Math.max(0, 600 - Math.floor((Date.now() - lire(K, D).debut) / 1000)); c.textContent = '⏱️ ' + mm(r); c.classList.toggle('urgent', r < 60); if (!r) { clearInterval(tic); draw(); } }, 1000);
      };
      draw();
    },
  });

  /* ======================= CYBER ARCADE : PACKET DEFENDER ======================= */
  const MECH = ['SQLi', 'malware.exe', 'telnet:23', 'brute-force', 'phishing', 'C2 beacon'], BONS = ['HTTPS', 'DNS', 'mail', 'NTP', 'update', 'VPN'];
  H.view('cyber-arcade', {
    title: 'Cyber Arcade', icon: 'cyber-arcade', sub: 'Packet Defender : bloque les paquets malveillants', zone: 'Salle de jeux',
    render(v) {
      const K = 'h51-arcade-pd';
      const s0 = lire(K, { record: 0, parties: 0 });
      v.innerHTML = tete('cyber-arcade', '👾 Cyber Arcade', 'Packet Defender : tu es le pare-feu. Les paquets descendent vers le serveur. Touche ou clique les paquets rouges (malveillants) pour les bloquer, laisse passer les verts. Un rouge qui passe : une vie en moins. Un vert bloqué : des points en moins.') +
        `<div class="card jx-arcade"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b id="pd-sc">Score : 0</b><b id="pd-vi">❤️❤️❤️</b><span class="hint">Record : <b id="pd-rec">${s0.record}</b></span></div><canvas id="pd-c" width="480" height="560"></canvas><div class="row" style="gap:6px;justify-content:center"><button class="btn primary" id="pd-go">▶ Jouer</button></div></div>`;
      const cv = H.$('#pd-c', v), ctx = cv.getContext('2d');
      let P = [], score = 0, vies = 3, enCours = false, t0 = 0, last = 0, prochain = 0, raf = 0;
      const fond = () => { ctx.fillStyle = '#0b0f17'; ctx.fillRect(0, 0, 480, 560); ctx.strokeStyle = '#1c2535'; for (let x = 160; x < 480; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 520); ctx.stroke(); } ctx.fillStyle = '#1f6f3f'; ctx.fillRect(0, 520, 480, 40); ctx.fillStyle = '#e6edf3'; ctx.font = '16px monospace'; ctx.textAlign = 'center'; ctx.fillText('🖥️ SERVEUR DU HANGAR', 240, 546); };
      const ecran = t => { fond(); ctx.fillStyle = '#e6edf3'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(t, 240, 250); ctx.font = '15px sans-serif'; ctx.fillStyle = '#9aa5b1'; ctx.fillText('Rouge = bloquer · Vert = laisser passer', 240, 285); };
      ecran('PACKET DEFENDER');
      const maj = () => { H.$('#pd-sc', v).textContent = 'Score : ' + score; H.$('#pd-vi', v).textContent = '❤️'.repeat(vies) + '🖤'.repeat(3 - vies); };
      const fin = () => { enCours = false; cancelAnimationFrame(raf); const s = lire(K, { record: 0, parties: 0 }); s.parties++; if (score > s.record) s.record = score; ecrire(K, s); H.$('#pd-rec', v).textContent = s.record; if (score >= 300) { earn('packet-defender'); K$.gagner('pd300', 8); } log(`Cyber Arcade : Packet Defender, ${score} points`); ecran(`FIN : ${score} points`); H.$('#pd-go', v).textContent = '🔁 Rejouer'; H.$('#pd-go', v).style.display = ''; };
      const boucle = t => {
        if (!enCours) return; if (!v.isConnected || !ici('cyber-arcade')) { enCours = false; return; }
        const dt = Math.min(50, t - (last || t)); last = t; const el = (t - t0) / 1000, vit = 70 + el * 4;
        if (t > prochain) { const mal = Math.random() < .55; P.push({ x: 80 + 160 * Math.floor(Math.random() * 3), y: -30, mal, txt: (mal ? MECH : BONS)[Math.floor(Math.random() * 6)] }); prochain = t + Math.max(380, 1100 - el * 18); }
        fond();
        P.forEach(p => { p.y += vit * dt / 1000; ctx.fillStyle = p.mal ? '#eb5757' : '#3fbf6f'; ctx.beginPath(); ctx.roundRect(p.x - 66, p.y - 18, 132, 36, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 15px monospace'; ctx.fillText(p.txt, p.x, p.y + 5); });
        P = P.filter(p => { if (p.y > 505) { if (p.mal) vies--; else score += 10; maj(); return false; } return true; });
        if (vies <= 0) return fin();
        raf = requestAnimationFrame(boucle);
      };
      cv.onpointerdown = e => { if (!enCours) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 480, y = (e.clientY - r.top) / r.height * 560; const p = P.find(q => Math.abs(q.x - x) < 70 && Math.abs(q.y - y) < 26); if (!p) return; P = P.filter(q => q !== p); score += p.mal ? 25 : -30; if (score < 0) score = 0; maj(); };
      H.$('#pd-go', v).onclick = () => { P = []; score = 0; vies = 3; last = 0; prochain = 0; enCours = true; t0 = performance.now(); maj(); H.$('#pd-go', v).style.display = 'none'; raf = requestAnimationFrame(t => { t0 = t; boucle(t); }); };
    },
  });

  /* ======================= MEMORY FORENSICS ======================= */
  const PROC = [[4, 0, 'System', '—', 'SYSTEM', '', false], [612, 4, 'smss.exe', 'C:\\Windows\\System32\\smss.exe', 'SYSTEM', '', false], [788, 612, 'wininit.exe', 'C:\\Windows\\System32\\wininit.exe', 'SYSTEM', '', false],
    [904, 788, 'services.exe', 'C:\\Windows\\System32\\services.exe', 'SYSTEM', '', false], [920, 788, 'lsass.exe', 'C:\\Windows\\System32\\lsass.exe', 'SYSTEM', '', false], [1160, 904, 'svchost.exe', 'C:\\Windows\\System32\\svchost.exe', 'SYSTEM', '', false],
    [2412, 2380, 'explorer.exe', 'C:\\Windows\\explorer.exe', 'margot', '', false], [3088, 2412, 'WINWORD.EXE', 'C:\\Program Files\\Microsoft Office\\WINWORD.EXE', 'margot', '', false],
    [3420, 3088, 'powershell.exe', 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe -nop -w hidden -enc SQBFAFgA…', 'margot', '', 'word'],
    [3512, 2412, 'svchost.exe', 'C:\\Users\\Public\\svchost.exe', 'margot', '185.220.101.4:4444 ESTABLISHED', 'chemin'], [3600, 2412, 'chrome.exe', 'C:\\Program Files\\Google\\Chrome\\chrome.exe', 'margot', '142.250.x.x:443', false],
    [3740, 3420, 'lsas.exe', 'C:\\Windows\\Temp\\lsas.exe', 'margot', '', 'nom']];
  const EXPL = { word: 'Word qui lance PowerShell caché avec une commande encodée : macro malveillante dans un document.', chemin: 'svchost.exe hors de System32, lancé par explorer et non par services.exe, connecté vers l\'extérieur sur le port 4444 : porte dérobée.', nom: '« lsas.exe » imite lsass.exe, depuis le dossier Temp, lancé par le PowerShell : probablement un outil de vol d\'identifiants.' };
  H.view('memory-forensics', {
    title: 'Memory Forensics', icon: 'memory-forensics', sub: 'Trouver l\'intrus dans une image mémoire', zone: 'Salle de jeux',
    render(v) {
      const K = 'h51-memfor', D = { m: {}, ok: false, vue: 'liste' };
      const draw = msg => {
        const s = lire(K, D);
        const arbre = (pid, n) => PROC.filter(p => p[1] === pid && p[0] !== pid).map(p => `<div style="padding-left:${n * 18}px" class="${s.ok && p[6] ? 'jx-mal' : ''}">${n ? '└─ ' : ''}<b>${p[2]}</b> <small>(${p[0]})</small></div>` + arbre(p[0], n + 1)).join('');
        v.innerHTML = tete('memory-forensics', '🧠 Memory Forensics', 'Une image de la mémoire vive du poste de Margot a été capturée avant l\'extinction (comme le ferait l\'outil Volatility). Voici la liste des processus. Trois sont malveillants : un nom presque juste, un emplacement anormal ou un parent inattendu doivent t\'alerter.') + bulle(msg) +
          `<div class="row" style="gap:6px;margin-bottom:8px"><button class="btn ${s.vue === 'liste' ? 'primary' : ''}" data-vue="liste">📋 pslist</button><button class="btn ${s.vue === 'arbre' ? 'primary' : ''}" data-vue="arbre">🌳 pstree</button></div>
          <div class="card">${s.vue === 'arbre' ? `<div class="jx-arbre">${arbre(0, 0)}${arbre(2380, 0)}</div><p class="hint">explorer.exe (2412) a pour parent 2380, un processus déjà terminé : c'est normal pour explorer.</p>` : `<div style="overflow-x:auto"><table class="sc-tab jx-ps"><tr><th></th><th>PID</th><th>PPID</th><th>Nom</th><th>Chemin / ligne de commande</th><th>Utilisateur</th><th>Réseau</th></tr>${PROC.map(p => `<tr class="${s.ok && p[6] ? 'jx-mal' : ''}"><td><input type="checkbox" data-m="${p[0]}" ${s.m[p[0]] ? 'checked' : ''} ${s.ok ? 'disabled' : ''}></td><td>${p[0]}</td><td>${p[1]}</td><td><b>${p[2]}</b></td><td><code>${esc(p[3])}</code></td><td>${p[4]}</td><td>${p[5]}</td></tr>`).join('')}</table></div>`}
            ${s.ok ? Object.values(EXPL).map(x => `<p class="hint">🔴 ${x}</p>`).join('') + '<button class="btn" id="mf-rz">↺ Recommencer</button>' : '<button class="btn primary" id="mf-go">🔎 Valider l\'analyse</button>'}</div>`;
        H.$$('[data-vue]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D); s2.vue = b.dataset.vue; ecrire(K, s2); draw(); });
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = lire(K, D); s2.m[c.dataset.m] = c.checked; ecrire(K, s2); });
        const go = H.$('#mf-go', v); if (go) go.onclick = () => { const s2 = lire(K, D), manque = PROC.filter(p => p[6] && !s2.m[p[0]]).length, trop = PROC.filter(p => !p[6] && s2.m[p[0]]).length; if (manque || trop) return draw(['faute', `✘ ${manque} processus malveillant(s) oublié(s), ${trop} légitime(s) coché(s). Regarde aussi la vue en arbre.`]); s2.ok = true; ecrire(K, s2); earn('memoire-vive'); K$.gagner('memfor', 10); log('Memory Forensics : trois processus malveillants identifiés'); draw(['ok', '✔ Les trois intrus sont démasqués.']); };
        const rz = H.$('#mf-rz', v); if (rz) rz.onclick = () => { ecrire(K, D); draw(); };
      };
      draw();
    },
  });

  /* ======================= DUEL CONTRE ATLAS ======================= */
  const NIVA = [['debutant', '🙂 Débutant', .45, 2500], ['confirme', '🤓 Confirmé', .7, 1800], ['expert', '🤖 Expert', .9, 1100]];
  H.view('duel-atlas', {
    title: 'Duel contre Atlas', icon: 'duel-atlas', sub: 'Quiz cyber en face à face', zone: 'Salle de jeux',
    render(v) {
      const K = 'h51-duel', Q = H.quiz?.Q || [];
      let p = null, tA = null;
      const draw = msg => {
        const s = lire(K, { niv: 'confirme', vict: {}, parties: 0 }), N = NIVA.find(x => x[0] === s.niv);
        let corps;
        if (!p) corps = `<p>Premier à 5 points. Atlas répond aussi, plus ou moins vite et juste selon son niveau : réponds avant lui ! Si quelqu'un se trompe, le point va à l'autre.</p><div class="row" style="gap:6px;flex-wrap:wrap">${NIVA.map(([k, n]) => `<button class="btn ${s.niv === k ? 'primary' : ''}" data-niv="${k}">${n}${s.vict[k] ? ' 🏆' : ''}</button>`).join('')}</div><button class="btn primary" id="du-go" style="margin-top:10px">⚔️ Lancer le duel</button>`;
        else if (p.fini) corps = `<p class="jx-duel-fin">${p.moi > p.atlas ? '🏆 Victoire !' : '🤖 Atlas l\'emporte.'} ${p.moi} – ${p.atlas}</p><button class="btn primary" id="du-new">🔁 Nouveau duel</button>`;
        else { const q = Q[p.ordre[p.i]]; corps = `<p class="hint">Question ${p.n} · ${q[4] || 'Cyber'}</p><h3>${q[0]}</h3><div class="cf-ch">${q[1].map((c, j) => `<button class="btn ${p.rep != null ? (j === q[2] ? 'bon' : p.rep === j ? 'faux' : '') : ''}" data-r="${j}" ${p.rep != null ? 'disabled' : ''}>${c}</button>`).join('')}</div>${p.rep != null ? `<p>${p.info}</p><small class="hint">${q[3]}</small><br><button class="btn primary" id="du-next">Question suivante →</button>` : '<p class="hint" id="du-at">🤖 Atlas réfléchit…</p>'}`; }
        v.innerHTML = tete('duel-atlas', '⚔️ Duel contre Atlas', 'Un quiz en face à face contre l\'IA du hangar. Les questions viennent de la grande banque du quiz quotidien.') + bulle(msg) +
          `<div class="card"><div class="jx-score"><div><span>🧑 Toi</span><b>${p ? p.moi : 0}</b></div><div class="vs">VS</div><div><span>🤖 Atlas (${N[1].split(' ')[1]})</span><b>${p ? p.atlas : 0}</b></div></div>${corps}</div><p class="hint">Duels joués : ${s.parties}</p>`;
        H.$$('[data-niv]', v).forEach(b => b.onclick = () => { const s2 = lire(K, {}); s2.niv = b.dataset.niv; ecrire(K, s2); draw(); });
        const go = H.$('#du-go', v) || H.$('#du-new', v); if (go) go.onclick = () => { p = { moi: 0, atlas: 0, i: 0, n: 1, rep: null, ordre: Q.map((_, i) => i).sort(() => Math.random() - .5) }; tour(); };
        H.$$('[data-r]', v).forEach(b => b.onclick = () => repondre(+b.dataset.r, 'moi'));
        const nx = H.$('#du-next', v); if (nx) nx.onclick = () => { p.i++; p.n++; p.rep = null; tour(); };
      };
      const tour = () => { clearTimeout(tA); if (!p) return; if (p.moi >= 5 || p.atlas >= 5) { p.fini = true; const s = lire(K, { niv: 'confirme', vict: {}, parties: 0 }); s.parties++; if (p.moi > p.atlas) { s.vict[s.niv] = 1; earn('duel-gagne'); K$.gagner('duel-' + s.niv, s.niv === 'expert' ? 12 : s.niv === 'confirme' ? 8 : 4); if (s.niv === 'expert') earn('duel-expert'); } ecrire(K, s); log(`Duel contre Atlas : ${p.moi}-${p.atlas} (${s.niv})`); return draw(); }
        const N = NIVA.find(x => x[0] === lire(K, { niv: 'confirme' }).niv), juste = Math.random() < N[2], delai = N[3] * (.6 + Math.random() * .8); draw();
        tA = setTimeout(() => { if (!p || p.rep != null || !ici('duel-atlas')) return; const q = Q[p.ordre[p.i]]; repondre(juste ? q[2] : (q[2] + 1 + Math.floor(Math.random() * (q[1].length - 1))) % q[1].length, 'atlas'); }, Math.min(14000, delai + 1500));
      };
      const repondre = (j, qui) => { if (!p || p.rep != null) return; clearTimeout(tA); const q = Q[p.ordre[p.i]], bon = j === q[2]; p.rep = j;
        if (qui === 'moi') { if (bon) { p.moi++; p.info = '✔ Bonne réponse, plus rapide qu\'Atlas : +1 pour toi.'; } else { p.atlas++; p.info = '✘ Raté : Atlas avait la bonne réponse, +1 pour Atlas.'; } }
        else { if (bon) { p.atlas++; p.info = '🤖 Atlas a répondu juste avant toi : +1 pour Atlas.'; } else { p.moi++; p.info = `🤖 Atlas s'est trompé (« ${q[1][j]} ») : +1 pour toi.`; } }
        draw(); };
      draw();
    },
  });
})();
