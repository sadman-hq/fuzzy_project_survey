/**
 * Human Reference Survey: Vague Scalar Words — response endpoint (schema 2.0).
 * Bind this script to the destination Google Sheet and deploy it as a web app.
 * Each vague-word row now has ONE chosen range (radio button), not a list.
 */
const TAB_NAME = 'Responses';
const UP   = ['101–102','103–105','106–112','113–125','126–150','151–175','176–200','201–300','301–500'];
const DOWN = ['98–99','95–97','88–94','75–87','50–74','25–49','1–24'];
const POLICY = ['Choose a sensible amount and do it','Ask me how much first','Depends on the situation'];
const ENGLISH = ['Native','Fluent','Intermediate','Basic'];
const BACKGROUND = ['Engineering/CS','Science','Business','Arts & Humanities','Other'];

// q2_0..q2_2 = slightly / plain / much, for each question Q2–Q9
const ANSWER_KEYS = [];
for (let q = 2; q <= 9; q++) for (let j = 0; j < 3; j++) ANSWER_KEYS.push(`q${q}_${j}`);

const HEADERS = ['receivedAt','submissionId','schemaVersion','submittedAt','consent',
  ...ANSWER_KEYS, 'attentionAnswer','attentionPassed','policy','english','background','comments','displayOrder'];

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents || e.postData.contents.length > 30000) throw Error('Invalid request');
    const p = JSON.parse(e.postData.contents);
    if (p.schemaVersion !== '2.0' || !/^[0-9a-f-]{36}$/i.test(p.submissionId || '')) throw Error('Invalid metadata');
    const a = p.answers;
    if (!a || a.consent !== true) throw Error('Missing consent');

    for (const k of ANSWER_KEYS) {
      const q = Number(k.slice(1, k.indexOf('_')));
      if (!(q <= 5 ? UP : DOWN).includes(a[k])) throw Error('Invalid answer ' + k);
    }
    if (!UP.includes(a.q2_check)) throw Error('Invalid attention answer');
    if (!POLICY.includes(a.policy)) throw Error('Invalid policy');
    if (!ENGLISH.includes(a.english)) throw Error('Invalid english level');
    if (!BACKGROUND.includes(a.background)) throw Error('Invalid background');
    const comments = typeof a.comments === 'string' ? a.comments : '';
    if (comments.length > 2000) throw Error('Comment too long');

    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(TAB_NAME) || ss.insertSheet(TAB_NAME);
      if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
      const ids = sheet.getLastRow() > 1 ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues().flat() : [];
      if (ids.includes(p.submissionId)) return ContentService.createTextOutput('duplicate');

      // Prevent spreadsheet formula injection in free text
      const safe = v => (typeof v === 'string' && /^[=+@\-\t\r]/.test(v)) ? "'" + v : v;
      const row = [new Date(), p.submissionId, p.schemaVersion, String(p.submittedAt || ''), true,
        ...ANSWER_KEYS.map(k => a[k]),
        a.q2_check, a.q2_check === '103–105', a.policy, a.english, a.background, comments,
        JSON.stringify(p.displayOrder || {}).slice(0, 2000)].map(safe);
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error: ' + err.message);
  }
}
