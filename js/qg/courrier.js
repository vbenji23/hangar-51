// La boîte aux lettres du hangar : chaque jour, une lettre d'un habitant du hangar.
// L'ouvrir rapporte 5 € ; les lettres lues se rangent dans un classeur.
(() => {
  const KEY = 'h51-courrier';
  const load = () => { try { return { lues: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { lues: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // [expéditeur, emoji, objet, texte, lien vers un lieu]
  const LETTRES = [
    ['Gégé, de la boutique', '🛍️', 'Arrivage !', 'Salut l\'agent ! Je viens de recevoir des caisses mystère toutes neuves. Entre nous, j\'ai vu passer une soucoupe dorée dans le lot… Passe me voir, je te fais un prix. Enfin, le même prix que d\'habitude.', 'boutique'],
    ['Le directeur', '🗝️', 'Note de service', 'Rappel à tout le personnel : les mots de passe ne s\'écrivent PAS sur des post-it collés sous le clavier. J\'en ai trouvé trois ce matin. Dont le mien. Merci de votre compréhension.', 'directeur'],
    ['Le chat du hangar', '🐈‍⬛', 'Miaou', 'Miaou. Miaou miaou. Le serveur 3 du data center est chaud, c\'est parfait pour dormir. Ne le réparez pas trop vite. Miaou.', 'datacenter'],
    ['Atlas', '◉', 'Bonjour de la part d\'Atlas', 'Bonjour ! Petit conseil du jour : quand un message crée de l\'urgence (« ton compte sera supprimé dans 1 heure »), c\'est justement le moment de ralentir. Je suis à ton poste si tu as des questions.', null],
    ['Le chauffeur du camion H51', '🚚', 'Livraison de 14 h', 'Coucou ! Je repasse au quai toutes les 30 minutes avec des colis. Fais attention, il paraît que certains sont piégés : vérifie l\'expéditeur et les étiquettes avant de les distribuer !', 'quai'],
    ['La responsable du SOC', '🛡️', 'Exercice de détection', 'Cette semaine, on s\'entraîne à lire les journaux. Retiens deux codes Windows : 4624, une connexion réussie ; 4625, un échec. Vingt échecs d\'affilée puis une réussite ? Ça sent la force brute.', 'soc'],
    ['Le robot aspirateur', '🤖', 'BIP BIP', 'BIP. J\'AI TROUVÉ UNE CLÉ USB SOUS LE BUREAU 4. JE NE L\'AI PAS BRANCHÉE. JE SUIS UN ROBOT RESPONSABLE. BIP. ELLE EST AU POINT DE COLLECTE.', 'recyclage'],
    ['Le jardinier de la serre', '🌱', 'Des nouvelles du toit', 'Les tournesols poussent bien, mais n\'oublie pas de les arroser ! Une plante assoiffée arrête de pousser. Quand il pleut pour de vrai dehors, je n\'ai rien à faire : la serre s\'arrose toute seule.', 'serre'],
    ['L\'électricien du sous-sol', '⚡', 'Le groupe électrogène', 'Test mensuel du groupe électrogène réussi. Rappel : un onduleur protège les serveurs pendant les quelques secondes où le groupe démarre. Sans lui, coupure franche et données corrompues.', 'groupe'],
    ['Le technicien réseau', '🔌', 'Baie de brassage', 'Quelqu\'un a branché une caméra dans le VLAN de l\'administration. Une caméra ! Si tu as cinq minutes, viens m\'aider à remettre de l\'ordre dans la baie.', 'brassage'],
    ['Le facteur', '📮', 'Lettre recommandée', 'Bonjour, je n\'ai trouvé personne à l\'accueil. Je vous laisse ce mot : le colis « URGENT — FACTURE IMPAYÉE.zip » n\'a pas d\'expéditeur. À votre place, je ne l\'ouvrirais pas.', 'courrier'],
    ['L\'archiviste', '🗄️', 'Règle 3-2-1', 'Trois copies, deux supports, une hors site. Je le répète tous les jours et personne ne m\'écoute. Sauf toi, j\'espère.', 'archives'],
    ['La cheffe d\'atelier', '🪛', 'Pâte thermique', 'Un PC qui chauffe et qui ralentit ? Avant de changer le processeur, nettoie le ventilateur et refais la pâte thermique. Neuf fois sur dix, c\'est ça. Il y a un ticket au comptoir de l\'atelier réparation.', 'reparation'],
    ['Le pilote du drone', '🚁', 'Mon drone', 'Mon drone de livraison fait des passages au-dessus du hangar. Si tu l\'attrapes, garde la pièce, c\'est pour toi. Mais rends-moi le colis !', null],
    ['La borne quiz', '🧠', 'Question bonus', 'Question bonus, sans récompense : quel est le port par défaut de HTTPS ? Réponse : 443. Les vraies questions du jour t\'attendent à la borne.', 'quiz'],
    ['L\'agent de sécurité', '🚨', 'Ronde de nuit', 'Cette nuit, un badge a été utilisé à 3 h 12 dans un couloir où son propriétaire ne va jamais. Si l\'alarme sonne au PC Sécurité, compare les horaires et les lieux : c\'est là que se cache l\'intrus.', 'securite'],
    ['La cuisinière de la cafétéria', '☕', 'Menu du jour', 'Aujourd\'hui : gratin de câbles (blague), quiche aux poireaux (vrai). Et toujours le café à volonté. La borne d\'arcade est réparée, venez battre le record !', 'cafeteria'],
    ['Un ancien stagiaire', '🎓', 'Merci le hangar', 'J\'ai commencé ici comme stagiaire, à trier les colis. Aujourd\'hui je suis analyste SOC. Mon conseil : touche à tout, salle par salle. C\'est comme ça qu\'on apprend.', 'quetes'],
    ['Le service informatique', '💻', 'Mises à jour', 'Les mises à jour de sécurité seront installées ce soir. Merci de ne pas les repousser « à plus tard » pour la quinzième fois. Une faille corrigée ne sert à rien si le correctif n\'est pas installé.', null],
    ['Le gardien du toit', '🔭', 'Le ciel de ce soir', 'Si le ciel est dégagé cette nuit, monte au toit : avec un peu de chance, tu verras une étoile filante au-dessus de la piste.', 'toit'],
  ];
  const lettreDuJour = (j = jour()) => LETTRES[[...('lettre' + j)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 9) % LETTRES.length];
  const carte = (l, ouverte) => `<div class="cr-lettre ${ouverte ? 'ouverte' : ''}"><div class="cr-tete"><span class="cr-av">${l[1]}</span><div><b>${H.esc(l[0])}</b><br><span class="hint" style="margin:0">Objet : ${H.esc(l[2])}</span></div></div><p>${H.esc(l[3])}</p>${l[4] ? `<a class="btn" href="#${l[4]}">Y aller →</a>` : ''}</div>`;

  H.view('boiteauxlettres', {
    title: 'La boîte aux lettres', icon: 'boiteauxlettres', sub: 'Une lettre par jour', zone: 'Annexes',
    render(v) {
      const s = load(), j = jour(), l = lettreDuJour(), lue = !!s.lues[j];
      const classeur = Object.keys(s.lues).sort().reverse().filter(d => d !== j).slice(0, 12);
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>La boîte aux lettres</h1><p>Chaque matin, le facteur dépose une lettre d'un habitant du hangar : le directeur, Gégé, le chat (oui, le chat)… Ouvre-la pour 5 € et un conseil.</p></div>${H.banner('boiteauxlettres', '#56ccf2')}</div>
        <div class="cr-zone">${lue ? carte(l, true) : `<button class="cr-boite" data-ouvrir aria-label="Ouvrir la lettre du jour"><span class="cr-enveloppe">✉️</span><span class="cr-drapeau">🚩</span><b>1 nouvelle lettre</b><small>de ${H.esc(l[0])}</small></button>`}</div>
        <div class="card"><h3>🗂️ Le classeur (${Object.keys(s.lues).length} lettre${Object.keys(s.lues).length > 1 ? 's' : ''} lue${Object.keys(s.lues).length > 1 ? 's' : ''})</h3>${classeur.length ? `<div class="cr-classeur">${classeur.map(d => { const x = lettreDuJour(d); return `<details><summary>${x[1]} <b>${H.esc(x[2])}</b> <span class="hint" style="margin:0">· ${H.esc(x[0])} · ${d.split('-').reverse().join('/')}</span></summary><p>${H.esc(x[3])}</p></details>`; }).join('')}</div>` : '<p class="hint">Les lettres des jours passés apparaîtront ici.</p>'}</div>`;
      H.$('[data-ouvrir]', v)?.addEventListener('click', e => {
        const b = e.currentTarget; b.classList.add('ouvre');
        setTimeout(() => {
          const s2 = load(); if (!s2.lues[j]) { s2.lues[j] = Date.now(); s2.gains += 5; save(s2); }
          H.journal?.log('courrier', `Lettre de ${l[0]} : « ${l[2]} »`); H.journal?.earn('lettre-ouverte'); if (Object.keys(s2.lues).length >= 7) H.journal?.earn('correspondant');
          H.ambiance?.sound?.chime?.(); H.rerender();
        }, 600);
      });
    },
  });
  H.courrier = { gains: () => load().gains, nouvelle: () => !load().lues[jour()], lettreDuJour };
})();
