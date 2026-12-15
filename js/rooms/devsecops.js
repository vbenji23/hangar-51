// Salle 08 — Atelier DevSecOps : secrets dans le code et Dockerfile
(() => {
  const SECRETS = [
    ['Clé d\'accès AWS', 'critique', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/g],
    ['Clé secrète AWS', 'critique', /aws_?secret_?access_?key\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})/gi],
    ['Jeton GitHub', 'critique', /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{60,}/g],
    ['Jeton GitLab', 'critique', /\bglpat-[A-Za-z0-9_-]{20}\b/g],
    ['Jeton Slack', 'haute', /\bxox[abprs]-[A-Za-z0-9-]{10,}/g],
    ['Clé API Google', 'haute', /\bAIza[0-9A-Za-z_-]{35}\b/g],
    ['Clé Stripe', 'critique', /\b(sk|rk)_live_[0-9a-zA-Z]{20,}/g],
    ['Clé API OpenAI / Anthropic', 'critique', /\bsk-(ant-)?[A-Za-z0-9_-]{20,}/g],
    ['Clé privée', 'critique', /-----BEGIN (RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY( BLOCK)?-----/g],
    ['JWT', 'moyenne', /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g],
    ['URL de connexion avec identifiants', 'haute', /\b[a-z][a-z0-9+.-]*:\/\/[^\s:@/]+:[^\s@/]{3,}@[^\s/]+/gi],
    ['Mot de passe en dur', 'haute', /\b\w*?(pass(word)?|passwd|pwd|secret|api_?key|token|auth)\w*\b["']?\s*[:=]\s*["']([^"'\s$<{][^"'\s]{5,})["']/gi],
  ];
  const SEV_TAG = { critique: 'bad', haute: 'bad', moyenne: 'warn', basse: 'ok' };
  const mask = s => s.length <= 8 ? '••••' : s.slice(0, 4) + '•'.repeat(Math.min(16, s.length - 8)) + s.slice(-4);

  function scanSecrets(text) {
    const found = [], lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      SECRETS.forEach(([type, sev, re]) => {
        re.lastIndex = 0; let m;
        while ((m = re.exec(line))) {
          const val = type === 'Mot de passe en dur' ? m[3] : type === 'Clé secrète AWS' ? m[1] : m[0];
          if (/example|exemple|changeme|xxxx|<.*>|\$\{|os\.environ|process\.env|getenv/i.test(line) && type === 'Mot de passe en dur') continue;
          found.push({ line: i + 1, type, sev, val, masked: mask(val), test: /EXAMPLE|test|dummy|fake/i.test(val) });
        }
      });
      // chaînes à forte entropie affectées à une variable
      const a = line.match(/[:=]\s*["']([A-Za-z0-9+/=_-]{32,})["']/);
      if (a && H.entropy(H.toBytes(a[1])) > 4.3 && !found.some(f => f.line === i + 1))
        found.push({ line: i + 1, type: 'Chaîne à forte entropie', sev: 'moyenne', val: a[1], masked: mask(a[1]) });
    });
    return found;
  }

  const DOCKER_RULES = [
    [/^FROM\s+\S+:latest\b|^FROM\s+[^:\s@]+(\s|$)/im, 'moyenne', 'Image sans version fixe (latest)', 'Épingle une version précise, voire un digest @sha256 : sinon chaque build peut embarquer une image différente.'],
    [/^ADD\s+https?:/im, 'moyenne', 'ADD depuis une URL', 'Préfère RUN curl avec vérification d\'empreinte, ou COPY d\'un fichier vérifié.'],
    [/(curl|wget)[^|\n]*\|\s*(ba|z)?sh/i, 'haute', 'Script téléchargé et exécuté directement (curl | sh)', 'Télécharge, vérifie la somme SHA-256, puis exécute.'],
    [/^(ENV|ARG)\s+\S*(PASS|SECRET|TOKEN|KEY|PWD)\S*\s*=?\s*\S+/im, 'critique', 'Secret dans ENV ou ARG', 'Il reste lisible dans l\'image (docker history). Utilise les secrets BuildKit (--mount=type=secret) ou des variables injectées à l\'exécution.'],
    [/^COPY\s+\.\s+/im, 'basse', 'COPY . copie tout le dossier', 'Vérifie qu\'un .dockerignore exclut .git, .env, clés et node_modules.'],
    [/^EXPOSE\s+.*\b22\b/im, 'moyenne', 'Port SSH exposé', 'Un conteneur n\'a pas besoin de SSH : utilise docker exec.'],
    [/\bsudo\b/i, 'basse', 'sudo dans l\'image', 'Inutile dans un Dockerfile et élargit la surface d\'attaque.'],
    [/chmod\s+(-R\s+)?777/i, 'haute', 'chmod 777', 'Donne écriture à tout le monde : restreins aux droits nécessaires.'],
    [/apt-get install(?![^\n]*--no-install-recommends)/i, 'basse', 'apt-get sans --no-install-recommends', 'Installe des paquets inutiles : image plus lourde et plus de failles potentielles.'],
    [/apt-get (update|install)(?![\s\S]*rm -rf \/var\/lib\/apt\/lists)/i, 'basse', 'Cache apt non nettoyé', 'Ajoute && rm -rf /var/lib/apt/lists/* dans la même instruction RUN.'],
  ];
  function auditDocker(text) {
    const out = DOCKER_RULES.filter(([re]) => re.test(text)).map(([, sev, t, fix]) => ({ sev, t, fix }));
    const users = [...text.matchAll(/^USER\s+(\S+)/gim)].map(m => m[1]);
    if (!users.length) out.unshift({ sev: 'haute', t: 'Aucune instruction USER : le conteneur tourne en root', fix: 'Crée un utilisateur (RUN useradd -r app) puis USER app avant CMD.' });
    else if (/^(root|0)$/.test(users[users.length - 1])) out.unshift({ sev: 'haute', t: 'Le dernier USER est root', fix: 'Repasse sur un utilisateur non privilégié avant CMD.' });
    if (!/^HEALTHCHECK/im.test(text)) out.push({ sev: 'basse', t: 'Pas de HEALTHCHECK', fix: 'Permet à l\'orchestrateur de détecter un service bloqué.' });
    out.push(...scanSecrets(text).map(s => ({ sev: s.sev, t: `${s.type} ligne ${s.line} : ${s.masked}`, fix: 'Retire-le du Dockerfile et révoque-le s\'il a déjà été poussé.' })));
    const order = { critique: 4, haute: 3, moyenne: 2, basse: 1 };
    out.sort((a, b) => order[b.sev] - order[a.sev]);
    const score = Math.max(0, 100 - out.reduce((s, o) => s + { critique: 30, haute: 15, moyenne: 8, basse: 3 }[o.sev], 0));
    return { issues: out, score };
  }

  // exemples fictifs (les motifs sont assemblés pour ne pas ressembler à de vraies clés dans le dépôt)
  const AK = 'AKIA' + 'IOSFODNN7' + 'EXAMPLE';
  const SAMPLE_CODE = `# config.py — exemple fictif
import os

DEBUG = True
DATABASE_URL = "postgresql://admin:Sup3rS3cret!@db.interne:5432/boutique"
SECRET_KEY = os.environ.get("SECRET_KEY")
aws_access_key_id = "${AK}"
SMTP_PASSWORD = "Hangar51-mail"
STRIPE_KEY = "${'sk_' + 'live_' + '4eC39HqLyjWDarjtT1zdp7dc'}"
SESSION_SALT = "${'q8Zr2Lx0Vb7Nw4Ty9Pk3Hs6Jd1Fg5Cm8'}"
`;
  const SAMPLE_DOCKER = `FROM python:latest
WORKDIR /app
ENV DB_PASSWORD=admin123
RUN apt-get update && apt-get install -y curl gcc
RUN curl -sSL https://exemple.fr/install.sh | bash
COPY . .
RUN pip install -r requirements.txt && chmod -R 777 /app
EXPOSE 22 8000
CMD ["python", "app.py"]`;

  H.register('devsecops', {
    num: '08', name: 'Atelier DevSecOps', tools: 'Secrets dans le code · Audit Dockerfile',
    intro: 'Un convoyeur de conteneurs passe sous un portique de contrôle. Rien ne part en production sans passer par ici.',
    render(v) {
      H.tabs(v, [
        { id: 'secrets', label: 'Détecteur de secrets', render(b) {
          b.innerHTML = `<div class="card"><h3>Code ou fichier de configuration</h3><p class="hint">Rien n'est envoyé : la recherche se fait dans la page, et les valeurs trouvées sont masquées à l'affichage.</p>
            <textarea id="se-in" style="min-height:200px">${H.esc(SAMPLE_CODE)}</textarea>
            <div class="row" style="margin-top:8px"><button class="btn primary" id="se-go">Scanner</button><label class="btn" style="flex-direction:row;cursor:pointer">Charger un fichier<input type="file" id="se-f" hidden></label></div><div id="se-out"></div></div>`;
          H.$('#se-f', b).onchange = async e => { const f = e.target.files[0]; if (f) { H.$('#se-in', b).value = await f.text(); run(); } };
          const run = () => {
            const r = scanSecrets(H.$('#se-in', b).value), o = H.$('#se-out', b);
            o.innerHTML = r.length ? `<p style="margin-top:12px"><span class="tag bad">${r.length} secret(s) potentiel(s)</span></p><div class="scroll"><table class="kv"><tr><th>Ligne</th><th>Gravité</th><th>Type</th><th>Valeur (masquée)</th></tr>${r.map(s => `<tr><td class="mono">${s.line}</td><td><span class="tag ${SEV_TAG[s.sev]}">${s.sev}</span></td><td>${H.esc(s.type)}${s.test ? ' <span class="hint">(valeur de test ?)</span>' : ''}</td><td class="mono">${H.esc(s.masked)}</td></tr>`).join('')}</table></div>
              <p class="hint">Un secret déjà commité reste dans l'historique Git même après suppression : il faut le <b>révoquer</b> chez le fournisseur, puis nettoyer l'historique (git filter-repo). Pour bloquer en amont : un hook pre-commit avec gitleaks.</p>` : '<p class="tag ok" style="margin-top:12px">Aucun secret détecté.</p>';
            H.setResult('Scan de secrets', r.map(s => `ligne ${s.line} [${s.sev}] ${s.type}: ${s.masked}`).join('\n') || 'aucun');
            if (r.length) o.appendChild(H.askBtn(() => 'Comment corriger proprement ces secrets dans mon projet ?'));
          };
          H.$('#se-go', b).onclick = run; run();
        }},
        { id: 'docker', label: 'Audit Dockerfile', render(b) {
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Dockerfile</h3><textarea id="dk-in" style="min-height:280px">${H.esc(SAMPLE_DOCKER)}</textarea><button class="btn primary" id="dk-go" style="margin-top:8px">Auditer</button></div><div class="card" id="dk-out"></div></div>`;
          const run = () => {
            const r = auditDocker(H.$('#dk-in', b).value), o = H.$('#dk-out', b);
            const tone = r.score >= 80 ? 'ok' : r.score >= 50 ? 'warn' : 'bad';
            o.innerHTML = `<h3>Résultat</h3><div class="row"><span class="tag ${tone}" style="font-size:18px;padding:4px 12px">${r.score}/100</span><div class="meter" style="flex:1"><i style="width:${r.score}%;background:var(--${tone})"></i></div></div>` +
              (r.issues.length ? r.issues.map(i => `<div style="margin:10px 0"><span class="tag ${SEV_TAG[i.sev]}">${i.sev}</span> <b>${H.esc(i.t)}</b><div class="hint" style="margin:2px 0 0">${H.esc(i.fix)}</div></div>`).join('') : '<p class="tag ok">Rien à signaler.</p>');
            H.setResult('Audit Dockerfile (' + r.score + '/100)', r.issues.map(i => `[${i.sev}] ${i.t}`).join('\n'));
            o.appendChild(H.askBtn(() => 'Réécris ce Dockerfile en corrigeant tous les problèmes'));
          };
          H.$('#dk-go', b).onclick = run; run();
        }},
      ]);
    },
    scanSecrets, auditDocker,
    kb: [
      [['secret','cle','clé','token','fuite'], 'Un secret poussé sur GitHub est récupéré par des robots en quelques minutes. Ordre des opérations : 1) révoquer la clé chez le fournisseur, 2) en générer une nouvelle stockée hors du code (variable d\'environnement, coffre type Vault), 3) nettoyer l\'historique.'],
      [['gitleaks','pre-commit','hook','trufflehog'], 'gitleaks protect --staged dans un hook pre-commit bloque le commit avant qu\'un secret parte. TruffleHog et gitleaks detect permettent aussi de scanner tout l\'historique d\'un dépôt.'],
      [['docker','dockerfile','conteneur','image'], 'Les bases d\'un Dockerfile sain : image de base épinglée et minimale (slim, distroless), utilisateur non root, multi-stage pour ne pas embarquer les outils de build, aucun secret dans les couches, et un scan de l\'image (Trivy, Grype).'],
      [['root','user'], 'Un conteneur root qui s\'échappe devient root sur l\'hôte dans beaucoup de configurations. Ajoute RUN useradd -r -u 10001 app puis USER app.'],
      [['trivy','scan','sca','dependance','dépendance'], 'Trivy scanne une image ou un dossier : trivy image monimage:1.0 liste les CVE des paquets embarqués. À brancher dans la CI pour faire échouer le pipeline au-delà d\'un seuil de gravité.'],
      [['ci','pipeline','github actions'], 'Un pipeline DevSecOps minimal : gitleaks (secrets) → Semgrep (SAST) → pip-audit / npm audit (dépendances) → build → Trivy (image). Chaque étape peut bloquer la fusion.'],
    ],
  });
})();
