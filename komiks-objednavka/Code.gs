/**
 * KOMIKS – objednávkový formulář (Google Apps Script web app, zdarma)
 * Po odeslání: fotky -> Google Disk, řádek -> Google Tabulka, e-mail -> tvůj Gmail,
 * zákazníkovi se zobrazí QR platba (SPAYD) s variabilním symbolem.
 */

var CONFIG = {
  IBAN: 'CZ7103000000000276585580',          // ČSOB 276585580/0300
  ACCOUNT_LABEL: '276585580/0300',
  PAYEE: 'MujVobchudek s.r.o.',
  OWNER_EMAIL: '',                           // prázdné = e-mail účtu, pod kterým skript běží
  ROOT_FOLDER: 'KOMIKS objednávky',
  SHEET_NAME: 'KOMIKS objednávky',
  VS_PREFIX: '26',                           // VS = 26 + pořadí (260001, 260002, ...)
  SEND_CUSTOMER_EMAIL: false,                // true = zákazník dostane potvrzení s platebními údaji z tvého Gmailu
  MAX_FILES: 5
};

// Ceny drží server – zákazník je nemůže změnit v prohlížeči.
var PRODUCTS = {
  normal: { name: 'Normal – digitální komiks, 20 stran', price: 490 },
  max:    { name: 'Max – digitální komiks, 30 stran',    price: 790 },
  deluxe: { name: 'Deluxe',                               price: 1490 }
};
var DELUXE_VARIANTS = {
  print: 'tištěný A5 manga komiks',
  film:  'anime film 3–4 min podle komiksu'
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Objednej komiks | Daruj komiks')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function submitOrder(d) {
  // --- validace ---
  var p = PRODUCTS[d.product];
  if (!p) throw new Error('Vyber prosím balíček.');
  if (!d.name || !d.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) throw new Error('Vyplň jméno a platný e-mail.');
  if (!d.files || !d.files.length) throw new Error('Přilož aspoň jednu fotku.');
  if (d.files.length > CONFIG.MAX_FILES) throw new Error('Maximálně ' + CONFIG.MAX_FILES + ' fotek.');
  if (!d.consent) throw new Error('Potvrď prosím souhlas.');
  var variant = '';
  if (d.product === 'deluxe') {
    variant = DELUXE_VARIANTS[d.variant];
    if (!variant) throw new Error('U Deluxe vyber komiks nebo film.');
    if (d.variant === 'print' && !d.address) throw new Error('Vyplň doručovací adresu pro tištěný komiks.');
  }

  // --- pořadové číslo / VS (zámek proti souběhu) ---
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var props = PropertiesService.getScriptProperties();
  var n = Number(props.getProperty('counter') || 0) + 1;
  props.setProperty('counter', String(n));
  lock.releaseLock();
  var vs = CONFIG.VS_PREFIX + ('0000' + n).slice(-4);

  var productLabel = p.name + (variant ? ' – ' + variant : '');
  var amount = p.price;
  var spayd = buildSpayd(amount, vs);

  // --- fotky na Disk ---
  var root = getOrCreateFolder_(CONFIG.ROOT_FOLDER);
  var folder = root.createFolder(vs + ' – ' + d.name);
  var blobs = [];
  d.files.forEach(function (f, i) {
    var blob = Utilities.newBlob(Utilities.base64Decode(f.b64), f.type || 'image/jpeg',
      (i + 1) + '_' + (f.name || 'foto.jpg'));
    folder.createFile(blob);
    blobs.push(blob);
  });

  // --- tabulka přehledu ---
  var sheet = getSheet_();
  sheet.appendRow([new Date(), vs, 'čeká na platbu', amount, productLabel, d.name, d.email, d.phone || '',
    d.hero || '', d.scenarioMode === 'own' ? (d.scenario || '') : 'Vymysli sám', d.note || '',
    d.address || '', folder.getUrl()]);

  // --- e-mail tobě ---
  var owner = CONFIG.OWNER_EMAIL || Session.getEffectiveUser().getEmail();
  var rows = [
    ['Variabilní symbol', vs], ['Částka', amount + ' Kč'], ['Balíček', productLabel],
    ['Jméno', d.name], ['E-mail', d.email], ['Telefon', d.phone || '–'],
    ['Hrdina / pro koho', d.hero || '–'],
    ['Příběh', d.scenarioMode === 'own' ? (d.scenario || '–') : 'Vymysli sám'],
    ['Poznámka', d.note || '–'], ['Doručovací adresa', d.address || '–'],
    ['Fotky na Disku', '<a href="' + folder.getUrl() + '">' + folder.getName() + '</a>']
  ];
  var html = '<h2 style="font-family:Arial">Nová objednávka komiksu #' + vs + '</h2>' +
    '<p style="font-family:Arial;color:#b00">Stav: čeká na platbu ' + amount + ' Kč, VS ' + vs +
    '. Spáruj podle VS ve výpisu ČSOB.</p><table style="font-family:Arial;border-collapse:collapse">' +
    rows.map(function (r) {
      return '<tr><td style="padding:4px 12px 4px 0;color:#555;vertical-align:top">' + r[0] +
        '</td><td style="padding:4px 0">' + (r[0] === 'Fotky na Disku' ? r[1] : esc_(r[1])) + '</td></tr>';
    }).join('') + '</table>';
  MailApp.sendEmail({
    to: owner,
    replyTo: d.email,
    subject: 'KOMIKS objednávka #' + vs + ' – ' + d.name + ' – ' + amount + ' Kč',
    htmlBody: html,
    attachments: blobs
  });

  // --- volitelně potvrzení zákazníkovi ---
  if (CONFIG.SEND_CUSTOMER_EMAIL) {
    MailApp.sendEmail({
      to: d.email,
      subject: 'Tvoje objednávka komiksu #' + vs,
      htmlBody: '<p style="font-family:Arial">Díky za objednávku, ' + esc_(d.name) + '!</p>' +
        '<p style="font-family:Arial">Balíček: ' + esc_(productLabel) + '<br>Částka: <b>' + amount +
        ' Kč</b><br>Účet: <b>' + CONFIG.ACCOUNT_LABEL + '</b><br>Variabilní symbol: <b>' + vs + '</b></p>' +
        '<p style="font-family:Arial">Jakmile platba dorazí, pustím se do tvého komiksu a ozvu se ti e-mailem.</p>'
    });
  }

  return { vs: vs, amount: amount, spayd: spayd, product: productLabel,
    account: CONFIG.ACCOUNT_LABEL, iban: CONFIG.IBAN };
}

function buildSpayd(amount, vs) {
  return 'SPD*1.0*ACC:' + CONFIG.IBAN + '*AM:' + amount.toFixed(2) + '*CC:CZK*X-VS:' + vs +
    '*MSG:KOMIKS ' + vs + '*RN:' + CONFIG.PAYEE.replace(/\*/g, '');
}

function getOrCreateFolder_(name) {
  var it = DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : DriveApp.createFolder(name);
}

function getSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('sheetId');
  if (id) { try { return SpreadsheetApp.openById(id).getSheets()[0]; } catch (e) {} }
  var ss = SpreadsheetApp.create(CONFIG.SHEET_NAME);
  var sh = ss.getSheets()[0];
  sh.appendRow(['Čas', 'VS', 'Stav', 'Částka', 'Balíček', 'Jméno', 'E-mail', 'Telefon',
    'Hrdina', 'Příběh', 'Poznámka', 'Adresa', 'Fotky']);
  sh.setFrozenRows(1);
  props.setProperty('sheetId', ss.getId());
  return sh;
}

function esc_(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  }).replace(/\n/g, '<br>');
}

/** Spusť jednou ručně v editoru: vyžádá oprávnění (Gmail, Disk, Tabulky) a založí tabulku. */
function setup() {
  getSheet_();
  getOrCreateFolder_(CONFIG.ROOT_FOLDER);
  Logger.log('Hotovo. Tabulka: ' + SpreadsheetApp.openById(
    PropertiesService.getScriptProperties().getProperty('sheetId')).getUrl());
}
