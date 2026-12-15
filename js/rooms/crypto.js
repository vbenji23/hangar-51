// Salle 04 — Crypto : coffres, hachés et chiffres classiques
(() => {
  async function hashes(text) {
    const b = H.toBytes(text);
    const out = { 'MD5': H.md5(b) };
    for (const a of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) out[a] = H.hex(new Uint8Array(await crypto.subtle.digest(a, b)));
    return out;
  }

  function identifyHash(h) {
    h = h.trim(); const r = [];
    if (/^\$2[abxy]?\$\d{2}\$/.test(h)) r.push(['bcrypt', 'Lent et salé : bon choix pour stocker des mots de passe', 'ok']);
    else if (/^\$argon2(id|i|d)\$/.test(h)) r.push(['Argon2', 'Recommandé aujourd\'hui pour les mots de passe', 'ok']);
    else if (/^\$6\$/.test(h)) r.push(['sha512crypt (Linux /etc/shadow)', 'Salé et itéré', 'ok']);
    else if (/^\$5\$/.test(h)) r.push(['sha256crypt', 'Salé et itéré', 'ok']);
    else if (/^\$1\$/.test(h)) r.push(['md5crypt', 'Ancien, à remplacer', 'warn']);
    else if (/^\$y\$/.test(h)) r.push(['yescrypt (Linux récents)', 'Salé, coûteux', 'ok']);
    else if (/^pbkdf2_sha256\$/.test(h)) r.push(['PBKDF2-SHA256 (Django)', 'Itéré', 'ok']);
    else if (/^[a-f0-9]+$/i.test(h)) {
      const L = h.length;
      if (L === 32) r.push(['MD5', 'Rapide, non salé : cassable par dictionnaire', 'bad'], ['NTLM', 'Hash Windows : même longueur que MD5', 'bad'], ['MD4', '', 'bad']);
      if (L === 40) r.push(['SHA-1', 'Collisions connues, rapide', 'bad'], ['RIPEMD-160', '', 'warn']);
      if (L === 56) r.push(['SHA-224', '', 'warn']);
      if (L === 64) r.push(['SHA-256', 'Rapide : ne convient pas seul pour des mots de passe', 'warn'], ['SHA3-256', '', 'warn']);
      if (L === 96) r.push(['SHA-384', '', 'warn']);
      if (L === 128) r.push(['SHA-512', 'Rapide : ne convient pas seul pour des mots de passe', 'warn'], ['Whirlpool', '', 'warn']);
      if (L === 16) r.push(['MySQL < 4.1 / DES', 'Très ancien', 'bad']);
      if (L === 8) r.push(['CRC32', 'Somme de contrôle, pas un hachage cryptographique', 'bad']);
    } else if (/^\*[A-F0-9]{40}$/.test(h)) r.push(['MySQL 4.1+ (SHA1 double)', '', 'bad']);
    else if (/^[A-Za-z0-9+/]+={0,2}$/.test(h) && h.length % 4 === 0) r.push(['Base64 — peut-être un hachage encodé', 'Décode-le dans le labo de chimie puis reviens', 'warn']);
    return r;
  }

  const FR = 'eaisntrulodcmpévqfbghjàxèyêzwçùkîôûœ'; // fréquence française approximative
  const EN = 'etaoinshrdlcumwfgypbvkjxqz';
  const COMMON = /\b(le|la|les|de|des|et|est|un|une|pour|que|the|and|is|of|to|in|you|that|flag)\b/g;
  const shift = (s, n) => s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + n + 26) % 26 + b); });
  const score = s => (s.toLowerCase().match(COMMON) || []).length * 5 + [...s.toLowerCase()].reduce((a, c) => a + (('etaoinsr'.includes(c)) ? 1 : 0), 0) / Math.max(1, s.length) * 10;
  function vigenere(s, key, dir) {
    const k = key.toLowerCase().replace(/[^a-z]/g, ''); if (!k) throw new Error('Clé : lettres uniquement');
    let j = 0;
    return s.replace(/[a-z]/gi, c => { const b = c <= 'Z' ? 65 : 97; const n = (k.charCodeAt(j++ % k.length) - 97) * dir; return String.fromCharCode((c.charCodeAt(0) - b + n + 26) % 26 + b); });
  }

  const TOP = ['123456','password','123456789','azerty','qwerty','12345678','111111','1234567890','motdepasse','soleil','doudou','loulou','admin','bonjour','iloveyou','welcome','abc123','000000','marseille','chouchou','dragon','football','princesse','nicolas','julien'];
  function strength(p) {
    if (!p) return null;
    let pool = 0; const sets = [];
    if (/[a-z]/.test(p)) { pool += 26; sets.push('minuscules'); }
    if (/[A-Z]/.test(p)) { pool += 26; sets.push('majuscules'); }
    if (/\d/.test(p)) { pool += 10; sets.push('chiffres'); }
    if (/[^a-zA-Z0-9]/.test(p)) { pool += 33; sets.push('symboles'); }
    let bits = p.length * Math.log2(pool || 1); const warn = [];
    if (TOP.includes(p.toLowerCase())) { bits = 3; warn.push('Fait partie des mots de passe les plus utilisés'); }
    if (/(.)\1{2,}/.test(p)) { bits -= 10; warn.push('Caractère répété 3 fois ou plus'); }
    if (/(0123|1234|2345|3456|4567|5678|6789|abcd|azer|qwer|wxcv)/i.test(p)) { bits -= 12; warn.push('Suite de clavier ou de chiffres'); }
    if (/(19|20)\d{2}[!?.*]?$/.test(p)) { bits -= 8; warn.push('Se termine par une année'); }
    if (/^[A-Z][a-z]+\d+[!?.*]?$/.test(p)) { bits = Math.min(bits, 34); warn.push('Schéma « Prénom123! » très prévisible'); }
    bits = Math.max(0, bits);
    const guesses = 2 ** bits, gpuSpeed = 1e10; // ~10 milliards d'essais/s : hachage rapide type MD5 sur GPU
    const secs = guesses / 2 / gpuSpeed;
    const human = secs < 1 ? 'instantané' : secs < 3600 ? `${Math.round(secs / 60) || 1} min` : secs < 86400 * 365 ? `${Math.round(secs / 86400) || 1} jour(s)` : secs < 3.15e7 * 1e6 ? `${Math.round(secs / 3.15e7).toLocaleString('fr-FR')} an(s)` : 'plus d\'un million d\'années';
    const level = bits < 40 ? ['Faible', 'bad'] : bits < 65 ? ['Moyen', 'warn'] : ['Solide', 'ok'];
    return { bits: Math.round(bits), sets, warn, human, level };
  }

  H.register('crypto', {
    num: '04', name: 'Salle crypto', tools: 'Hachage · Identifier · César/Vigenère · Mots de passe',
    intro: 'Une chambre forte, des coffres numérotés et un tableau noir couvert de modulos.',
    render(v) {
      H.tabs(v, [
        { id: 'hash', label: 'Hacher', render(b) {
          b.innerHTML = `<div class="card"><h3>Calculer des empreintes</h3><textarea id="hs-in">Hangar 51</textarea><div id="hs-out" style="margin-top:10px"></div></div>`;
          const run = async () => { const r = await hashes(H.$('#hs-in', b).value); H.$('#hs-out', b).innerHTML = '<table class="kv">' + Object.entries(r).map(([k, x]) => `<tr><th>${k}</th><td class="mono">${x}</td></tr>`).join('') + '</table>'; H.setResult('Empreintes', Object.entries(r).map(e => e.join(': ')).join('\n')); };
          H.$('#hs-in', b).oninput = run; run();
        }},
        { id: 'id', label: 'Identifier un hash', render(b) {
          b.innerHTML = `<div class="card"><h3>Quel est ce hash ?</h3><div class="row"><input id="hi-in" style="flex:1" value="5f4dcc3b5aa765d61d8327deb882cf99"><button class="btn primary" id="hi-go">Identifier</button></div><div id="hi-out"></div></div>`;
          const run = () => {
            const v2 = H.$('#hi-in', b).value, r = identifyHash(v2);
            H.$('#hi-out', b).innerHTML = r.length ? '<table class="kv"><tr><th>Candidat</th><th>Remarque</th></tr>' + r.map(([n, c, t]) => `<tr><td><span class="tag ${t}">${n}</span></td><td>${c || '—'}</td></tr>`).join('') + '</table><p class="hint">La longueur seule ne suffit pas à trancher entre MD5 et NTLM : le contexte (base web ? Windows ?) décide.</p>' : '<p class="hint">Format non reconnu.</p>';
            H.setResult('Identification de hash', v2 + '\n→ ' + r.map(x => x[0]).join(', '));
            H.$('#hi-out', b).appendChild(H.askBtn(() => 'Comment ce type de hash se casse-t-il et comment le stocker correctement ?'));
          };
          H.$('#hi-go', b).onclick = run; run();
        }},
        { id: 'classic', label: 'César & Vigenère', render(b) {
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Texte</h3><textarea id="cl-in">Ohunhy 51 : sl jvmmyl kl sh zhssl jyfwav lza vbclya.</textarea>
            <div class="row" style="margin-top:10px"><label>Clé Vigenère <input id="cl-key" value="HANGAR"></label>
            <button class="btn" id="cl-ve" style="align-self:flex-end">Chiffrer</button><button class="btn" id="cl-vd" style="align-self:flex-end">Déchiffrer</button></div>
            <div class="out" id="cl-vout"></div></div>
            <div class="card"><h3>Force brute César (25 décalages)</h3><div class="out" id="cl-brute" style="max-height:360px"></div></div></div>`;
          const brute = () => {
            const s = H.$('#cl-in', b).value;
            const all = Array.from({ length: 25 }, (_, i) => [i + 1, shift(s, -(i + 1))]).map(([n, t]) => [n, t, score(t)]);
            const best = Math.max(...all.map(x => x[2]));
            H.$('#cl-brute', b).innerHTML = all.map(([n, t, sc]) => `<div style="${sc === best ? 'color:var(--ok);font-weight:600' : ''}">-${String(n).padStart(2, '0')}  ${H.esc(t)}</div>`).join('');
            const top = all.find(x => x[2] === best); H.setResult('Force brute César', `Meilleur candidat (décalage ${top[0]}) : ${top[1]}`);
          };
          H.$('#cl-in', b).oninput = brute; brute();
          const vg = d => { try { H.$('#cl-vout', b).textContent = vigenere(H.$('#cl-in', b).value, H.$('#cl-key', b).value, d); } catch (e) { H.$('#cl-vout', b).textContent = e.message; } };
          H.$('#cl-ve', b).onclick = () => vg(1); H.$('#cl-vd', b).onclick = () => vg(-1);
        }},
        { id: 'freq', label: 'Fréquences', render(b) {
          b.innerHTML = `<div class="card"><h3>Analyse de fréquences</h3><textarea id="fq-in">Colle un texte chiffré par substitution…</textarea><div id="fq-out" style="margin-top:10px"></div></div>`;
          const run = () => {
            const s = H.$('#fq-in', b).value.toLowerCase().replace(/[^a-z]/g, ''); const f = {};
            [...s].forEach(c => f[c] = (f[c] || 0) + 1);
            const sorted = Object.entries(f).sort((a, c) => c[1] - a[1]); const max = sorted[0]?.[1] || 1;
            H.$('#fq-out', b).innerHTML = sorted.map(([c, n], i) => `<div class="row" style="margin:2px 0;gap:8px"><code style="width:16px">${c}</code><div class="meter" style="flex:1"><i style="width:${n / max * 100}%;background:var(--accent)"></i></div><span class="hint" style="width:150px;margin:0">${(n / s.length * 100).toFixed(1)} % · FR≈${FR[i] || '?'} · EN≈${EN[i] || '?'}</span></div>`).join('') || '<p class="hint">Pas de lettres.</p>';
          };
          H.$('#fq-in', b).oninput = run; run();
        }},
        { id: 'pwd', label: 'Mot de passe', render(b) {
          b.innerHTML = `<div class="card"><h3>Résistance d'un mot de passe</h3><input id="pw-in" type="text" style="width:100%" placeholder="Tape un mot de passe (rien ne quitte la page)" value="Benjamin2026!">
            <div id="pw-out" style="margin-top:12px"></div><p class="hint">Estimation pour un hachage rapide (MD5) cassé sur GPU à ~10 milliards d'essais par seconde. Avec bcrypt ou Argon2, ce serait des milliers de fois plus long.</p></div>`;
          const run = () => {
            const r = strength(H.$('#pw-in', b).value), o = H.$('#pw-out', b);
            if (!r) { o.innerHTML = ''; return; }
            o.innerHTML = `<div class="row"><span class="tag ${r.level[1]}">${r.level[0]}</span> <span>${r.bits} bits d'entropie estimée · temps moyen de cassage : <b>${r.human}</b></span></div>
              <div class="meter"><i style="width:${Math.min(100, r.bits)}%;background:var(--${r.level[1]})"></i></div>
              <p class="hint">Jeux de caractères : ${r.sets.join(', ') || '—'}</p>${r.warn.map(w => `<p class="tag warn" style="display:block;margin:4px 0">⚠ ${w}</p>`).join('')}`;
          };
          H.$('#pw-in', b).oninput = run; run();
        }},
      ]);
    },
    identifyHash, strength, vigenere, shift,
    kb: [
      [['hash','hachage','empreinte'], 'Un hachage est à sens unique : on ne le « déchiffre » pas, on devine l\'entrée et on compare. D\'où l\'importance des fonctions lentes et salées (bcrypt, Argon2) pour les mots de passe.'],
      [['md5','ntlm','sha1','sha-1'], 'MD5 et SHA-1 sont rapides et cassés pour les collisions. Pour un mot de passe en MD5 non salé, hashcat -m 0 avec rockyou.txt le trouve souvent en secondes. NTLM, c\'est -m 1000.'],
      [['sel','salt','bcrypt','argon'], 'Le sel est une valeur aléatoire ajoutée avant hachage : deux utilisateurs au même mot de passe ont des hachés différents et les tables arc-en-ciel deviennent inutiles. bcrypt et Argon2 l\'intègrent automatiquement.'],
      [['vigenere','vigenère'], 'Vigenère = plusieurs César avec une clé répétée. Pour le casser : trouver la longueur de clé (test de Kasiski ou indice de coïncidence), puis faire une analyse de fréquences par colonne.'],
      [['cesar','césar','decalage','décalage'], 'César n\'a que 25 clés : la force brute de l\'onglet César les essaie toutes et surligne le candidat qui contient le plus de mots courants.'],
      [['mot de passe','password','entropie'], 'Un mot de passe long bat un mot de passe compliqué : 4 ou 5 mots aléatoires (« cheval-agrafe-orbite-lampe ») dépassent 50 bits et restent mémorisables. Et surtout : un mot de passe différent par site, dans un gestionnaire.'],
      [['aes','rsa','symetrique','symétrique'], 'Symétrique (AES) : une seule clé partagée, rapide. Asymétrique (RSA, ECC) : clé publique pour chiffrer ou vérifier, clé privée pour déchiffrer ou signer. TLS utilise l\'asymétrique pour s\'échanger une clé AES.'],
    ],
  });
})();
