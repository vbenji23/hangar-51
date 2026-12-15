// Salle 05 — Salle web : JWT, en-têtes, URL
(() => {
  function decodeJwt(t) {
    const parts = t.trim().split('.');
    if (parts.length < 2) throw new Error('Un JWT a la forme xxxxx.yyyyy.zzzzz');
    const j = p => JSON.parse(H.toText(H.fromB64(p)));
    const header = j(parts[0]), payload = j(parts[1]);
    const notes = [];
    const alg = String(header.alg || '').toLowerCase();
    if (alg === 'none') notes.push(['bad', 'alg « none » : jeton non signé. Si le serveur l\'accepte, n\'importe qui peut forger un jeton.']);
    if (alg.startsWith('hs')) notes.push(['warn', `${header.alg} : signature à secret partagé. Un secret faible se casse hors ligne (hashcat -m 16500).`]);
    if (alg.startsWith('rs') || alg.startsWith('es') || alg.startsWith('ps')) notes.push(['ok', `${header.alg} : signature asymétrique. Vérifier que le serveur n\'accepte pas aussi HS256 avec la clé publique (confusion d'algorithme).`]);
    if (header.jku || header.x5u) notes.push(['warn', 'En-tête jku/x5u : le serveur va-t-il chercher la clé à une URL fournie par le client ?']);
    if (header.kid !== undefined) notes.push(['warn', 'En-tête kid : à tester pour injection (chemin de fichier, SQL) si le serveur s\'en sert pour charger la clé.']);
    const now = Date.now() / 1000;
    if (payload.exp === undefined) notes.push(['warn', 'Pas de date d\'expiration (exp) : le jeton est valable indéfiniment.']);
    else if (payload.exp < now) notes.push(['warn', `Expiré depuis le ${new Date(payload.exp * 1000).toLocaleString('fr-FR')}.`]);
    else notes.push(['ok', `Expire le ${new Date(payload.exp * 1000).toLocaleString('fr-FR')}.`]);
    const sensitive = Object.keys(payload).filter(k => /pass|pwd|secret|card|iban|ssn/i.test(k));
    if (sensitive.length) notes.push(['bad', `Champ(s) sensible(s) dans la charge : ${sensitive.join(', ')}. Le contenu d'un JWT est lisible par tous.`]);
    if (/admin|role|is_?admin|scope/i.test(Object.keys(payload).join(' '))) notes.push(['warn', 'Le jeton porte des droits (role/admin/scope) : c\'est ce qu\'un attaquant voudra modifier.']);
    if (!parts[2]) notes.push(['bad', 'Signature vide.']);
    return { header, payload, sig: parts[2] || '', notes };
  }

  const HEADERS = [
    ['strict-transport-security', 'HSTS', 'Force le HTTPS. Recommandé : max-age=31536000; includeSubDomains', v => /max-age=(\d+)/.test(v) && +v.match(/max-age=(\d+)/)[1] >= 15552000],
    ['content-security-policy', 'CSP', 'Limite les sources de scripts : la meilleure défense en profondeur contre le XSS', v => !/unsafe-inline|unsafe-eval|\*/.test(v)],
    ['x-frame-options', 'X-Frame-Options', 'Empêche l\'affichage dans une iframe (clickjacking). DENY ou SAMEORIGIN, ou frame-ancestors en CSP', v => /deny|sameorigin/i.test(v)],
    ['x-content-type-options', 'X-Content-Type-Options', 'nosniff : le navigateur ne devine pas le type des fichiers', v => /nosniff/i.test(v)],
    ['referrer-policy', 'Referrer-Policy', 'Évite de fuiter l\'URL complète vers les autres sites', v => !/unsafe-url/i.test(v)],
    ['permissions-policy', 'Permissions-Policy', 'Coupe caméra, micro, géolocalisation… pour la page et ses iframes', () => true],
  ];
  const LEAKS = ['server', 'x-powered-by', 'x-aspnet-version', 'x-aspnetmvc-version', 'x-generator'];

  function auditHeaders(raw) {
    const h = {}; const cookies = [];
    raw.split(/\r?\n/).forEach(l => { const m = l.match(/^([\w-]+)\s*:\s*(.*)$/); if (!m) return; const k = m[1].toLowerCase(); if (k === 'set-cookie') cookies.push(m[2]); else h[k] = m[2]; });
    const rows = HEADERS.map(([k, n, why, good]) => {
      if (!(k in h)) return ['bad', n, 'Absent', why];
      return good(h[k]) ? ['ok', n, h[k], why] : ['warn', n, h[k], 'Présent mais faible — ' + why];
    });
    LEAKS.forEach(k => { if (h[k]) rows.push(['warn', k, h[k], 'Divulgue la technologie et parfois la version : aide l\'attaquant à cibler des CVE']); });
    if (/\*/.test(h['access-control-allow-origin'] || '') && /true/i.test(h['access-control-allow-credentials'] || '')) rows.push(['bad', 'CORS', '* + credentials', 'Combinaison refusée par les navigateurs mais signe d\'une config CORS bancale']);
    else if (h['access-control-allow-origin']) rows.push(['warn', 'CORS', h['access-control-allow-origin'], 'Vérifier que l\'origine n\'est pas reflétée sans contrôle']);
    cookies.forEach(c => {
      const name = c.split('=')[0]; const miss = [];
      if (!/;\s*secure/i.test(c)) miss.push('Secure'); if (!/;\s*httponly/i.test(c)) miss.push('HttpOnly'); if (!/;\s*samesite/i.test(c)) miss.push('SameSite');
      rows.push([miss.length ? (miss.includes('HttpOnly') && /sess|auth|token|jwt/i.test(name) ? 'bad' : 'warn') : 'ok', `Cookie ${name}`, miss.length ? 'Manque : ' + miss.join(', ') : 'Secure, HttpOnly, SameSite', 'HttpOnly bloque la lecture en JavaScript (vol par XSS), Secure impose HTTPS, SameSite limite le CSRF']);
    });
    const score = rows.reduce((a, r) => a + (r[0] === 'ok' ? 2 : r[0] === 'warn' ? 1 : 0), 0) / (rows.length * 2);
    return { rows, grade: score > .85 ? 'A' : score > .7 ? 'B' : score > .5 ? 'C' : score > .3 ? 'D' : 'F' };
  }

  const SAMPLE_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJiZW5qYW1pbiIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzY1NzkwMDAwfQ.' + 'c2lnbmF0dXJlLWRlLWRlbW8';
  const SAMPLE_HEADERS = `HTTP/1.1 200 OK
Server: Apache/2.4.41 (Ubuntu)
X-Powered-By: PHP/7.4.3
Content-Type: text/html; charset=UTF-8
X-Frame-Options: SAMEORIGIN
Strict-Transport-Security: max-age=3600
Set-Cookie: PHPSESSID=8f2c1e9a; path=/
Set-Cookie: lang=fr; Secure; HttpOnly; SameSite=Lax`;

  H.register('web', {
    num: '05', name: 'Salle web', tools: 'JWT · En-têtes HTTP · URL',
    intro: 'Des écrans partout, un navigateur ouvert sur chaque poste et un tableau Kanban couvert de « à corriger avant la prod ».',
    render(v) {
      H.tabs(v, [
        { id: 'jwt', label: 'Décodeur JWT', render(b) {
          b.innerHTML = `<div class="card"><h3>Coller un JWT</h3><textarea id="jw-in">${SAMPLE_JWT}</textarea><div id="jw-out" style="margin-top:10px"></div></div>`;
          const run = () => {
            const o = H.$('#jw-out', b);
            try {
              const r = decodeJwt(H.$('#jw-in', b).value);
              o.innerHTML = `<div class="grid2"><div><h3>En-tête</h3><div class="out">${H.esc(JSON.stringify(r.header, null, 2))}</div></div><div><h3>Charge utile</h3><div class="out">${H.esc(JSON.stringify(r.payload, null, 2))}</div></div></div>
                <h3 style="margin-top:12px">Points d'attention</h3>${r.notes.map(([t, n]) => `<p style="margin:4px 0"><span class="tag ${t}">${t === 'ok' ? 'OK' : t === 'warn' ? 'À vérifier' : 'Risque'}</span> ${H.esc(n)}</p>`).join('')}`;
              H.setResult('JWT décodé', JSON.stringify({ header: r.header, payload: r.payload }) + '\n' + r.notes.map(n => n[1]).join('\n'));
              o.appendChild(H.askBtn(() => 'Quelles attaques tester sur ce JWT, dans un cadre autorisé ?'));
            } catch (e) { o.innerHTML = `<p class="tag bad">JWT illisible : ${H.esc(e.message)}</p>`; }
          };
          H.$('#jw-in', b).oninput = run; run();
        }},
        { id: 'hdr', label: 'Audit des en-têtes', render(b) {
          b.innerHTML = `<div class="card"><h3>Coller les en-têtes de réponse</h3><p class="hint">Récupère-les avec <code>curl -sI https://ton-site</code> ou dans l'onglet Réseau des outils de développement.</p>
            <textarea id="hd-in" style="min-height:160px">${SAMPLE_HEADERS}</textarea><button class="btn primary" id="hd-go" style="margin-top:8px">Auditer</button><div id="hd-out" style="margin-top:12px"></div></div>`;
          const run = () => {
            const r = auditHeaders(H.$('#hd-in', b).value);
            H.$('#hd-out', b).innerHTML = `<p>Note globale : <span class="tag ${'AB'.includes(r.grade) ? 'ok' : r.grade === 'C' ? 'warn' : 'bad'}" style="font-size:16px">${r.grade}</span></p><table class="kv"><tr><th></th><th>En-tête</th><th>Valeur</th><th>Pourquoi</th></tr>` +
              r.rows.map(([t, n, val, why]) => `<tr><td><span class="tag ${t}">●</span></td><td>${H.esc(n)}</td><td class="mono">${H.esc(val)}</td><td>${H.esc(why)}</td></tr>`).join('') + '</table>';
            H.setResult('Audit des en-têtes HTTP (note ' + r.grade + ')', r.rows.map(x => `[${x[0]}] ${x[1]}: ${x[2]}`).join('\n'));
            H.$('#hd-out', b).appendChild(H.askBtn(() => 'Donne-moi la configuration Apache/Nginx pour corriger ces en-têtes'));
          };
          H.$('#hd-go', b).onclick = run; run();
        }},
        { id: 'url', label: 'Disséquer une URL', render(b) {
          b.innerHTML = `<div class="card"><h3>URL</h3><input id="ur-in" style="width:100%" value="https://shop.exemple.fr:8443/produit/view.php?id=12%27%20OR%201%3D1--&redirect=https%3A%2F%2Fevil.tld&debug=true#avis"><div id="ur-out" style="margin-top:12px"></div></div>`;
          const run = () => {
            const o = H.$('#ur-out', b);
            try {
              const u = new URL(H.$('#ur-in', b).value); const flags = [];
              const params = [...u.searchParams].map(([k, val]) => {
                const w = [];
                if (/['"]|\bor\b|union|select|--/i.test(val)) w.push('ressemble à une injection SQL');
                if (/<|>|script|onerror|javascript:/i.test(val)) w.push('ressemble à du XSS');
                if (/^https?:|^\/\//i.test(val) && /redir|url|next|return|goto/i.test(k)) w.push('redirection ouverte possible');
                if (/\.\.\/|\.\.%2f/i.test(val)) w.push('traversée de répertoire');
                if (/^(true|1|yes)$/i.test(val) && /debug|admin|test/i.test(k)) w.push('paramètre de débogage/admin');
                if (/^\d+$/.test(val) && /id$|_id|uid|user/i.test(k)) w.push('identifiant direct : tester l\'IDOR');
                return [k, val, w];
              });
              if (u.protocol === 'http:') flags.push('Pas de HTTPS');
              if (u.username || u.password) flags.push('Identifiants dans l\'URL');
              o.innerHTML = `<table class="kv"><tr><th>Protocole</th><td>${u.protocol}</td></tr><tr><th>Hôte</th><td>${H.esc(u.hostname)}</td></tr><tr><th>Port</th><td>${u.port || '(défaut)'}</td></tr><tr><th>Chemin</th><td class="mono">${H.esc(decodeURIComponent(u.pathname))}</td></tr><tr><th>Fragment</th><td>${H.esc(u.hash) || '—'}</td></tr></table>
                <h3 style="margin-top:12px">Paramètres (décodés)</h3><table class="kv"><tr><th>Nom</th><th>Valeur</th><th>Remarque</th></tr>${params.map(([k, val, w]) => `<tr><td class="mono">${H.esc(k)}</td><td class="mono">${H.esc(val)}</td><td>${w.length ? w.map(x => `<span class="tag warn">${x}</span>`).join(' ') : '—'}</td></tr>`).join('')}</table>
                ${flags.map(f => `<p class="tag bad">${f}</p>`).join('')}`;
              H.setResult('URL disséquée', u.href + '\n' + params.map(p => `${p[0]}=${p[1]} ${p[2].join(', ')}`).join('\n'));
            } catch { o.innerHTML = '<p class="tag bad">URL invalide (n\'oublie pas https://)</p>'; }
          };
          H.$('#ur-in', b).oninput = run; run();
        }},
      ]);
    },
    decodeJwt, auditHeaders,
    kb: [
      [['jwt','token','jeton'], 'Un JWT = en-tête.charge.signature, chacun en Base64url. La charge est lisible par tous : la signature garantit seulement qu\'elle n\'a pas été modifiée. Pistes classiques : alg none, secret HS256 faible, confusion RS256→HS256, kid injectable.'],
      [['csp','content-security'], 'Une CSP de départ : default-src \'self\'; script-src \'self\'; object-src \'none\'; base-uri \'self\'; frame-ancestors \'none\'. Évite \'unsafe-inline\' : c\'est lui qui rend le XSS exploitable.'],
      [['hsts','https'], 'HSTS dit au navigateur « toujours en HTTPS pour ce domaine ». Mets max-age=31536000; includeSubDomains une fois que tout ton site est en HTTPS.'],
      [['cookie','httponly','samesite','secure'], 'Cookie de session idéal : Secure; HttpOnly; SameSite=Lax (ou Strict) ; Path=/. HttpOnly empêche document.cookie de le lire en cas de XSS.'],
      [['xss'], 'XSS = du script injecté s\'exécute chez la victime. Défense : échapper toute sortie selon le contexte (HTML, attribut, JS), CSP stricte, cookies HttpOnly.'],
      [['sql','injection','sqli'], 'Injection SQL : la donnée devient du code SQL. La seule vraie correction : requêtes préparées (paramètres liés). Pour tester dans un labo autorisé : une apostrophe, puis sqlmap.'],
      [['idor'], 'IDOR : changer id=12 en id=13 donne accès aux données de quelqu\'un d\'autre. Le serveur doit vérifier que l\'objet appartient bien à l\'utilisateur connecté, à chaque requête.'],
      [['nginx','apache','config'], 'Nginx : add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always; add_header X-Content-Type-Options nosniff always; add_header X-Frame-Options DENY always; server_tokens off;\nApache : Header always set … et ServerTokens Prod / ServerSignature Off.'],
    ],
  });
})();
