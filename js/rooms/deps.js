// Salle 20 — Salle des dépendances : bibliothèques vulnérables (base OSV.dev)
(() => {
  function parse(text) {
    const t = text.trim(), out = [];
    if (t.startsWith('{')) {
      let j; try { j = JSON.parse(t); } catch (e) { throw new Error('JSON invalide : ' + e.message); }
      if (j.packages && j.lockfileVersion) { // package-lock.json v2/v3
        Object.entries(j.packages).forEach(([k, v]) => { if (k && v.version) out.push({ eco: 'npm', name: k.replace(/^.*node_modules\//, ''), version: v.version, dev: !!v.dev }); });
        return dedupe(out);
      }
      if (j.require || j['require-dev']) { Object.entries({ ...j.require, ...j['require-dev'] }).forEach(([n, v]) => { if (n.includes('/')) out.push({ eco: 'Packagist', name: n, version: clean(v), dev: !!(j['require-dev'] || {})[n] }); }); return out; }
      [['dependencies', false], ['devDependencies', true]].forEach(([k, dev]) => Object.entries(j[k] || {}).forEach(([n, v]) => out.push({ eco: 'npm', name: n, version: clean(v), dev })));
      return out;
    }
    if (/^\s*\[\[package\]\]/m.test(t) || /^\s*\[tool\.poetry/m.test(t)) { // poetry.lock
      t.split(/\[\[package\]\]/).slice(1).forEach(b => { const n = (b.match(/name = "([^"]+)"/) || [])[1], v = (b.match(/version = "([^"]+)"/) || [])[1]; if (n && v) out.push({ eco: 'PyPI', name: n, version: v }); });
      return out;
    }
    if (/^module\s+\S+/m.test(t)) { // go.mod
      t.split(/\r?\n/).forEach(l => { const m = l.trim().match(/^(?:require\s+)?([\w.-]+\.[\w./-]+)\s+(v[\w.+-]+)/); if (m) out.push({ eco: 'Go', name: m[1], version: m[2] }); });
      return out;
    }
    t.split(/\r?\n/).forEach(l => { // requirements.txt
      const m = l.replace(/#.*/, '').trim().match(/^([A-Za-z0-9_.\-[\]]+)\s*(==|>=|~=|<=)\s*([\w.]+)/);
      if (m) out.push({ eco: 'PyPI', name: m[1].replace(/\[.*\]/, ''), version: m[3], approx: m[2] !== '==' });
    });
    if (!out.length) throw new Error('Format non reconnu : package.json, package-lock.json, requirements.txt, poetry.lock, composer.json ou go.mod');
    return out;
  }
  const clean = v => String(v).replace(/^[\^~>=<v\s]+/, '').split(/\s|\|\|/)[0];
  const dedupe = l => { const s = new Set(); return l.filter(x => { const k = x.name + '@' + x.version; if (s.has(k)) return false; s.add(k); return true; }); };

  const SEV = s => { const m = String(s || '').match(/CVSS:3\.\d\/(.+)/); if (!m || !H.rooms.vuln) return null; try { return H.rooms.vuln.cvss(H.rooms.vuln.parseVector(m[0])).base; } catch { return null; } };

  async function scan(pkgs, onProgress) {
    const res = await fetch('https://api.osv.dev/v1/querybatch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ queries: pkgs.map(p => ({ package: { name: p.name, ecosystem: p.eco }, version: p.version })) }) });
    if (!res.ok) throw new Error('OSV.dev a répondu ' + res.status);
    const j = await res.json();
    const ids = [...new Set(j.results.flatMap(r => (r.vulns || []).map(v => v.id)))].slice(0, 80);
    const details = {};
    for (let i = 0; i < ids.length; i += 8) {
      await Promise.all(ids.slice(i, i + 8).map(async id => { try { const r = await fetch('https://api.osv.dev/v1/vulns/' + encodeURIComponent(id)); if (r.ok) details[id] = await r.json(); } catch {} }));
      onProgress?.(Math.min(ids.length, i + 8), ids.length);
    }
    return pkgs.map((p, i) => ({ ...p, vulns: (j.results[i].vulns || []).map(v => {
      const d = details[v.id] || {}, score = SEV(d.severity?.[0]?.score);
      const fixed = (d.affected || []).flatMap(a => (a.ranges || []).flatMap(r => r.events.filter(e => e.fixed).map(e => e.fixed)));
      return { id: v.id, alias: (d.aliases || []).find(a => a.startsWith('CVE-')) || '', summary: d.summary || (d.details || '').slice(0, 160), score, level: d.database_specific?.severity || '', fixed: [...new Set(fixed)].slice(0, 3) };
    }) }));
  }

  const SAMPLES = {
    'package.json (Node.js)': JSON.stringify({ name: 'boutique-hangar51', dependencies: { express: '4.16.0', lodash: '4.17.15', jsonwebtoken: '8.5.1', axios: '0.21.0', moment: '2.29.1' }, devDependencies: { minimist: '1.2.0' } }, null, 2),
    'requirements.txt (Python)': 'Django==2.2.0\nrequests==2.19.0\nPyYAML==5.3\nJinja2==2.10\nurllib3==1.24.1\nflask==2.3.3',
  };

  H.register('deps', {
    num: '20', name: 'Salle des dépendances', tools: 'npm · PyPI · Composer · Go · Base OSV',
    intro: 'Un entrepôt de pièces détachées : chaque projet est assemblé à partir de centaines de bibliothèques. Il suffit d\'une pièce défectueuse pour que toute la machine soit vulnérable.',
    render(v) {
      v.innerHTML = `<div class="card"><h3>Fichier de dépendances</h3><p class="hint">package.json, package-lock.json, requirements.txt, poetry.lock, composer.json ou go.mod. Seuls les noms et versions des paquets sont envoyés à <a href="https://osv.dev" target="_blank" rel="noopener noreferrer">OSV.dev</a> (base ouverte de Google), pas ton code.</p>
        <div class="row">${Object.keys(SAMPLES).map(k => `<button class="btn" data-sm="${H.esc(k)}">Exemple ${H.esc(k)}</button>`).join('')}<label class="btn" style="flex-direction:row;cursor:pointer">Charger un fichier<input type="file" id="dp-f" hidden></label></div>
        <textarea id="dp-in" style="min-height:180px">${H.esc(SAMPLES['package.json (Node.js)'])}</textarea>
        <div class="row" style="margin-top:8px"><button class="btn primary" id="dp-go">Rechercher les vulnérabilités</button><span class="hint" id="dp-st" style="margin:0"></span></div></div><div id="dp-out"></div>`;
      H.$$('[data-sm]', v).forEach(b => b.onclick = () => { H.$('#dp-in', v).value = SAMPLES[b.dataset.sm]; });
      H.$('#dp-f', v).onchange = async e => { const f = e.target.files[0]; if (f) H.$('#dp-in', v).value = await f.text(); };
      H.$('#dp-go', v).onclick = async () => {
        const o = H.$('#dp-out', v), st = H.$('#dp-st', v); let pkgs;
        try { pkgs = parse(H.$('#dp-in', v).value); } catch (e) { o.innerHTML = `<div class="card"><p class="tag bad">${H.esc(e.message)}</p></div>`; return; }
        st.textContent = `Interrogation d'OSV.dev pour ${pkgs.length} paquet(s)…`; o.innerHTML = '';
        let r;
        try { r = await scan(pkgs, (a, b) => st.textContent = `Détails des vulnérabilités : ${a}/${b}…`); }
        catch (e) { st.textContent = ''; o.innerHTML = `<div class="card"><p class="tag bad">Impossible de joindre OSV.dev (${H.esc(e.message)}).</p><p class="hint">Vérifie ta connexion. Dans l'aperçu Claude, les requêtes vers d'autres sites sont bloquées : ouvre le hangar depuis GitHub Pages ou en local. En attendant, en ligne de commande : <code>npm audit</code>, <code>pip-audit -r requirements.txt</code> ou <code>osv-scanner -L fichier</code>.</p></div>`; return; }
        st.textContent = '';
        const vul = r.filter(p => p.vulns.length), total = r.reduce((a, p) => a + p.vulns.length, 0);
        const worst = p => Math.max(0, ...p.vulns.map(x => x.score || ({ CRITICAL: 9.5, HIGH: 8, MODERATE: 5.5, MEDIUM: 5.5, LOW: 2 }[String(x.level).toUpperCase()] || 0)));
        const tone = s => s >= 9 ? 'bad' : s >= 7 ? 'bad' : s >= 4 ? 'warn' : 'ok';
        o.innerHTML = `<div class="stats"><div class="stat"><b>${r.length}</b><span>paquets analysés</span></div><div class="stat ${vul.length ? 'bad' : 'ok'}"><b>${vul.length}</b><span>paquets vulnérables</span></div><div class="stat ${total ? 'bad' : 'ok'}"><b>${total}</b><span>vulnérabilités</span></div></div>
          <div class="card"><h3>Résultat</h3><div class="scroll"><table class="kv"><tr><th>Paquet</th><th>Version</th><th>Pire score</th><th>Vulnérabilités</th><th>Corrigé en</th></tr>${r.sort((a, b) => worst(b) - worst(a)).map(p => `<tr><td class="mono">${H.esc(p.name)}${p.dev ? ' <span class="hint">(dev)</span>' : ''}</td><td class="mono">${H.esc(p.version)}${p.approx ? ' <span class="hint">min.</span>' : ''}</td><td>${p.vulns.length ? `<span class="tag ${tone(worst(p))}">${worst(p) ? worst(p).toFixed(1) : '?'}</span>` : '<span class="tag ok">OK</span>'}</td>
            <td>${p.vulns.slice(0, 6).map(x => `<div style="margin:2px 0"><a href="https://osv.dev/vulnerability/${encodeURIComponent(x.id)}" target="_blank" rel="noopener noreferrer" class="mono">${H.esc(x.alias || x.id)}</a> ${H.esc(x.summary.slice(0, 110))}</div>`).join('')}${p.vulns.length > 6 ? `<span class="hint">+ ${p.vulns.length - 6} autre(s)</span>` : ''}</td>
            <td class="mono">${H.esc([...new Set(p.vulns.flatMap(x => x.fixed))].sort().slice(-1)[0] || (p.vulns.length ? '?' : '—'))}</td></tr>`).join('')}</table></div>
            <p class="hint">Mets à jour vers la version « corrigé en » la plus récente, relance les tests, et automatise : Dependabot ou Renovate sur GitHub, et l'échec de la CI au-delà d'une gravité donnée.</p></div>`;
        H.setResult('Scan de dépendances', `${r.length} paquets, ${vul.length} vulnérables, ${total} vulnérabilités\n` + vul.map(p => `${p.name}@${p.version} : ${p.vulns.map(x => x.alias || x.id).slice(0, 5).join(', ')}`).join('\n'));
        o.querySelector('.card:last-child').appendChild(H.askBtn(() => 'Par quoi commencer pour corriger ces dépendances ?'));
      };
    },
    parse,
    kb: [
      [['dependance','dépendance','sca','supply'], 'L\'analyse de composition logicielle (SCA) compare tes dépendances et leurs versions à une base de vulnérabilités connues. Pense aussi aux dépendances transitives (les dépendances de tes dépendances) : c\'est pour ça qu\'on scanne le fichier de verrouillage (package-lock.json, poetry.lock).'],
      [['osv','cve','ghsa'], 'OSV.dev rassemble les avis de sécurité de nombreux écosystèmes (GitHub Security Advisories, PyPA, Go, RustSec…) dans un format commun. Un même problème peut avoir un identifiant GHSA, PYSEC et un CVE.'],
      [['npm audit','pip-audit','dependabot','renovate'], 'En ligne de commande : npm audit, pip-audit, osv-scanner. En continu : Dependabot ou Renovate ouvrent automatiquement des demandes de mise à jour quand une version corrigée sort.'],
      [['version','semver','^','~'], 'Dans package.json, ^4.17.15 autorise toutes les versions 4.x.y supérieures. La version réellement installée est dans package-lock.json : c\'est elle qu\'il faut auditer.'],
      [['typosquat','paquet malveillant'], 'Attention aussi aux paquets malveillants qui imitent un nom connu (reqeusts au lieu de requests). Vérifie l\'orthographe, le nombre de téléchargements et le dépôt source avant d\'ajouter une dépendance.'],
    ],
  });
})();
