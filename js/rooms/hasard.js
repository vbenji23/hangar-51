// Salle 19 — Labo du hasard : générateurs et tests d'aléa
(() => {
  // 256 mots courts et sans accent : chaque mot tiré au hasard apporte exactement 8 bits
  const MOTS = ('abeille abricot acier agneau aigle album ancre anneau arbre argent armoire astre atlas avion bague baleine balcon bambou banane banc barque bateau bazar biscuit bison blason bocal bougie boussole bulle cabane cactus cadeau cadran caillou calme camion canard canon capuche carafe carnet carte castor cerise chalet chameau chapeau charbon chaton chemin cheval chiffre cigale citron clairon clef cloche cobra comete concert copain coquille corde costume coton coucou couloir crabe crayon cristal cube cuivre cygne dauphin dessin diamant domino dragon dune eclair ecrou elan enigme epice escargot etoile fable falaise farine faucon fenetre feutre figue flamme fleuve flocon foret fougere fourmi fraise fusee galet gamme garage gazon girafe glacier gomme gorille goutte grenier griffe grotte guitare hamac hangar harpe hibou hiver horloge igloo image indigo jardin jasmin jockey journal jungle kayak koala lagune lama lampe lapin laser lavande legume lezard licorne lierre lionne loupe lune machine magnet manege marbre marelle masque melon meteore miel miroir moulin moteur mouton nacre navire neige nuage oasis ocean olive ombre orange orage ortie otarie panda papier parade parfum pastel pelote perle phare piano pigeon pinceau pirate planete plume poivre pomme pont potager poulpe prairie puzzle quartz radar radis rameau renard requin rivage robot rocher roseau rubis sable safran salade sapin satin saumon sentier serpent signal sirop sommet soleil sorbet souris stylo sucre tambour tapis taupe tempete tigre tisane tomate tonnerre torche tortue toupie tracteur trefle tribu trompette tulipe tunnel valise vapeur velours vent verger violon volcan wagon yaourt zebre zeste cabine balise bobine comptoir drapeau echelle foulard guepe hublot lanterne mosaique ').trim().split(/\s+/);
  const rnd = n => { const lim = 2 ** 32 - (2 ** 32 % n), a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
  const SETS = { min: 'abcdefghijklmnopqrstuvwxyz', maj: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', chi: '0123456789', sym: '!#$%&*+-=?@_~.:;' };
  const AMBIG = /[Il1O0o]/g;

  function password(len, sets, noAmb) {
    let pool = sets.map(k => SETS[k]).join(''); if (noAmb) pool = pool.replace(AMBIG, '');
    if (!pool) throw new Error('Choisis au moins un jeu de caractères');
    let p; do { p = Array.from({ length: len }, () => pool[rnd(pool.length)]).join(''); } while (sets.some(k => ![...(noAmb ? SETS[k].replace(AMBIG, '') : SETS[k])].some(c => p.includes(c))) && len >= sets.length);
    return { p, bits: len * Math.log2(pool.length) };
  }
  function passphrase(n, sep, cap, num) {
    const w = Array.from({ length: n }, () => MOTS[rnd(MOTS.length)]).map(x => cap ? x[0].toUpperCase() + x.slice(1) : x);
    let bits = n * Math.log2(MOTS.length);
    if (num) { w.splice(rnd(w.length + 1), 0, String(rnd(100))); bits += Math.log2(100) + Math.log2(n + 1); }
    return { p: w.join(sep), bits };
  }

  /* ---------- tests statistiques ---------- */
  function erfc(x) { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : 2 - y; }
  function chi2p(x, k) { // approximation de Wilson-Hilferty
    const z = (Math.cbrt(x / k) - (1 - 2 / (9 * k))) / Math.sqrt(2 / (9 * k)); return 0.5 * erfc(z / Math.SQRT2);
  }
  function tests(bytes) {
    const n = bytes.length * 8, bits = []; bytes.forEach(b => { for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1); });
    const ones = bits.reduce((a, b) => a + b, 0), out = [];
    // 1. fréquence (monobit, NIST SP 800-22)
    const sobs = Math.abs(2 * ones - n) / Math.sqrt(n), p1 = erfc(sobs / Math.SQRT2);
    out.push(['Fréquence des bits', `${(ones / n * 100).toFixed(2)} % de 1 (idéal 50 %)`, p1]);
    // 2. suites (runs)
    const pi = ones / n; let runs = 1; for (let i = 1; i < n; i++) if (bits[i] !== bits[i - 1]) runs++;
    const p2 = Math.abs(pi - .5) >= 2 / Math.sqrt(n) ? 0 : erfc(Math.abs(runs - 2 * n * pi * (1 - pi)) / (2 * Math.sqrt(2 * n) * pi * (1 - pi)));
    out.push(['Suites de bits identiques', `${runs} suites (attendu ≈ ${Math.round(2 * n * pi * (1 - pi))})`, p2]);
    // 3. khi-deux sur les octets
    const f = new Array(256).fill(0); bytes.forEach(b => f[b]++); const e = bytes.length / 256;
    const chi = f.reduce((a, o) => a + (o - e) ** 2 / e, 0), p3 = bytes.length >= 1280 ? chi2p(chi, 255) : null;
    out.push(['Répartition des octets (khi-deux)', `χ² = ${chi.toFixed(1)} pour 255 degrés de liberté`, p3]);
    // 4. corrélation entre octets successifs
    let sx = 0, sy = 0, sxy = 0, sx2 = 0, sy2 = 0; const m = bytes.length - 1;
    for (let i = 0; i < m; i++) { const x = bytes[i], y = bytes[i + 1]; sx += x; sy += y; sxy += x * y; sx2 += x * x; sy2 += y * y; }
    const corr = (m * sxy - sx * sy) / Math.sqrt((m * sx2 - sx * sx) * (m * sy2 - sy * sy) || 1);
    out.push(['Corrélation entre octets voisins', `r = ${corr.toFixed(4)} (idéal ≈ 0)`, Math.abs(corr) < 3 / Math.sqrt(m) ? 0.5 : 0.001]);
    return { out, entropy: H.entropy(bytes), n: bytes.length };
  }
  const SOURCES = {
    crypto: ['crypto.getRandomValues (navigateur, cryptographique)', n => crypto.getRandomValues(new Uint8Array(n))],
    math: ['Math.random (non cryptographique)', n => Uint8Array.from({ length: n }, () => Math.floor(Math.random() * 256))],
    lcg: ['Générateur LCG mal conçu (bits faibles répétitifs)', n => { let s = 12345; return Uint8Array.from({ length: n }, () => (s = (s * 1103515245 + 12345) & 0x7fffffff) & 0xff); }],
    date: ['Graine = date de la seconde (prévisible)', n => { let s = Math.floor(Date.now() / 1000) % 256; return Uint8Array.from({ length: n }, (_, i) => (s + i * 7) & 0xff); }],
    texte: ['Texte français (pas aléatoire du tout)', n => H.toBytes('Le hangar cinquante et un abrite des salles remplies d\'outils de cybersécurité. '.repeat(Math.ceil(n / 70))).slice(0, n)],
  };

  H.register('hasard', {
    num: '19', name: 'Labo du hasard', tools: 'Mots de passe · Phrases de passe · Tests d\'aléa',
    intro: 'Des dés, des roulettes et un générateur de bruit qui grésille. Toute la sécurité repose sur un hasard imprévisible : ici on le fabrique, et on le met à l\'épreuve.',
    render(v) {
      H.tabs(v, [
        { id: 'generer', label: 'Générateur', render(b) {
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Mot de passe</h3><div class="row"><label>Longueur <input id="hz-len" type="number" min="6" max="128" value="20" style="width:90px"></label></div>
            <div class="row">${[['min', 'minuscules'], ['maj', 'majuscules'], ['chi', 'chiffres'], ['sym', 'symboles']].map(([k, l]) => `<label style="flex-direction:row;align-items:center;gap:6px;color:var(--text)"><input type="checkbox" data-s="${k}" checked> ${l}</label>`).join('')}<label style="flex-direction:row;align-items:center;gap:6px;color:var(--text)"><input type="checkbox" id="hz-amb" checked> sans caractères ambigus (I l 1 O 0)</label></div>
            <div class="out big-pw" id="hz-pw"></div><p class="hint" id="hz-pwi"></p><button class="btn primary" id="hz-g1">Générer</button></div>
            <div class="card"><h3>Phrase de passe</h3><div class="row"><label>Mots <input id="hz-n" type="number" min="3" max="12" value="7" style="width:80px"></label><label>Séparateur <select id="hz-sep"><option value="-">tiret</option><option value=" ">espace</option><option value=".">point</option><option value="_">souligné</option></select></label></div>
            <div class="row"><label style="flex-direction:row;align-items:center;gap:6px;color:var(--text)"><input type="checkbox" id="hz-cap"> Majuscule à chaque mot</label><label style="flex-direction:row;align-items:center;gap:6px;color:var(--text)"><input type="checkbox" id="hz-num"> Ajouter un nombre</label></div>
            <div class="out big-pw" id="hz-pp"></div><p class="hint" id="hz-ppi"></p><button class="btn primary" id="hz-g2">Générer</button>
            <p class="hint">Les mots sont tirés parmi ${MOTS.length} : chacun ajoute ${Math.log2(MOTS.length)} bits, donc 7 mots = 56 bits et 9 mots = 72 bits. Plus facile à retenir qu'un mot de passe aléatoire ; pour un compte important, vise 8 mots ou plus.</p></div></div>
            <p class="hint">Tout est généré dans ton navigateur avec crypto.getRandomValues, rien n'est envoyé ni enregistré.</p>`;
          const human = bits => { const s = 2 ** bits / 2 / 1e10; return s < 3600 ? 'moins d\'une heure' : s < 3.15e7 ? Math.round(s / 86400) + ' jours' : s < 3.15e7 * 1e9 ? Math.round(s / 3.15e7).toLocaleString('fr-FR') + ' ans' : 'plus d\'un milliard d\'années'; };
          const g1 = () => { try { const sets = H.$$('[data-s]', b).filter(c => c.checked).map(c => c.dataset.s), r = password(Math.max(6, Math.min(128, +H.$('#hz-len', b).value || 20)), sets, H.$('#hz-amb', b).checked); H.$('#hz-pw', b).textContent = r.p; H.$('#hz-pwi', b).textContent = `${Math.round(r.bits)} bits d'entropie · ~${human(r.bits)} à 10 milliards d'essais par seconde`; } catch (e) { H.$('#hz-pw', b).textContent = e.message; } };
          const g2 = () => { const r = passphrase(Math.max(3, Math.min(12, +H.$('#hz-n', b).value || 5)), H.$('#hz-sep', b).value, H.$('#hz-cap', b).checked, H.$('#hz-num', b).checked); H.$('#hz-pp', b).textContent = r.p; H.$('#hz-ppi', b).textContent = `${Math.round(r.bits)} bits d'entropie · ~${human(r.bits)} à 10 milliards d'essais par seconde`; };
          H.$('#hz-g1', b).onclick = g1; H.$('#hz-g2', b).onclick = g2; H.$('#hz-g1', b).closest('.card').addEventListener('change', g1); H.$('#hz-g2', b).closest('.card').addEventListener('change', g2);
          g1(); g2();
        }},
        { id: 'tester', label: 'Tester l\'aléa', render(b) {
          b.innerHTML = `<div class="card"><h3>Source à tester</h3><div class="row"><select id="ht-src" style="flex:1">${Object.entries(SOURCES).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}<option value="colle">Mes propres données (collées ci-dessous)</option></select><label>Taille <select id="ht-n"><option value="2048">2 Ko</option><option value="16384" selected>16 Ko</option><option value="65536">64 Ko</option></select></label><button class="btn primary" id="ht-go">Tester</button></div>
            <textarea id="ht-in" hidden placeholder="Hexadécimal, Base64, suite de 0/1 ou nombres séparés par des espaces (0-255)"></textarea>
            <p class="hint">Tests inspirés de la batterie NIST SP 800-22. Une p-valeur sous 0,01 signale un défaut. Réussir ces tests ne prouve pas qu'une source est sûre (un générateur prévisible peut les passer) ; les rater prouve qu'elle ne l'est pas.</p></div><div id="ht-out"></div>`;
          H.$('#ht-src', b).onchange = e => { H.$('#ht-in', b).hidden = e.target.value !== 'colle'; };
          const run = () => {
            let bytes; const k = H.$('#ht-src', b).value, n = +H.$('#ht-n', b).value;
            try {
              if (k === 'colle') {
                const t = H.$('#ht-in', b).value.trim();
                if (/^[01\s]+$/.test(t)) { const s = t.replace(/\s/g, ''); bytes = new Uint8Array(s.match(/.{8}/g)?.map(x => parseInt(x, 2)) || []); }
                else if (/^(\d{1,3}[\s,;]+)+\d{1,3}$/.test(t)) bytes = Uint8Array.from(t.split(/[\s,;]+/).map(Number).filter(x => x <= 255));
                else if (/^[0-9a-f\s]+$/i.test(t)) bytes = H.fromHex(t); else bytes = H.fromB64(t);
              } else bytes = SOURCES[k][1](n);
              if (bytes.length < 128) throw new Error('Il faut au moins 128 octets');
            } catch (e) { H.$('#ht-out', b).innerHTML = `<div class="card"><p class="tag bad">${H.esc(e.message)}</p></div>`; return; }
            const r = tests(bytes), fails = r.out.filter(x => x[2] !== null && x[2] < 0.01).length;
            const cv = document.createElement('canvas'), side = 128; cv.width = cv.height = side; const cx = cv.getContext('2d'), img = cx.createImageData(side, side);
            for (let i = 0; i < side * side; i++) { const bit = (bytes[(i >> 3) % bytes.length] >> (7 - (i & 7))) & 1; img.data.set(bit ? [242, 194, 48, 255] : [18, 20, 23, 255], i * 4); }
            cx.putImageData(img, 0, 0);
            H.$('#ht-out', b).innerHTML = `<div class="grid2"><div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Verdict</h3><span class="tag ${fails ? 'bad' : 'ok'}" style="font-size:15px;padding:3px 12px">${fails ? fails + ' test(s) échoué(s)' : 'Aucun défaut détecté'}</span></div>
              <table class="kv" style="margin-top:10px"><tr><th>Test</th><th>Mesure</th><th>p-valeur</th></tr>${r.out.map(([t, m, p]) => `<tr><td>${t}</td><td class="mono">${m}</td><td>${p === null ? '<span class="hint">pas assez de données</span>' : `<span class="tag ${p < 0.01 ? 'bad' : 'ok'}">${p < 0.0001 ? '< 0,0001' : p.toFixed(4).replace('.', ',')}</span>`}</td></tr>`).join('')}
              <tr><td>Entropie de Shannon</td><td class="mono">${r.entropy.toFixed(4)} bits/octet (idéal 8)</td><td><span class="tag ${r.entropy > 7.9 ? 'ok' : 'bad'}">${r.entropy > 7.9 ? 'ok' : 'faible'}</span></td></tr></table></div>
              <div class="card"><h3>À l'œil</h3><p class="hint">Les 16 384 premiers bits en carré. Du vrai hasard ressemble à de la neige sans motif.</p><div id="ht-cv"></div></div></div>`;
            cv.className = 'stcv'; cv.style.width = '100%'; cv.style.maxWidth = '320px'; H.$('#ht-cv', b).appendChild(cv);
            H.setResult('Test d\'aléa : ' + (k === 'colle' ? 'données collées' : SOURCES[k][0]), r.out.map(x => `${x[0]} : ${x[1]} (p=${x[2] === null ? 'n/a' : x[2].toFixed(4)})`).join('\n') + `\nEntropie ${r.entropy.toFixed(3)}`);
            H.$('#ht-out', b).querySelector('.card').appendChild(H.askBtn(() => 'Explique ces résultats de tests d\'aléa'));
          };
          H.$('#ht-go', b).onclick = run; run();
        }},
      ]);
    },
    password, passphrase, tests, MOTS,
    kb: [
      [['aleatoire','aléatoire','hasard','random'], 'Pour tout ce qui touche à la sécurité (mots de passe, jetons, clés), utilise un générateur cryptographique : crypto.getRandomValues en JavaScript, secrets en Python, /dev/urandom sous Linux. Math.random et random.random sont prévisibles.'],
      [['phrase de passe','passphrase','diceware'], 'Méthode Diceware : tirer des mots au hasard dans une liste (à l\'origine avec des dés). 6 mots tirés parmi 7 776 donnent 77 bits, plus qu\'un mot de passe de 12 caractères aléatoires, et ça se retient.'],
      [['entropie','bits'], 'L\'entropie d\'un secret aléatoire = log2(nombre de possibilités). 40 bits se cassent en minutes sur un hachage rapide, 60 en quelques années, 80 et plus résistent à tout attaquant réaliste.'],
      [['nist','test','p-valeur'], 'La batterie NIST SP 800-22 teste des propriétés statistiques (équilibre des bits, longueur des suites, répartition…). Une p-valeur sous 0,01 signale un défaut. Mais passer ces tests ne prouve pas qu\'un générateur est imprévisible pour un attaquant.'],
      [['graine','seed','previsible','prévisible'], 'Un générateur initialisé avec l\'heure, le PID ou un compteur est prévisible : l\'attaquant n\'a qu\'à essayer les graines possibles. C\'est arrivé à de vrais portefeuilles de cryptomonnaie et à des jetons de réinitialisation de mot de passe.'],
    ],
  });
})();
