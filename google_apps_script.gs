/**
 * Anime Con Merch Preorder — Tally Webhook -> Formatted Google Sheet
 *
 * Setup:
 * 1. Create a Google Sheet -> Extensions -> Apps Script -> paste this file -> Save.
 * 2. Run `setupSheet()` once and authorize Google Sheets + Google Drive + UrlFetch permissions.
 * 3. (Optional) Run `testWithSampleOrder()` to preview a sample row with an embedded receipt image.
 * 4. Click Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 * 5. Copy the Web App URL (https://script.google.com/macros/s/.../exec) and register it on Tally form M1AVrX.
 */

const ORDERS_SHEET = 'Orders';
const LOOKUP_SHEET = 'Booth Lookup';
const RECEIPTS_FOLDER_NAME = 'Anime Con Preorder Receipts';

const TSHIRT_PRICE = 40;
const MAX_SHIRT_SLOTS = 4;

const PRODUCT_CATALOG = [
  // Current catalog items
  { label: 'Haru Badge Chibi', shortName: 'Haru Badge Chibi', price: 8 },
  { label: 'Natsu Badge Chibi', shortName: 'Natsu Badge Chibi', price: 8 },
  { label: 'Aki Badge Chibi', shortName: 'Aki Badge Chibi', price: 8 },
  { label: 'Fuyu Badge Chibi', shortName: 'Fuyu Badge Chibi', price: 8 },
  { label: 'Haru Badge', shortName: 'Haru Badge', price: 8 },
  { label: 'Natsu Badge', shortName: 'Natsu Badge', price: 8 },
  { label: 'Aki Badge', shortName: 'Aki Badge', price: 8 },
  { label: 'Fuyu Badge', shortName: 'Fuyu Badge', price: 8 },
  { label: 'Haru Chibi Keychain', shortName: 'Haru Chibi KC', price: 10 },
  { label: 'Natsu Chibi Keychain', shortName: 'Natsu Chibi KC', price: 10 },
  { label: 'Aki Chibi Keychain', shortName: 'Aki Chibi KC', price: 10 },
  { label: 'Fuyu Chibi Keychain', shortName: 'Fuyu Chibi KC', price: 10 },
  { label: 'Haru Square Keychain', shortName: 'Haru Square KC', price: 10 },
  { label: 'Natsu Square Keychain', shortName: 'Natsu Square KC', price: 10 },
  { label: 'Aki Square Keychain', shortName: 'Aki Square KC', price: 10 },
  { label: 'Fuyu Square Keychain', shortName: 'Fuyu Square KC', price: 10 },
  { label: 'Haru Standee', shortName: 'Haru Standee', price: 25 },
  { label: 'Natsu Standee', shortName: 'Natsu Standee', price: 25 },
  { label: 'Aki Standee', shortName: 'Aki Standee', price: 25 },
  { label: 'Fuyu Standee', shortName: 'Fuyu Standee', price: 25 },
  { label: 'Tote Bag V1', shortName: 'Tote Bag V1', price: 25 },
  { label: 'Tote Bag V2', shortName: 'Tote Bag V2', price: 25 },
  // Legacy labels kept for backward compatibility with earlier test submissions
  { label: 'Haru Badge V1', shortName: 'Haru Badge V1', price: 8 },
  { label: 'Natsu Badge V1', shortName: 'Natsu Badge V1', price: 8 },
  { label: 'Aki Badge V1', shortName: 'Aki Badge V1', price: 8 },
  { label: 'Fuyu Badge V1', shortName: 'Fuyu Badge V1', price: 8 },
  { label: 'Haru Badge V2', shortName: 'Haru Badge V2', price: 8 },
  { label: 'Natsu Badge V2', shortName: 'Natsu Badge V2', price: 8 },
  { label: 'Aki Badge V2', shortName: 'Aki Badge V2', price: 8 },
  { label: 'Fuyu Badge V2', shortName: 'Fuyu Badge V2', price: 8 },
  { label: 'T-Shirt (Size S)', shortName: 'T-Shirt (S)', price: 40 },
  { label: 'T-Shirt (Size M)', shortName: 'T-Shirt (M)', price: 40 },
  { label: 'T-Shirt (Size L)', shortName: 'T-Shirt (L)', price: 40 },
  { label: 'T-Shirt (Size XL)', shortName: 'T-Shirt (XL)', price: 40 },
  { label: 'T-Shirt (Size 2XL)', shortName: 'T-Shirt (2XL)', price: 40 },
  { label: 'Badge Variant 1', shortName: 'Badge #1', price: 8 },
  { label: 'Badge Variant 2', shortName: 'Badge #2', price: 8 },
  { label: 'Badge Variant 3', shortName: 'Badge #3', price: 8 },
  { label: 'Badge Variant 4', shortName: 'Badge #4', price: 8 },
  { label: 'Keychain Variant 1', shortName: 'Keychain #1', price: 10 },
  { label: 'Keychain Variant 2', shortName: 'Keychain #2', price: 10 },
  { label: 'Keychain Variant 3', shortName: 'Keychain #3', price: 10 },
  { label: 'Keychain Variant 4', shortName: 'Keychain #4', price: 10 },
  { label: 'Tote Bag', shortName: 'Tote Bag', price: 25 },
];

const ORDERS_HEADERS = [
  'Timestamp',
  'Name',
  'Phone Number',
  'Student ID',
  'Items Ordered',
  'Total (RM)',
  'Payment Proof',
  'Receipt Link',
  'Paid Verified',
  'Picked Up',
  'Response ID',
];

const ORDERS_COLUMN_WIDTHS = [140, 180, 145, 125, 240, 110, 140, 135, 105, 95, 110];

function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ordersSheet = ensureOrdersSheet_(ss);
  ensureLookupSheet_(ss);
  ss.setActiveSheet(ordersSheet);
}

function ensureOrdersSheet_(ss) {
  let sheet = ss.getSheetByName(ORDERS_SHEET);
  if (!sheet) {
    const firstSheet = ss.getSheets()[0];
    if (firstSheet && firstSheet.getLastRow() === 0 && firstSheet.getName() === 'Sheet1') {
      firstSheet.setName(ORDERS_SHEET);
      sheet = firstSheet;
    } else {
      sheet = ss.insertSheet(ORDERS_SHEET);
    }
  }

  const headerRange = sheet.getRange(1, 1, 1, ORDERS_HEADERS.length);
  headerRange.setValues([ORDERS_HEADERS]);
  headerRange
    .setBackground('#1E1B4B')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);

  for (let i = 0; i < ORDERS_COLUMN_WIDTHS.length; i++) {
    sheet.setColumnWidth(i + 1, ORDERS_COLUMN_WIDTHS[i]);
  }

  // Keep Phone Number & Student ID as plain text so leading zeros / "+" are preserved.
  const maxRows = Math.max(sheet.getMaxRows(), 2);
  sheet.getRange(2, 3, maxRows - 1, 2).setNumberFormat('@');
  sheet.getRange(2, 6, maxRows - 1, 1).setNumberFormat('"RM "#,##0');

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, 1, ORDERS_HEADERS.length).createFilter();
  }

  return sheet;
}

function ensureLookupSheet_(ss) {
  let lookup = ss.getSheetByName(LOOKUP_SHEET);
  if (!lookup) {
    lookup = ss.insertSheet(LOOKUP_SHEET);
  }

  // Title Banner
  const titleRange = lookup.getRange('A1:J1');
  if (!titleRange.isPartOfMerge()) {
    titleRange.merge();
  }
  titleRange
    .setValue('Anime Con Merch — Booth Pickup Lookup')
    .setBackground('#1E1B4B')
    .setFontColor('#FFFFFF')
    .setFontSize(13)
    .setFontWeight('bold')
    .setHorizontalAlignment('left')
    .setVerticalAlignment('middle');
  lookup.setRowHeight(1, 36);

  // Search Bar Row
  lookup
    .getRange('A2')
    .setValue('Search (Name / Phone / Student ID):')
    .setFontWeight('bold')
    .setVerticalAlignment('middle');

  const searchBox = lookup.getRange('B2:D2');
  if (!searchBox.isPartOfMerge()) {
    searchBox.merge();
  }
  searchBox
    .setNumberFormat('@')
    .setBackground('#FEF9C3')
    .setBorder(true, true, true, true, false, false, '#4F46E5', SpreadsheetApp.BorderStyle.SOLID_MEDIUM)
    .setFontSize(11)
    .setVerticalAlignment('middle');

  // Live Summary KPIs in F2:J2
  lookup
    .getRange('F2')
    .setFormula('="Orders: " & COUNTA(Orders!B2:B)')
    .setBackground('#EEF2FF')
    .setFontColor('#1E1B4B')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  lookup
    .getRange('G2')
    .setFormula('="Revenue: RM " & TEXT(SUM(Orders!F2:F), "#,##0")')
    .setBackground('#EEF2FF')
    .setFontColor('#1E1B4B')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  lookup
    .getRange('H2')
    .setFormula('="Verified: " & COUNTIF(Orders!I2:I, TRUE)')
    .setBackground('#ECFDF5')
    .setFontColor('#065F46')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  const pickedUpCell = lookup.getRange('I2:J2');
  if (!pickedUpCell.isPartOfMerge()) {
    pickedUpCell.merge();
  }
  pickedUpCell
    .setFormula('="Picked Up: " & COUNTIF(Orders!J2:J, TRUE)')
    .setBackground('#ECFDF5')
    .setFontColor('#065F46')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  lookup.setRowHeight(2, 32);
  lookup.setRowHeight(3, 12);

  // Results Headers (Row 4)
  const lookupHeaders = ORDERS_HEADERS.slice(0, 10);
  const headerRange = lookup.getRange(4, 1, 1, lookupHeaders.length);
  headerRange
    .setValues([lookupHeaders])
    .setBackground('#312E81')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  lookup.setRowHeight(4, 30);
  lookup.setFrozenRows(4);

  // Live FILTER formula using SEARCH (safe for "+" in phone numbers)
  lookup.getRange('A5').clearContent();
  lookup.getRange('I5').clearContent();

  const filterOrdersFormula =
    '=IF(LEN(TRIM(B2))=0, ' +
    'IFERROR(FILTER(Orders!A2:H, Orders!B2:B<>""), "No orders yet."), ' +
    'IFERROR(FILTER(Orders!A2:H, ISNUMBER(SEARCH(TRIM(B2), Orders!B2:B & " " & Orders!C2:C & " " & Orders!D2:D))), "No matching order found."))';

  const filterStatusFormula =
    '=IF(LEN(TRIM(B2))=0, ' +
    'IFERROR(ARRAYFORMULA(IF(FILTER(Orders!I2:J, Orders!B2:B<>""), "✅ Yes", "⬜ No")), ""), ' +
    'IFERROR(ARRAYFORMULA(IF(FILTER(Orders!I2:J, ISNUMBER(SEARCH(TRIM(B2), Orders!B2:B & " " & Orders!C2:C & " " & Orders!D2:D))), "✅ Yes", "⬜ No")), ""))';

  lookup.getRange('A5').setFormula(filterOrdersFormula);
  lookup.getRange('I5').setFormula(filterStatusFormula);

  for (let i = 0; i < 10; i++) {
    lookup.setColumnWidth(i + 1, ORDERS_COLUMN_WIDTHS[i]);
  }

  // Pre-format result rows 5..54 so timestamps, phone/ID, receipt thumbnails & wrapped items render cleanly
  const resultRows = 50;
  lookup.getRange(5, 1, resultRows, 10).setVerticalAlignment('middle');
  lookup.getRange(5, 1, resultRows, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  lookup.getRange(5, 3, resultRows, 2).setNumberFormat('@');
  lookup.getRange(5, 5, resultRows, 1).setWrap(true);
  lookup.getRange(5, 6, resultRows, 1).setNumberFormat('"RM "#,##0');
  lookup.getRange(5, 7, resultRows, 2).setHorizontalAlignment('center');
  lookup.getRange(5, 9, resultRows, 2).setHorizontalAlignment('center');
  for (let r = 5; r < 5 + resultRows; r++) {
    lookup.setRowHeight(r, 95);
  }

  return lookup;
}

function doGet() {
  return ContentService.createTextOutput(
    'Anime Con Merch Preorder webhook endpoint is active.'
  ).setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Missing request body' });
    }

    const payload = JSON.parse(e.postData.contents);
    const result =
      payload && payload.source === 'shop_app'
        ? processShopAppSubmission_(payload)
        : processTallySubmission_(payload);
    return jsonResponse_(result);
  } catch (err) {
    console.error('Webhook processing error:', err);
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function isDuplicateResponseId_(sheet, responseId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  const existingIds = sheet.getRange(2, 11, lastRow - 1, 1).getValues();
  for (let i = 0; i < existingIds.length; i++) {
    if (String(existingIds[i][0]).trim() === responseId) {
      return true;
    }
  }
  return false;
}

function appendOrderRow_(sheet, order) {
  const targetRow = sheet.getLastRow() + 1;

  // Pre-format Phone Number & Student ID as plain text before writing values
  sheet.getRange(targetRow, 3, 1, 2).setNumberFormat('@');
  sheet.getRange(targetRow, 6).setNumberFormat('"RM "#,##0');

  sheet.getRange(targetRow, 1, 1, 11).setValues([
    [
      order.timestamp,
      order.fullName,
      order.phoneNumber,
      order.studentId,
      order.itemsOrdered,
      order.totalRm,
      '', // Payment Proof set below (CellImage or formula/text)
      '', // Receipt Link formula set below
      false,
      false,
      order.responseId,
    ],
  ]);

  // Apply Receipt Link formula
  const linkCell = sheet.getRange(targetRow, 8);
  if (order.receiptResult.linkUrl) {
    linkCell.setFormula(
      '=HYPERLINK("' + escapeFormulaString_(order.receiptResult.linkUrl) + '", "Open Full Receipt")'
    );
  } else {
    linkCell.setValue('-');
  }

  // Insert interactive checkboxes for Paid Verified & Picked Up BEFORE Payment Proof
  sheet.getRange(targetRow, 9, 1, 2).insertCheckboxes();

  // Row formatting
  const rowRange = sheet.getRange(targetRow, 1, 1, 11);
  rowRange.setVerticalAlignment('middle');
  sheet.getRange(targetRow, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sheet.getRange(targetRow, 5).setWrap(true);
  sheet.getRange(targetRow, 7, 1, 4).setHorizontalAlignment('center');
  sheet.setRowHeight(targetRow, 95);

  // Apply Payment Proof (embedded CellImage, fallback IMAGE formula, or label)
  const proofCell = sheet.getRange(targetRow, 7);
  if (order.receiptResult.cellImage) {
    try {
      proofCell.setValue(order.receiptResult.cellImage);
    } catch (proofErr) {
      console.warn('proofCell.setValue(cellImage) failed, using fallback:', proofErr);
      if (order.fallbackImageUrl) {
        proofCell.setFormula(
          '=IMAGE("' + escapeFormulaString_(order.fallbackImageUrl) + '", 1)'
        );
      } else {
        proofCell.setValue('Image saved (open link →)');
      }
    }
  } else if (order.receiptResult.formula) {
    proofCell.setFormula(order.receiptResult.formula);
  } else {
    proofCell.setValue(order.receiptResult.proofText || 'No receipt uploaded');
  }

  return targetRow;
}

function processShopAppSubmission_(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ensureOrdersSheet_(ss);
  if (!ss.getSheetByName(LOOKUP_SHEET)) {
    ensureLookupSheet_(ss);
  }

  const responseId = String(payload.orderId || Utilities.getUuid()).trim();
  if (isDuplicateResponseId_(sheet, responseId)) {
    return { ok: true, duplicate: true, responseId: responseId };
  }

  const fullName = String(payload.fullName || '').trim() || '-';
  const phoneNumber = String(payload.phoneNumber || '').trim() || '-';
  const rawStudentId = String(payload.studentId || '').trim();
  const studentId = rawStudentId !== '' ? rawStudentId : '-';

  const items = Array.isArray(payload.items) ? payload.items : [];
  const orderedLines = [];
  let computedTotal = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const qty = Number(it && it.qty);
    if (qty > 0 && it && it.name) {
      orderedLines.push(qty + 'x ' + String(it.name));
      const unitPrice = Number(it.unitPrice);
      if (!isNaN(unitPrice) && unitPrice > 0) {
        computedTotal += qty * unitPrice;
      }
    }
  }
  const itemsOrdered = orderedLines.length > 0 ? orderedLines.join('\n') : 'No items selected';

  const submittedTotal = Number(payload.totalRm);
  const totalRm = !isNaN(submittedTotal) && submittedTotal > 0 ? submittedTotal : computedTotal;

  const receiptResult = handleBase64Receipt_(payload.receipt, {
    fullName: fullName,
    studentId: studentId,
    responseId: responseId,
  });

  const timestamp = payload.createdAt ? new Date(payload.createdAt) : new Date();
  const row = appendOrderRow_(sheet, {
    timestamp: timestamp,
    fullName: fullName,
    phoneNumber: phoneNumber,
    studentId: studentId,
    itemsOrdered: itemsOrdered,
    totalRm: totalRm,
    receiptResult: receiptResult,
    fallbackImageUrl: '',
    responseId: responseId,
  });

  return { ok: true, responseId: responseId, row: row };
}

function processTallySubmission_(payload) {
  const data = payload && payload.data ? payload.data : payload;
  if (!data || !Array.isArray(data.fields)) {
    throw new Error('Invalid Tally payload: missing data.fields array');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ensureOrdersSheet_(ss);
  if (!ss.getSheetByName(LOOKUP_SHEET)) {
    ensureLookupSheet_(ss);
  }

  const responseId = String(
    data.responseId || data.submissionId || (payload && payload.eventId) || Utilities.getUuid()
  );

  if (isDuplicateResponseId_(sheet, responseId)) {
    return { ok: true, duplicate: true, responseId: responseId };
  }

  const fields = data.fields;
  const fullName =
    getTextFieldValue_(fields, 'Full Name') ||
    getTextFieldValue_(fields, 'Name') ||
    getFieldValueByType_(fields, 'INPUT_TEXT') ||
    '-';
  const phoneNumber =
    getFieldValueByType_(fields, 'INPUT_PHONE_NUMBER') ||
    getTextFieldValue_(fields, 'WhatsApp Number') ||
    getTextFieldValue_(fields, 'Phone Number') ||
    '-';
  const rawStudentId = getTextFieldValue_(fields, 'Student ID');
  const studentId = rawStudentId && rawStudentId.trim() !== '' ? rawStudentId.trim() : '-';

  // Build compact Items Ordered summary & fallback total
  const orderedLines = [];
  let computedTotal = 0;

  // T-Shirt Picker slots (#1..#4: Design + Size + Qty)
  for (let slot = 1; slot <= MAX_SHIRT_SLOTS; slot++) {
    const qty = getNumberFieldValue_(fields, 'T-Shirt #' + slot + ' — Qty');
    if (qty > 0) {
      const design = getDropdownFieldValue_(fields, 'T-Shirt #' + slot + ' — Design') || 'T-Shirt';
      const size = getDropdownFieldValue_(fields, 'T-Shirt #' + slot + ' — Size') || '?';
      orderedLines.push(qty + 'x ' + design + ' (' + size + ')');
      computedTotal += qty * TSHIRT_PRICE;
    }
  }

  for (let i = 0; i < PRODUCT_CATALOG.length; i++) {
    const item = PRODUCT_CATALOG[i];
    const qty = getNumberFieldValue_(fields, item.label);
    if (qty > 0) {
      orderedLines.push(qty + 'x ' + item.shortName);
      computedTotal += qty * item.price;
    }
  }
  const itemsOrdered = orderedLines.length > 0 ? orderedLines.join('\n') : 'No items selected';

  const tallyTotal = getCalculatedNumberValue_(fields, 'Total_RM');
  const totalRm = tallyTotal !== null && tallyTotal > 0 ? tallyTotal : computedTotal;

  // Handle uploaded DuitNow receipt (embed image in cell + save permanent private Drive backup)
  const fileInfo = getUploadedFileInfo_(fields, 'Upload DuitNow Payment Receipt Screenshot');
  const receiptResult = handleReceiptFile_(fileInfo, {
    fullName: fullName,
    studentId: studentId,
    responseId: responseId,
  });

  const timestamp = data.createdAt ? new Date(data.createdAt) : new Date();
  const targetRow = appendOrderRow_(sheet, {
    timestamp: timestamp,
    fullName: fullName,
    phoneNumber: phoneNumber,
    studentId: studentId,
    itemsOrdered: itemsOrdered,
    totalRm: totalRm,
    receiptResult: receiptResult,
    fallbackImageUrl: fileInfo ? fileInfo.url : '',
    responseId: responseId,
  });

  return { ok: true, responseId: responseId, row: targetRow };
}

function getTextFieldValue_(fields, label) {
  const field = findFieldByLabel_(fields, label);
  if (!field || field.value === null || field.value === undefined) return '';
  if (typeof field.value === 'string') return field.value.trim();
  if (typeof field.value === 'number') return String(field.value);
  return '';
}

function getDropdownFieldValue_(fields, label) {
  const field = findFieldByLabel_(fields, label);
  if (!field || field.value === null || field.value === undefined) return '';

  const val = field.value;
  const options = Array.isArray(field.options) ? field.options : [];
  const resolveOption = (entry) => {
    if (entry === null || entry === undefined) return '';
    if (typeof entry === 'object' && entry.text) return String(entry.text).trim();
    const idStr = String(entry).trim();
    for (let i = 0; i < options.length; i++) {
      if (options[i] && String(options[i].id) === idStr) {
        return String(options[i].text || '').trim();
      }
    }
    return idStr;
  };

  if (Array.isArray(val)) {
    const resolved = [];
    for (let i = 0; i < val.length; i++) {
      const text = resolveOption(val[i]);
      if (text) resolved.push(text);
    }
    return resolved.join(', ');
  }

  return resolveOption(val);
}

function getFieldValueByType_(fields, fieldType) {
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    if (f && f.type === fieldType && f.value !== null && f.value !== undefined) {
      const str = String(f.value).trim();
      if (str !== '') return str;
    }
  }
  return '';
}

function getNumberFieldValue_(fields, label) {
  const field = findFieldByLabel_(fields, label);
  if (!field || field.value === null || field.value === undefined || field.value === '') {
    return 0;
  }
  const num = Number(field.value);
  return isNaN(num) ? 0 : num;
}

function getCalculatedNumberValue_(fields, label) {
  const field = findFieldByLabel_(fields, label);
  if (!field || field.value === null || field.value === undefined || field.value === '') {
    return null;
  }
  const num = Number(field.value);
  return isNaN(num) ? null : num;
}

function findFieldByLabel_(fields, targetLabel) {
  const normalizedTarget = String(targetLabel).trim().toLowerCase();
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    if (f && f.label && String(f.label).trim().toLowerCase() === normalizedTarget) {
      return f;
    }
  }
  return null;
}

function getUploadedFileInfo_(fields, label) {
  let field = findFieldByLabel_(fields, label);
  if (!field) {
    for (let i = 0; i < fields.length; i++) {
      if (fields[i] && fields[i].type === 'FILE_UPLOAD') {
        field = fields[i];
        break;
      }
    }
  }
  if (!field || !Array.isArray(field.value) || field.value.length === 0) {
    return null;
  }

  const first = field.value[0];
  if (typeof first === 'string') {
    return { url: first, name: 'receipt', mimeType: '' };
  }
  if (first && typeof first === 'object' && first.url) {
    return {
      url: first.url,
      name: first.name || 'receipt',
      mimeType: first.mimeType || '',
    };
  }
  return null;
}

function handleBase64Receipt_(receipt, meta) {
  if (!receipt || !receipt.base64) {
    return { proofText: 'No receipt uploaded', linkUrl: '' };
  }

  try {
    const bytes = Utilities.base64Decode(String(receipt.base64));
    const mimeType = String(receipt.mimeType || 'image/jpeg').toLowerCase();
    const blob = Utilities.newBlob(bytes, mimeType, receipt.fileName || 'receipt');
    return saveAndFormatBlob_(blob, receipt.fileName || 'receipt', meta, '');
  } catch (err) {
    console.warn('Base64 receipt processing failed:', err);
    return { proofText: 'Receipt decode error', linkUrl: '' };
  }
}

function handleReceiptFile_(fileInfo, meta) {
  if (!fileInfo || !fileInfo.url) {
    return { proofText: 'No receipt uploaded', linkUrl: '' };
  }

  try {
    const response = UrlFetchApp.fetch(fileInfo.url, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) {
      return {
        formula: isLikelyImageName_(fileInfo.name, fileInfo.mimeType)
          ? '=IMAGE("' + escapeFormulaString_(fileInfo.url) + '", 1)'
          : '',
        proofText: 'Open receipt link →',
        linkUrl: fileInfo.url,
      };
    }

    const blob = response.getBlob();
    return saveAndFormatBlob_(blob, fileInfo.name, meta, fileInfo.url, fileInfo.mimeType);
  } catch (err) {
    console.warn('Receipt fetch/Drive backup failed:', err);
    return {
      proofText: 'Open receipt link →',
      linkUrl: fileInfo.url,
    };
  }
}

function saveAndFormatBlob_(blob, originalName, meta, fallbackUrl, hintMimeType) {
  const safeName = sanitizeFilename_(meta.fullName || 'buyer');
  const safeStudentId = sanitizeFilename_(meta.studentId === '-' ? 'no-id' : meta.studentId);
  const safeRespId = sanitizeFilename_(meta.responseId || 'resp');

  const mimeType = (blob.getContentType() || hintMimeType || '').toLowerCase();
  const ext = inferExtension_(originalName, mimeType);
  const fileName = safeName + '_' + safeStudentId + '_' + safeRespId + ext;
  blob.setName(fileName);

  const folder = getOrCreateReceiptsFolder_();
  const driveFile = folder.createFile(blob);
  const driveUrl = driveFile.getUrl();

  if (mimeType.indexOf('image/') === 0) {
    const nativeCellTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
    let embedMime = mimeType;
    let embedBytes = blob.getBytes();

    // Convert non-native formats (e.g., image/webp) to PNG for CellImage compatibility
    if (nativeCellTypes.indexOf(embedMime) === -1) {
      try {
        const pngBlob = blob.getAs('image/png');
        embedMime = 'image/png';
        embedBytes = pngBlob.getBytes();
      } catch (convErr) {
        console.warn('Image conversion to PNG failed, falling back to IMAGE formula:', convErr);
        embedBytes = null;
      }
    }

    // Keep below Google Sheets CellImage Data URI payload limits (~1.8 MB)
    if (embedBytes && embedBytes.length <= 1800000) {
      try {
        const base64 = Utilities.base64Encode(embedBytes);
        const dataUri = 'data:' + embedMime + ';base64,' + base64;
        const cellImage = SpreadsheetApp.newCellImage()
          .setSourceUrl(dataUri)
          .setAltTextTitle('DuitNow Receipt - ' + meta.fullName)
          .build();
        return { cellImage: cellImage, linkUrl: driveUrl };
      } catch (imgErr) {
        console.warn('CellImage build failed, falling back to IMAGE formula:', imgErr);
      }
    }
    if (fallbackUrl) {
      return {
        formula: '=IMAGE("' + escapeFormulaString_(fallbackUrl) + '", 1)',
        linkUrl: driveUrl,
      };
    }
    return { proofText: 'Image saved (open link →)', linkUrl: driveUrl };
  }

  if (mimeType === 'application/pdf' || ext === '.pdf') {
    return { proofText: '📄 PDF Receipt (open link →)', linkUrl: driveUrl };
  }

  return { proofText: 'File saved (open link →)', linkUrl: driveUrl };
}

function getOrCreateReceiptsFolder_() {
  const folders = DriveApp.getFoldersByName(RECEIPTS_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(RECEIPTS_FOLDER_NAME);
}

function inferExtension_(originalName, mimeType) {
  if (originalName && originalName.indexOf('.') !== -1) {
    const ext = originalName.slice(originalName.lastIndexOf('.')).toLowerCase();
    if (/^\.[a-z0-9]{2,5}$/.test(ext)) {
      return ext;
    }
  }
  if (mimeType === 'image/png') return '.png';
  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') return '.jpg';
  if (mimeType === 'image/webp') return '.webp';
  if (mimeType === 'application/pdf') return '.pdf';
  return '.bin';
}

function isLikelyImageName_(name, mimeType) {
  if (mimeType && mimeType.toLowerCase().indexOf('image/') === 0) return true;
  if (!name) return false;
  return /\.(png|jpe?g|gif|webp|bmp)$/i.test(name);
}

function sanitizeFilename_(str) {
  return String(str)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'item';
}

function escapeFormulaString_(value) {
  return String(value).replace(/"/g, '""');
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Run this manually in Apps Script Editor to verify sheet formatting,
 * "-" fallback for missing Student ID, Drive backup, and embedded receipt CellImage.
 */
function testWithSampleOrder() {
  setupSheet();
  const samplePayload = {
    eventId: 'sample-event-' + Date.now(),
    eventType: 'FORM_RESPONSE',
    data: {
      responseId: 'sample-' + Date.now(),
      submissionId: 'sample-' + Date.now(),
      formId: 'M1AVrX',
      formName: 'Anime Con Merch Preorder',
      createdAt: new Date().toISOString(),
      fields: [
        { label: 'Full Name', type: 'INPUT_TEXT', value: 'Alya Tan' },
        { label: 'Student ID', type: 'INPUT_TEXT', value: '' },
        { label: 'Phone Number', type: 'INPUT_PHONE_NUMBER', value: '+60123456789' },
        {
          label: 'T-Shirt #1 — Design',
          type: 'DROPDOWN',
          value: ['opt_bv1'],
          options: [{ id: 'opt_bv1', text: 'BlackV1' }],
        },
        {
          label: 'T-Shirt #1 — Size',
          type: 'DROPDOWN',
          value: ['opt_m'],
          options: [{ id: 'opt_m', text: 'M' }],
        },
        { label: 'T-Shirt #1 — Qty', type: 'INPUT_NUMBER', value: 2 },
        {
          label: 'T-Shirt #2 — Design',
          type: 'DROPDOWN',
          value: ['opt_wv2'],
          options: [{ id: 'opt_wv2', text: 'WhiteV2' }],
        },
        {
          label: 'T-Shirt #2 — Size',
          type: 'DROPDOWN',
          value: ['opt_l'],
          options: [{ id: 'opt_l', text: 'L' }],
        },
        { label: 'T-Shirt #2 — Qty', type: 'INPUT_NUMBER', value: 1 },
        { label: 'Haru Badge Chibi', type: 'INPUT_NUMBER', value: 1 },
        { label: 'Aki Chibi Keychain', type: 'INPUT_NUMBER', value: 2 },
        { label: 'Natsu Standee', type: 'INPUT_NUMBER', value: 1 },
        { label: 'Tote Bag V2', type: 'INPUT_NUMBER', value: 1 },
        { label: 'Total_RM', type: 'CALCULATED_FIELDS', value: 198 },
        {
          label: 'Upload DuitNow Payment Receipt Screenshot',
          type: 'FILE_UPLOAD',
          value: [
            {
              id: 'sample-receipt',
              name: 'sample-duitnow-receipt.png',
              mimeType: 'image/png',
              url: 'https://placehold.co/400x600/ECFDF5/065F46.png?text=SAMPLE+DUITNOW%0ARECEIPT+RM+198',
            },
          ],
        },
      ],
    },
  };

  const result = processTallySubmission_(samplePayload);
  console.log('Sample test result:', JSON.stringify(result));
}
