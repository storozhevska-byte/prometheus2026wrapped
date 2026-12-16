/**
 * Prometheus 2026 Wrapped — приймач відповідей для GitHub-версії гри.
 *
 * 1. script.google.com → «Новий проєкт» → видаліть усе й вставте цей код.
 * 2. Оберіть функцію setup → «Запустити» → дозвольте доступ.
 *    У журналі зʼявиться посилання на таблицю з відповідями.
 * 3. «Ввести в дію» → «Нове розгортання» → тип «Веб-застосунок»:
 *    Виконувати від імені: «Я»; Хто має доступ: «Усі».
 * 4. Скопіюйте URL веб-застосунку (закінчується на /exec)
 *    і вставте його в index.html у рядок const ENDPOINT='...'.
 */

const COLS = ['v', 'src', 'word', 'emoji', 'meetings', 'coffee', 'phrase', 'skill',
  'courses', 'sound', 'score', 'qz_age', 'thanks', 'wish'];
const DEADLINE = new Date('2026-12-24T00:00:00+02:00');

function setup() {
  const ss = SpreadsheetApp.create('Prometheus 2026 Wrapped — відповіді (GitHub)');
  const sh = ss.getSheets()[0];
  sh.setName('responses');
  sh.appendRow(COLS);
  sh.setFrozenRows(1);
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  Logger.log('Таблиця з відповідями: ' + ss.getUrl());
}

function doPost(e) {
  if (new Date() >= DEADLINE) return reply_('closed');
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return reply_('bad'); }
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) return reply_('not set up');

  // Без часу відповіді — щоб зберегти анонімність.
  const row = COLS.map(k => clean_(data[k]));
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    SpreadsheetApp.openById(id).getSheetByName('responses').appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return reply_('ok');
}

function doGet() { return reply_('Prometheus 2026 Wrapped: приймач відповідей працює'); }

function clean_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  let s = String(v).slice(0, 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // щоб текст не став формулою
  return s;
}

function reply_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT);
}
