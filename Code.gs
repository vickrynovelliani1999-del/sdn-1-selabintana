/**
 * Google Apps Script (Code.gs) — API JSON Google Sheets SDN 1 Selabintana
 * Membaca tab: Profil, Guru, Berita, Pengumuman, Agenda, dan SPMB
 *
 * Cara memasang / memperbarui:
 * 1. Buka Google Sheets Anda.
 * 2. Klik menu: Ekstensi (Extensions) -> Apps Script.
 * 3. Hapus kode lama di file Code.gs, lalu tempel seluruh kode ini.
 * 4. Klik Simpan (Ctrl+S).
 * 5. Klik Terapkan (Deploy) -> Kelola deployment (Manage deployments) ->
 *    klik ikon pensil (Edit) -> pilih Versi: "Versi baru (New version)" -> Terapkan (Deploy).
 *    (Jika belum pernah deploy: Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone).
 */

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    var data = {
      profil: getKeyValueData_(ss, 'Profil'),
      guru: getSheetData_(ss, 'Guru'),
      berita: getSheetData_(ss, 'Berita'),
      pengumuman: getSheetData_(ss, 'Pengumuman'),
      agenda: getSheetData_(ss, 'Agenda'),
      spmb: getKeyValueData_(ss, 'SPMB')
    };

    return ContentService
      .createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        error: true,
        message: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Mengubah isi sheet (baris 1 = nama kolom, baris 2+ = data) menjadi array of objects.
 */
function getSheetData_(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];

  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  var headers = values[0].map(function (header) {
    return String(header || '').trim().toLowerCase();
  });

  var result = [];

  for (var i = 1; i < values.length; i++) {
    var row = values[i];

    // Lewati baris yang benar-benar kosong
    var isEmpty = row.every(function (cell) {
      return cell === '' || cell === null || cell === undefined;
    });
    if (isEmpty) continue;

    var item = {};
    for (var j = 0; j < headers.length; j++) {
      var key = headers[j];
      if (!key) continue;

      var cellValue = row[j];
      if (cellValue instanceof Date) {
        cellValue = Utilities.formatDate(cellValue, 'Asia/Jakarta', 'dd MMMM yyyy');
      }

      item[key] = cellValue !== undefined && cellValue !== null ? String(cellValue).trim() : '';
    }

    // Jika kolom `status` ada dan diisi, hanya tampilkan yang berstatus "Tampil"
    if (Object.prototype.hasOwnProperty.call(item, 'status') && item.status !== '') {
      if (item.status.toLowerCase() !== 'tampil') {
        continue;
      }
    }

    result.push(item);
  }

  return result;
}

/**
 * Membaca tab berformat pasangan kolom key | value (digunakan untuk tab Profil dan SPMB).
 */
function getKeyValueData_(ss, sheetName) {
  var rows = getSheetData_(ss, sheetName);
  if (rows.length === 0) return {};

  if (
    Object.prototype.hasOwnProperty.call(rows[0], 'key') &&
    Object.prototype.hasOwnProperty.call(rows[0], 'value')
  ) {
    var obj = {};
    for (var i = 0; i < rows.length; i++) {
      var k = String(rows[i].key || '').trim().toLowerCase();
      var v = rows[i].value;
      if (!k) continue;

      if (v && (v.charAt(0) === '[' || v.charAt(0) === '{')) {
        try {
          v = JSON.parse(v);
        } catch (err) {
          // Abaikan jika bukan format JSON
        }
      }
      obj[k] = v;
    }
    return obj;
  }

  return rows;
}
