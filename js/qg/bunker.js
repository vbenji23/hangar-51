// Le bunker : installation souterraine fermée par une porte blindée à code secret.
// Les 4 chiffres se trouvent en résolvant des énigmes liées aux autres lieux du hangar.
// À l'intérieur : la salle de crise et l'exercice « plan de réponse à incident ».
(() => {
  const KEY = 'h51-bunker';
  const load = () => { try { return { ouvert: false, essais: 0, plan: false, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ouvert: false, essais: 0, plan: false, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  // empreinte du code, pour ne pas le lire directement dans le code source
  const EMP = '97935c97f0eea433';
  const hash = async t => H.hex(new Uint8Array(await crypto.subtle.digest('SHA-256', H.toBytes('bunker:' + t)))).slice(0, 16);
  const INDICES = [
    ['1er chiffre', 'Dans le laboratoire PCAP, combien de ports ouverts le scan a-t-il trouvés sur le serveur 10.0.0.5 ?', 'pcaplab'],
    ['2e chiffre', 'Le dernier chiffre de l\'événement Windows qui signale que le journal de sécurité a été effacé.', 'dfir'],
    ['3e chiffre', 'Le nombre de bacs du point de collecte DEEE.', 'recyclage'],
    ['4e chiffre', 'Le premier chiffre du port par défaut de HTTPS.', 'quiz'],
  ];
  // étapes de la réponse à incident (inspirées du guide NIST SP 800-61)
  const ETAPES = [
    ['prep', '🧰 Préparation', 'Avant l\'incident : outils, contacts, sauvegardes testées, procédures écrites.'],
    ['detect', '🔎 Détection et analyse', 'Repérer l\'incident (alertes, journaux), comprendre son ampleur.'],
    ['confine', '🚧 Confinement', 'Isoler les machines touchées pour que l\'attaque ne se propage pas.'],
    ['eradic', '🧹 Éradication', 'Supprimer la cause : logiciel malveillant, comptes créés, persistance.'],
    ['recup', '♻️ Récupération', 'Restaurer depuis des sauvegardes saines et remettre en service sous surveillance.'],
    ['rex', '📝 Retour d\'expérience', 'Analyser ce qui s\'est passé et améliorer les défenses.'],
  ];

  let saisie = '', ordre = null, msg = null;
  const melange = () => { const o = ETAPES.map(e => e[0]); for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } return o.join() === ETAPES.map(e => e[0]).join() ? melange() : o; };

  function porte(ouverte) {
    return `<svg class="bk-porte ${ouverte ? 'ouverte' : ''}" viewBox="0 0 420 300" aria-hidden="true">
      <rect width="420" height="300" fill="#2b2a27"/><rect y="250" width="420" height="50" fill="#3a3833"/>
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 50 - 10}" y="282" width="26" height="18" fill="#f2c230" transform="skewX(-30)"/>`).join('')}
      <rect x="60" y="20" width="300" height="240" rx="6" fill="#141414"/><g class="bk-couloir" opacity="${ouverte ? 1 : 0}"><rect x="70" y="30" width="280" height="220" fill="#3b3a2c"/><rect x="150" y="70" width="120" height="150" fill="#57553f"/><rect x="185" y="110" width="50" height="110" fill="#e8d48a" opacity=".8"/></g>
      <g class="bk-battant"><rect x="66" y="26" width="288" height="228" rx="4" fill="#c9cfb8" stroke="#7d8270" stroke-width="4"/>
        ${[70, 190].map(y => `<rect x="80" y="${y - 6}" width="260" height="12" rx="6" fill="#9aa08c"/><circle cx="210" cy="${y}" r="16" fill="#7d8270"/><path d="M196 ${y - 14}l28 28M224 ${y - 14}l-28 28" stroke="#c9cfb8" stroke-width="4"/>`).join('')}
        <circle cx="210" cy="130" r="30" fill="none" stroke="#5c604f" stroke-width="8"/><path d="M210 100v60M180 130h60" stroke="#5c604f" stroke-width="6"/><text x="210" y="240" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" font-weight="800" fill="#5c604f">ABRI H51 · ACCÈS RESTREINT</text></g>
      <rect x="370" y="110" width="36" height="56" rx="4" fill="#f2c230"/><circle cx="388" cy="128" r="5" fill="${ouverte ? '#6fcf7f' : '#eb5757'}" class="${ouverte ? '' : 'bk-led'}"/><rect x="378" y="142" width="20" height="16" rx="2" fill="#2b2a27"/>
    </svg>`;
  }

  H.view('bunker', {
    title: 'Le bunker', icon: 'bunker', sub: 'Accès par code secret', zone: 'Zone restreinte',
    render(v) {
      const draw = () => {
        const s = load();
        let corps;
        if (!s.ouvert) corps = `<div class="grid2"><div class="card bk-scene">${porte(false)}<div class="bk-clavier"><div class="bk-ecran ${msg?.[0] || ''}">${msg ? msg[1] : saisie.padEnd(4, '_').split('').join(' ')}</div>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⏎'].map(k => `<button class="bk-t" data-k="${k}">${k}</button>`).join('')}</div></div>
          <div class="card"><h3>🔐 Le code à 4 chiffres</h3><p class="hint">Personne ne connaît le code en entier. Chaque chiffre se cache dans un autre lieu du hangar.</p><ol class="bk-ind">${INDICES.map(([n, t, lien]) => `<li><b>${n}</b> : ${t} <a href="#${lien}">→ y aller</a></li>`).join('')}</ol><p class="hint">${s.essais} essai(s). Pas de limite, mais chaque erreur est notée dans le registre du bunker.</p></div></div>`;
        else {
          if (!ordre) ordre = s.plan ? ETAPES.map(e => e[0]) : melange();
          const bon = ordre.join() === ETAPES.map(e => e[0]).join();
          corps = `<div class="grid2"><div class="card bk-scene">${porte(true)}<p class="hint" style="text-align:center">La porte s'ouvre dans un grondement. Néons jaunes, odeur de poussière et de café froid.</p></div>
            <div class="card"><h3>🗄️ Ce qu'il y a dans le bunker</h3><ul class="ax-list"><li><b>Les casiers d'urgence</b> : ordinateurs portables de secours jamais branchés au réseau, clés USB de restauration, listes de contacts imprimées.</li><li><b>Le coffre des sauvegardes hors ligne</b> : la dernière copie qu'aucun rançongiciel ne peut atteindre.</li><li><b>La salle de crise</b> : un tableau blanc, un téléphone filaire et le plan de réponse à incident.</li></ul><p class="hint">Un vrai « bunker » d'entreprise, c'est ça : de quoi redémarrer quand tout le reste est tombé.</p></div></div>
            <div class="card"><h3>📋 Exercice de crise : le plan de réponse à incident</h3><p>Le plan est tombé par terre et les feuilles sont mélangées. Remets les six étapes dans l'ordre avec les flèches. ${s.plan ? '' : '30 € à la clé.'}</p>
              <div class="bk-plan">${ordre.map((id, i) => { const e = ETAPES.find(x => x[0] === id); return `<div class="bk-etape ${s.plan || (bon && msg?.[0] === 'ok') ? 'ok' : ''}"><span class="bk-n">${i + 1}</span><div><b>${e[1]}</b><small>${e[2]}</small></div>${s.plan ? '' : `<div class="bk-fl"><button data-mv="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Monter">▲</button><button data-mv="${i}" data-d="1" ${i < ordre.length - 1 ? '' : 'disabled'} aria-label="Descendre">▼</button></div>`}</div>`; }).join('')}</div>
              ${s.plan ? '<div class="rp-bulle rpb-ok">✔ Plan validé. C\'est le cycle décrit par le guide NIST SP 800-61 : on prépare, on détecte, on confine, on éradique, on restaure, puis on tire les leçons.</div>' : `<button class="btn primary" id="bk-val">✅ Valider l'ordre</button>${msg && msg[0] === 'faute' ? `<div class="rp-bulle rpb-faute">${msg[1]}</div>` : ''}`}</div>`;
        }
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#f2c230">🚧 Zone restreinte</div><h1>Le bunker</h1><p>Sous le parking, un escalier mène à une installation souterraine construite pour survivre à tout : coupures, inondations… et cyberattaques. La porte blindée ne s'ouvre qu'avec un code secret.</p></div>${H.banner('bunker', '#f2c230')}</div>${corps}`;
        H.$$('[data-k]', v).forEach(b => b.onclick = () => touche(b.dataset.k));
        H.$$('[data-mv]', v).forEach(b => b.onclick = () => { const i = +b.dataset.mv, j = i + +b.dataset.d; [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; msg = null; draw(); });
        H.$('#bk-val', v)?.addEventListener('click', () => {
          if (ordre.join() === ETAPES.map(e => e[0]).join()) { const s2 = load(); if (!s2.plan) { s2.plan = true; s2.gains += 30; save(s2); } H.journal?.log('bunker', 'Bunker : plan de réponse à incident remis dans l\'ordre'); H.journal?.earn('plan-crise'); H.ambiance?.sound?.chime?.(); msg = ['ok', '']; }
          else { const n = ordre.filter((id, i) => id === ETAPES[i][0]).length; msg = ['faute', `${n}/6 étapes à la bonne place. Indice : on ne peut pas éradiquer ce qu'on n'a pas encore confiné.`]; }
          draw();
        });
      };
      const touche = async k => {
        if (load().ouvert) return; msg = null;
        if (k === 'C') saisie = '';
        else if (k === '⏎') {
          if (saisie.length < 4) { msg = ['err', 'CODE INCOMPLET']; draw(); setTimeout(() => { msg = null; draw(); }, 1200); return; }
          const s2 = load(); s2.essais++;
          if (await hash(saisie) === EMP) { s2.ouvert = true; save(s2); H.journal?.log('bunker', 'Bunker : porte blindée ouverte avec le code secret'); H.journal?.earn('bunker-ouvert'); H.ambiance?.sound?.tonnerre?.(); msg = null; saisie = ''; }
          else { save(s2); msg = ['err', 'ACCÈS REFUSÉ']; H.journal?.log('bunker', 'Bunker : code erroné'); saisie = ''; draw(); setTimeout(() => { msg = null; draw(); }, 1200); return; }
        } else if (saisie.length < 4) saisie += k;
        draw();
      };
      draw();
    },
  });
  H.bunker = { ouvert: () => load().ouvert, gains: () => load().gains };
})();
