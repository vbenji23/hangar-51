// Le pneumatique : chaque jour, trois capsules arrivent par le tube avec un message codé à déchiffrer
(() => {
  const KEY = 'h51-pneumatique';
  const load = () => { try { return { faits: {}, types: [], bonus: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { faits: {}, types: [], bonus: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const MESSAGES = [
    'le cafe est pret au quartier general', 'rendez vous au quai a midi', 'le chat dort sur le serveur', 'changez vos mots de passe', 'la cle est sous le paillasson',
    'ne branchez jamais une cle trouvee', 'le directeur aime les croissants', 'sauvegarde faite cette nuit', 'le robot aspirateur est perdu', 'mot de passe trop court',
    'alerte au sous sol', 'le camion arrive en avance', 'activez la double authentification', 'la radio passe du synthwave', 'bravo agent du hangar',
  ];
  const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
  const cesar = (t, n) => t.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + n + 26) % 26 + 97));
  const CODES = [
    ['cesar', 'César', t => { const n = 3 + (t.length % 7); return [cesar(t, n), `Chaque lettre est décalée dans l'alphabet. Essaie les décalages de 1 à 25 : l'outil César de la salle crypto le fait pour toi.`]; }, 'crypto'],
    ['rot13', 'ROT13', t => [cesar(t, 13), 'Un César très connu : décalage de 13. L\'appliquer deux fois rend le texte d\'origine.'], 'crypto'],
    ['base64', 'Base64', t => [btoa(t), 'Lettres, chiffres, + et /, parfois terminé par = : c\'est du Base64. Le labo de chimie sait le décoder.'], 'chimie'],
    ['hex', 'Hexadécimal', t => [[...t].map(c => c.charCodeAt(0).toString(16)).join(' '), 'Des paires de chiffres de 0 à f : chaque paire est un code ASCII en hexadécimal (61 = a).'], 'chimie'],
    ['binaire', 'Binaire', t => [[...t].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' '), 'Des groupes de 8 bits : chaque octet est le code ASCII d\'une lettre (01100001 = a).'], 'chimie'],
    ['morse', 'Morse', t => [t.split(' ').map(m => [...m].map(c => MORSE[c] || '').join(' ')).join(' / '), 'Points et traits, / entre les mots : du morse. E = ., T = -, A = .-, S = ..., O = ---'], null],
    ['inverse', 'Texte à l\'envers', t => [[...t].reverse().join(''), 'Rien de chiffré : le message est simplement écrit de droite à gauche.'], null],
    ['atbash', 'Atbash', t => [t.replace(/[a-z]/g, c => String.fromCharCode(219 - c.charCodeAt(0))), 'L\'alphabet est retourné : a devient z, b devient y, c devient x…'], null],
  ];
  const jour = () => { const d = new Date(); return d.toISOString().slice(0, 10); };
  function capsules() {
    const j = jour(), seed = [...j].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    return [0, 1, 2].map(k => { const m = MESSAGES[(seed + k * 5) % MESSAGES.length], c = CODES[(seed >> (k * 3)) % CODES.length], [code, aide] = c[2](m); return { id: `${j}#${k}`, msg: m, type: c[0], nom: c[1], code, aide, salle: c[3] }; });
  }
  H.view('pneumatique', {
    title: 'Le pneumatique', icon: 'pneumatique', sub: 'Trois messages codés par jour', zone: 'Annexes',
    render(v) {
      const s = load(), caps = capsules();
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Le pneumatique</h1><p>Dans un vieux tube en laiton, des capsules arrivent avec un sifflement : des messages internes du hangar, codés pour que personne ne les lise en route. Chaque jour, trois capsules. Décode-les : chacune rapporte 10 € pour la boutique.</p></div>${H.banner('pneumatique', '#56ccf2')}</div>
        <div class="stats"><div class="stat"><b>${caps.filter(c => s.faits[c.id]).length}/3</b><span>capsules du jour</span></div><div class="stat"><b>${Object.keys(s.faits).length}</b><span>messages décodés</span></div><div class="stat"><b>${s.types.length}/${CODES.length}</b><span>types de codes maîtrisés</span></div></div>
        <div class="pn-tube" aria-hidden="true"><i></i></div>
        <div class="pn-caps">${caps.map((c, i) => `<div class="card pn-cap ${s.faits[c.id] ? 'ok' : ''}" data-c="${i}"><div class="pn-tete"><span>🧪 Capsule n° ${i + 1}</span><span class="tag">${s.faits[c.id] ? c.nom : 'code inconnu'}</span></div><pre class="pn-code"></pre>${s.faits[c.id] ? `<p class="pn-clair">✔ « ${c.msg} »</p>` : `<div class="row"><input class="pn-rep" placeholder="Message décodé"><button class="btn primary pn-go">Valider</button><button class="btn pn-aide">💡 Indice</button></div><div class="pn-fb"></div>`}</div>`).join('')}</div>
        <p class="hint">Reviens demain pour trois nouvelles capsules. Les outils de décodage sont dans la salle crypto (César, ROT13) et le labo de chimie (Base64, hexadécimal, binaire).</p>`;
      H.$$('.pn-cap', v).forEach(el => {
        const c = caps[+el.dataset.c]; el.querySelector('.pn-code').textContent = c.code;
        const go = el.querySelector('.pn-go'); if (!go) return;
        const fb = el.querySelector('.pn-fb'), inp = el.querySelector('.pn-rep');
        const valider = () => {
          if (norm(inp.value) === norm(c.msg)) {
            const s2 = load(); s2.faits[c.id] = Date.now(); s2.bonus += 10; if (!s2.types.includes(c.type)) s2.types.push(c.type); save(s2);
            H.journal?.log('pneumatique', `Capsule décodée (${c.nom}) : « ${c.msg} »`); H.journal?.earn('decodeur'); if (s2.types.length >= CODES.length) H.journal?.earn('polyglotte');
            H.ambiance?.sound?.chime?.(); H.rerender();
          } else { fb.className = 'pn-fb rp-bulle rpb-faute'; fb.textContent = '✘ Ce n\'est pas ça. Vérifie le type de codage avec l\'indice.'; }
        };
        go.onclick = valider; inp.onkeydown = e => { if (e.key === 'Enter') valider(); };
        el.querySelector('.pn-aide').onclick = () => { fb.className = 'pn-fb rp-bulle rpb-info'; fb.innerHTML = ''; fb.append(`${c.nom} : ${c.aide} `); if (c.salle) { const a = document.createElement('a'); a.href = '#' + c.salle; a.textContent = 'Ouvrir l\'outil →'; fb.append(a); } };
      });
    },
  });
  H.pneumatique = { capsules, bonus: () => load().bonus, dispo: () => capsules().filter(c => !load().faits[c.id]).length };
})();
