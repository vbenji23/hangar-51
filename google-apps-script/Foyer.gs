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
 */

const FEUILLE = 'Messages';
const NOTIFIER = true;               // e-mail à chaque nouveau message
const MAX_MESSAGES_PAR_HEURE = 30;   // limite globale contre le spam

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

function doGet() {
  const rows = feuille_().getDataRange().getValues().slice(1);
  const messages = rows
    .filter(r => r[4] !== true && String(r[4]).toLowerCase() !== 'oui')
    .slice(-100)
    .map(r => ({ date: r[0] instanceof Date ? r[0].toISOString() : String(r[0]), pseudo: String(r[1]).replace(/^'/, ''), message: String(r[2]).replace(/^'/, ''), humeur: String(r[3]) }));
  return json_({ ok: true, messages: messages });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let d = {};
    try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, erreur: 'Données illisibles' }); }
    if (d.site) return json_({ ok: true });            // champ piège rempli par un robot : on ignore sans le dire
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
