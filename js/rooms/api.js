// Salle 21 — Salle API : audit d'une spécification OpenAPI / Swagger
(() => {
  const METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];
  const WRITE = ['post', 'put', 'patch', 'delete'];
  const SENSITIVE = /^(password(_?hash)?|passwd|pwd|mot_?de_?passe|secret|token|api_?key|apikey|ssn|iban|card(_?number)?|cvv|cvc|salary|salaire|date_?of_?birth|dob|private_?key)$/i;

  // mini-lecteur YAML (sous-ensemble suffisant pour la plupart des specs OpenAPI)
  function yaml(text) {
    const lines = text.replace(/\t/g, '  ').split(/\r?\n/).map(l => l.replace(/\s+#.*$/, '')).filter(l => l.trim() && !/^\s*#/.test(l) && l.trim() !== '---');
    let i = 0;
    const scalar = s => {
      s = s.trim(); if (s === '' || s === '~' || s === 'null') return null; if (s === 'true') return true; if (s === 'false') return false;
      if (/^-?\d+(\.\d+)?$/.test(s)) return +s; if (/^["'].*["']$/.test(s)) return s.slice(1, -1);
      if (/^\[.*\]$/.test(s)) return s.slice(1, -1).split(',').map(x => scalar(x)).filter(x => x !== null && x !== '');
      if (/^\{.*\}$/.test(s)) { const o = {}; s.slice(1, -1).split(',').forEach(p => { const [k, ...v] = p.split(':'); if (k.trim()) o[k.trim().replace(/^["']|["']$/g, '')] = scalar(v.join(':')); }); return o; }
      return s;
    };
    const ind = l => l.match(/^ */)[0].length;
    function block(level) {
      if (i >= lines.length) return null;
      if (lines[i].trim().startsWith('- ')) {
        const arr = [];
        while (i < lines.length && ind(lines[i]) === level && lines[i].trim().startsWith('-')) {
          const rest = lines[i].trim().slice(1).trim();
          if (!rest) { i++; arr.push(block(ind(lines[i] || ''))); }
          else if (/^[^"'{[][^:]*:(\s|$)/.test(rest)) { lines[i] = ' '.repeat(level + 2) + rest; arr.push(block(level + 2)); }
          else { arr.push(scalar(rest)); i++; }
        }
        return arr;
      }
      const obj = {};
      while (i < lines.length && ind(lines[i]) === level) {
        const m = lines[i].trim().match(/^("[^"]+"|'[^']+'|[^:]+):(?:\s+(.*))?$/);
        if (!m) { i++; continue; }
        const key = m[1].replace(/^["']|["']$/g, ''), val = m[2]; i++;
        if (val !== undefined && val !== '' && !/^[|>]/.test(val)) obj[key] = scalar(val);
        else if (val && /^[|>]/.test(val)) { const parts = []; while (i < lines.length && ind(lines[i]) > level) parts.push(lines[i++].trim()); obj[key] = parts.join(val[0] === '|' ? '\n' : ' '); }
        else obj[key] = i < lines.length && ind(lines[i]) > level ? block(ind(lines[i])) : (i < lines.length && ind(lines[i]) === level && lines[i].trim().startsWith('-') ? block(level) : null);
      }
      return obj;
    }
    return block(ind(lines[0] || ''));
  }

  function audit(text) {
    let spec; const t = text.trim();
    try { spec = t.startsWith('{') ? JSON.parse(t) : yaml(t); } catch (e) { throw new Error('Spécification illisible : ' + e.message); }
    if (!spec || !(spec.openapi || spec.swagger) || !spec.paths) throw new Error('Il faut une spécification OpenAPI 3 ou Swagger 2 avec une section « paths »');
    const ref = r => { if (!r || !r.$ref) return r; return r.$ref.replace(/^#\//, '').split('/').reduce((o, k) => o?.[k], spec); };
    const schemes = spec.components?.securitySchemes || spec.securityDefinitions || {}, global = spec.security, findings = [], ops = [];
    const props = (sc, depth = 0, acc = []) => { sc = ref(sc); if (!sc || depth > 5) return acc; if (sc.properties) Object.entries(sc.properties).forEach(([k, v]) => { acc.push(k); props(v, depth + 1, acc); }); if (sc.items) props(sc.items, depth + 1, acc); ['allOf', 'oneOf', 'anyOf'].forEach(x => (sc[x] || []).forEach(s => props(s, depth + 1, acc))); return acc; };
    const servers = (spec.servers || []).map(s => s.url).concat(spec.host ? [(spec.schemes || ['https'])[0] + '://' + spec.host + (spec.basePath || '')] : []);
    servers.forEach(u => { if (/^http:\/\//.test(u) && !/localhost|127\.0\.0\.1/.test(u)) findings.push(['bad', 'Serveur', `${u} en HTTP : jetons et données en clair`]); if (/(dev|staging|test|internal|interne)/i.test(u)) findings.push(['warn', 'Serveur', `${u} : environnement interne ou de test publié dans la spec`]); });
    Object.values(schemes).forEach(s => {
      if (s.type === 'http' && s.scheme === 'basic' || s.type === 'basic') findings.push(['warn', 'Authentification', 'HTTP Basic : identifiants renvoyés à chaque requête']);
      if (s.type === 'apiKey' && s.in === 'query') findings.push(['bad', 'Authentification', `Clé d'API « ${s.name} » dans l'URL : elle finit dans les journaux, l'historique et le Referer`]);
      if (s.type === 'oauth2' && (s.flows?.implicit || s.flow === 'implicit')) findings.push(['warn', 'Authentification', 'Flux OAuth2 « implicit » : déconseillé, utiliser « authorization code » avec PKCE']);
    });
    if (!Object.keys(schemes).length) findings.push(['bad', 'Authentification', 'Aucun schéma de sécurité défini : toute l\'API est publique']);
    Object.entries(spec.paths).forEach(([path, item]) => {
      item = ref(item) || {};
      METHODS.filter(m => item[m]).forEach(m => {
        const op = item[m], sec = op.security ?? global, open = !sec || !sec.length || sec.some(s => !Object.keys(s).length);
        const params = [...(item.parameters || []), ...(op.parameters || [])].map(ref).filter(Boolean);
        const notes = [];
        const authRoute = /^\/(login|auth|token|register|signup|password|reset|oauth)|\/(login|token|register|signup)$/i.test(path);
        if (open && WRITE.includes(m) && !authRoute) notes.push(['bad', 'Écriture sans authentification']);
        else if (open && !/^\/(health|status|ping|docs?|openapi|swagger|version|login|auth|token|register|signup)/i.test(path)) notes.push(['warn', 'Lecture sans authentification']);
        if (/admin|debug|internal|interne|backup|export|test/i.test(path)) notes.push([open ? 'bad' : 'warn', 'Route sensible (admin, debug, export…)']);
        params.forEach(p => {
          if (p.in === 'path' && /id$|_id|uuid|^id/i.test(p.name)) notes.push(['warn', `Identifiant {${p.name}} dans le chemin : tester l'IDOR (accès aux objets d'un autre utilisateur)`]);
          if (/^(url|uri|redirect|callback|webhook|next|return_?to|image_?url|feed|target)$/i.test(p.name)) notes.push(['bad', `Paramètre « ${p.name} » : risque de SSRF ou de redirection ouverte`]);
          if (/^(file|path|filename|template|page|include)$/i.test(p.name)) notes.push(['warn', `Paramètre « ${p.name} » : risque de traversée de chemin`]);
          if (p.in === 'query' && SENSITIVE.test(p.name)) notes.push(['bad', `Secret « ${p.name} » passé dans l'URL`]);
          if ((p.schema && ref(p.schema)?.type === 'string' || p.type === 'string') && !(ref(p.schema)?.maxLength || p.maxLength || ref(p.schema)?.pattern || ref(p.schema)?.enum)) notes.push(['ok', `« ${p.name} » : pas de longueur max ni de motif`]);
        });
        const body = op.requestBody ? ref(op.requestBody) : null, ct = body?.content || {};
        if (ct['multipart/form-data'] || params.some(p => p.type === 'file')) notes.push(['warn', 'Téléversement de fichier : contrôler type, taille et emplacement de stockage']);
        const reqFields = Object.values(ct).flatMap(c => props(c.schema));
        if (reqFields.some(f => /^(role|is_?admin|admin|permissions?|balance|solde|verified|owner_?id)$/i.test(f))) notes.push(['bad', `Champ de droits accepté en entrée (${reqFields.filter(f => /^(role|is_?admin|admin|permissions?|balance|solde|verified|owner_?id)$/i.test(f)).join(', ')}) : risque d'affectation de masse`]);
        const respFields = Object.values(op.responses || {}).map(ref).flatMap(r => Object.values(r?.content || {}).flatMap(c => props(c.schema)).concat(props(r?.schema)));
        const leaks = [...new Set(respFields.filter(f => SENSITIVE.test(f)))];
        if (leaks.length) notes.push(['bad', `Réponse qui contient des données sensibles : ${leaks.join(', ')}`]);
        if (m === 'get' && !/\}$/.test(path) && !params.some(p => /^(limit|page|per_?page|size|offset|cursor)$/i.test(p.name)) && /s$|list|search|recherche/i.test(path.split('/').filter(x => !x.startsWith('{')).pop() || '')) notes.push(['warn', 'Liste sans pagination visible : risque d\'extraction massive et de déni de service']);
        if (!(op.responses || {})['429'] && WRITE.includes(m) && /login|auth|token|password|reset|otp|code/i.test(path)) notes.push(['warn', 'Point d\'authentification sans réponse 429 documentée : limitation de débit ?']);
        ops.push({ m, path, open, notes, summary: op.summary || '' });
      });
    });
    return { title: spec.info?.title || 'API', version: spec.info?.version || '', servers, findings, ops };
  }

  const SAMPLE = `openapi: 3.0.3
info:
  title: API Boutique Hangar 51 (exemple fictif)
  version: 1.4.0
servers:
  - url: http://api.boutique.exemple.fr/v1
  - url: https://staging-api.boutique.exemple.fr/v1
components:
  securitySchemes:
    cle:
      type: apiKey
      in: query
      name: api_key
  schemas:
    Utilisateur:
      type: object
      properties:
        id:
          type: integer
        email:
          type: string
        password_hash:
          type: string
        password:
          type: string
        role:
          type: string
security:
  - cle: []
paths:
  /utilisateurs/{id}:
    get:
      summary: Fiche d'un utilisateur
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: OK
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Utilisateur'
    put:
      summary: Modifier son profil
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Utilisateur'
      responses:
        '200':
          description: OK
  /produits:
    get:
      summary: Liste des produits
      security: []
      parameters:
        - name: q
          in: query
          schema:
            type: string
      responses:
        '200':
          description: OK
  /avatar:
    post:
      summary: Importer un avatar depuis une adresse
      parameters:
        - name: image_url
          in: query
          schema:
            type: string
      responses:
        '200':
          description: OK
  /admin/export:
    get:
      summary: Export des clients
      security: []
      responses:
        '200':
          description: CSV
  /auth/login:
    post:
      summary: Connexion
      security: []
      responses:
        '200':
          description: Jeton`;

  H.register('api', {
    num: '21', name: 'Salle API', tools: 'OpenAPI · Swagger · Routes · Authentification',
    intro: 'Un standard téléphonique géant : chaque prise est une route de l\'API. On vérifie lesquelles répondent à n\'importe qui, et ce qu\'elles laissent sortir.',
    render(v) {
      v.innerHTML = `<div class="grid2"><div class="card"><h3>Spécification OpenAPI (YAML ou JSON)</h3><p class="hint">Souvent publiée sur <code>/openapi.json</code>, <code>/swagger.json</code> ou <code>/v3/api-docs</code>. L'exemple est fictif.</p>
        <textarea id="ap-in" style="min-height:420px">${H.esc(SAMPLE)}</textarea><div class="row" style="margin-top:8px"><button class="btn primary" id="ap-go">Auditer</button><label class="btn" style="flex-direction:row;cursor:pointer">Charger un fichier<input type="file" id="ap-f" hidden accept=".json,.yaml,.yml"></label></div></div><div id="ap-out"></div></div>`;
      H.$('#ap-f', v).onchange = async e => { const f = e.target.files[0]; if (f) { H.$('#ap-in', v).value = await f.text(); run(); } };
      const run = () => {
        const o = H.$('#ap-out', v); let r;
        try { r = audit(H.$('#ap-in', v).value); } catch (e) { o.innerHTML = `<div class="card"><p class="tag bad">${H.esc(e.message)}</p></div>`; return; }
        const bad = r.findings.filter(f => f[0] === 'bad').length + r.ops.reduce((a, op) => a + op.notes.filter(n => n[0] === 'bad').length, 0);
        const MC = { get: '#6fcf7f', post: '#f2c230', put: '#6c9cf0', patch: '#c9a2f2', delete: '#eb5757' };
        o.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${H.esc(r.title)} <span class="hint">${H.esc(r.version)}</span></h3><span class="tag ${bad ? 'bad' : 'ok'}" style="font-size:15px;padding:3px 12px">${bad} problème(s) majeur(s)</span></div>
          <p class="hint">${r.ops.length} opérations · ${r.ops.filter(x => x.open).length} sans authentification · serveurs : ${r.servers.map(H.esc).join(', ') || '—'}</p>
          ${r.findings.map(([t, w, m]) => `<p style="margin:5px 0"><span class="tag ${t}">${w}</span> ${H.esc(m)}</p>`).join('')}</div>
          <div class="card"><h3>Routes</h3>${r.ops.map(op => `<div class="api-op"><div class="row" style="margin:0"><span class="api-m" style="background:${MC[op.m] || '#999'}">${op.m.toUpperCase()}</span><span class="mono"><b>${H.esc(op.path)}</b></span>${op.open ? '<span class="tag warn">🔓 publique</span>' : '<span class="tag ok">🔒</span>'}<span class="hint" style="margin:0">${H.esc(op.summary)}</span></div>
            ${op.notes.filter(n => n[0] !== 'ok').map(([t, n]) => `<div class="hint" style="margin:3px 0 0 4px;color:var(--${t === 'bad' ? 'bad' : 'warn'})">● ${H.esc(n)}</div>`).join('')}</div>`).join('')}</div>`;
        H.setResult('Audit API ' + r.title, r.findings.map(f => `[${f[0]}] ${f[2]}`).concat(r.ops.flatMap(op => op.notes.filter(n => n[0] !== 'ok').map(n => `[${n[0]}] ${op.m.toUpperCase()} ${op.path} : ${n[1]}`))).join('\n'));
        o.querySelector('.card').appendChild(H.askBtn(() => 'Comment tester ces points sur mon API, dans un cadre autorisé, et les corriger ?'));
      };
      H.$('#ap-go', v).onclick = run; run();
    },
    audit, yaml,
    kb: [
      [['api','owasp api','bola','idor'], 'Le Top 10 OWASP API place en premier le BOLA (Broken Object Level Authorization) : /utilisateurs/42 renvoie la fiche de quelqu\'un d\'autre si le serveur ne vérifie pas que l\'objet t\'appartient. Teste chaque route à identifiant avec deux comptes différents.'],
      [['affectation de masse','mass assignment','role'], 'Affectation de masse : l\'API recopie tout le JSON reçu dans l\'objet, y compris « role »: « admin » ajouté par l\'attaquant. Parade : une liste blanche des champs modifiables par route.'],
      [['swagger','openapi','spec'], 'Une spécification OpenAPI publique est une carte de l\'API pour un attaquant. Ce n\'est pas grave en soi si chaque route est protégée, mais retire les routes internes et les serveurs de test de la version publiée.'],
      [['cle api','clé api','api key','query'], 'Une clé d\'API dans l\'URL (?api_key=…) se retrouve dans les journaux des serveurs et proxys, l\'historique du navigateur et l\'en-tête Referer. Passe-la dans un en-tête (Authorization ou X-API-Key).'],
      [['rate','limitation','429'], 'Sans limitation de débit, la route de connexion permet la force brute et la route de liste permet d\'aspirer toute la base. Renvoie 429 Too Many Requests au-delà d\'un seuil par IP et par compte.'],
      [['zap','burp','postman','test'], 'Pour tester une API que tu as le droit d\'auditer : importer la spec dans Postman ou Burp, puis OWASP ZAP peut la scanner automatiquement à partir du fichier OpenAPI.'],
    ],
  });
})();
