/**
 * Hangar 51 — Le Foyer : messages enregistrés dans une feuille Google Sheets
 * et notification par e-mail au propriétaire du hangar.
 *
 * Installation (5 minutes) :
 *  1. Ouvre la feuille « Hangar 51 — Foyer (messages) » dans Google Drive.
 *  2. Menu Extensions → Apps Script. Efface le contenu, colle ce fichier, enregistre.
 *  3. Bouton « Déployer » → « Nouveau déploiement » → type « Application Web ».
 *       Exécuter en tant que : Moi
 *       Qui a accès : Tout le monde
 *  4. Clique « Déployer », puis « Autoriser l'accès » (Google demande ta permission
 *     d'écrire dans la feuille et d'envoyer des e-mails en ton nom).
 *  5. Copie l'« URL de l'application Web » (elle finit par /exec) et colle-la dans
 *     js/config.js du site (foyerUrl), ou donne-la à Claude.
 *
 * Modération : pour cacher un message, coche la case de la colonne « Masqué ».
 *
 * Mise à jour (version 2 : réactions et classement) : colle ce fichier à la place de
 * l'ancien, enregistre, puis « Déployer » → « Gérer les déploiements » → crayon ✏️ →
 * Version : « Nouvelle version » → « Déployer ». L'URL /exec ne change pas.
 */

const FEUILLE = 'Messages';
const NOTIFIER = true;               // e-mail à chaque nouveau message
const MAX_MESSAGES_PAR_HEURE = 30;   // limite globale contre le spam
const VERSION = 2;
const REACTIONS = ['👍', '🔥', '😂', '❤️'];
const CLASSEMENT = 'Classement';

function feuille_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(FEUILLE);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(FEUILLE);
  }
  if (sh.getLastRow() === 0) sh.appendRow(['Date', 'Pseudo', 'Message', 'Humeur', 'Masqué']);
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Une cellule qui commence par = + - @ serait interprétée comme une formule : on la neutralise.
function propre_(s, max) {
  s = String(s || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function classement_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CLASSEMENT);
  if (!sh) { sh = ss.insertSheet(CLASSEMENT); sh.appendRow(['Client', 'Pseudo', 'Grade', 'XP', 'Colis', 'Arcade', 'Réparations', 'Intrus', 'Capsules', 'Mis à jour', 'Masqué']); }
  return sh;
}

function doGet(e) {
  if (e && e.parameter && e.parameter.quoi === 'classement') {
    const rows = classement_().getDataRange().getValues().slice(1).filter(r => r[10] !== true);
    const joueurs = rows.map(r => ({ pseudo: String(r[1]).replace(/^'/, ''), grade: String(r[2]), xp: +r[3] || 0, colis: +r[4] || 0, arcade: +r[5] || 0, reparations: +r[6] || 0, intrus: +r[7] || 0, capsules: +r[8] || 0, date: r[9] instanceof Date ? r[9].toISOString() : '' }));
    return json_({ ok: true, version: VERSION, joueurs: joueurs });
  }
  const sh = feuille_(), rows = sh.getDataRange().getValues();
  const messages = rows.map((r, i) => [r, i + 1]).slice(1)
    .filter(([r]) => r[4] !== true && String(r[4]).toLowerCase() !== 'oui')
    .slice(-100)
    .map(([r, ligne]) => ({ id: ligne, date: r[0] instanceof Date ? r[0].toISOString() : String(r[0]), pseudo: String(r[1]).replace(/^'/, ''), message: String(r[2]).replace(/^'/, ''), humeur: String(r[3]), reactions: Object.fromEntries(REACTIONS.map((x, k) => [x, +r[5 + k] || 0])) }));
  return json_({ ok: true, version: VERSION, messages: messages });
}

function reaction_(d) {
  const ligne = Math.floor(+d.id), k = REACTIONS.indexOf(d.emoji), client = String(d.client || '').slice(0, 40);
  if (!(ligne >= 2) || k < 0 || !client) return json_({ ok: false, erreur: 'Réaction invalide' });
  const cache = CacheService.getScriptCache(), cle = 'r' + ligne + k + client;
  if (cache.get(cle)) return json_({ ok: true, deja: true });
  cache.put(cle, '1', 21600);
  const sh = feuille_(); if (ligne > sh.getLastRow()) return json_({ ok: false, erreur: 'Message introuvable' });
  if (sh.getRange(1, 6).getValue() === '') sh.getRange(1, 6, 1, 4).setValues([REACTIONS]);
  const c = sh.getRange(ligne, 6 + k); c.setValue((+c.getValue() || 0) + 1);
  return json_({ ok: true });
}

function score_(d) {
  const client = String(d.client || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40), pseudo = propre_(d.pseudo, 22);
  if (!client || !pseudo) return json_({ ok: false, erreur: 'Il faut un pseudo' });
  const n = (x, max) => Math.max(0, Math.min(max, Math.floor(+x || 0)));
  const ligne = [client, pseudo, propre_(d.grade, 24), n(d.xp, 100000), n(d.colis, 100000), n(d.arcade, 1000), n(d.reparations, 10000), n(d.intrus, 10000), n(d.capsules, 10000), new Date()];
  const sh = classement_(), ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(r => String(r[0]));
  const i = ids.indexOf(client);
  if (i > 0) sh.getRange(i + 1, 1, 1, 10).setValues([ligne]);
  else { sh.appendRow(ligne.concat([false])); sh.getRange(sh.getLastRow(), 11).insertCheckboxes(); }
  return json_({ ok: true });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let d = {};
    try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, erreur: 'Données illisibles' }); }
    if (d.site) return json_({ ok: true });            // champ piège rempli par un robot : on ignore sans le dire
    if (d.type === 'reaction') return reaction_(d);
    if (d.type === 'score') return score_(d);
    const pseudo = propre_(d.pseudo, 30), message = propre_(d.message, 500), humeur = propre_(d.humeur, 4);
    if (!pseudo || !message) return json_({ ok: false, erreur: 'Il faut un pseudo et un message' });
    const cache = CacheService.getScriptCache(), n = Number(cache.get('compteur') || 0);
    if (n >= MAX_MESSAGES_PAR_HEURE) return json_({ ok: false, erreur: 'Le Foyer est plein pour le moment, réessaie dans une heure' });
    cache.put('compteur', String(n + 1), 3600);
    const sh = feuille_();
    sh.appendRow([new Date(), pseudo, message, humeur, false]);
    sh.getRange(sh.getLastRow(), 5).insertCheckboxes();
    if (NOTIFIER) {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: '[Hangar 51] Nouveau message au Foyer de ' + pseudo.replace(/^'/, ''),
        body: pseudo.replace(/^'/, '') + ' ' + (humeur || '') + ' a laissé un message au Foyer du Hangar 51 :\n\n' + message.replace(/^'/, '') +
          '\n\n— \nPour cacher ce message, coche la colonne « Masqué » : ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      });
    }
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
