/* KapsaRota Genuine OOXML .xlsx Generator (Zero External Dependencies · %100 Local Browser) */
(function (global) {
  'use strict';

  const CRC_TABLE = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    CRC_TABLE[n] = c >>> 0;
  }

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function strBytes(s) {
    return new TextEncoder().encode(s);
  }

  function u16(v) { return [v & 0xff, (v >>> 8) & 0xff]; }
  function u32(v) { return [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff]; }

  function buildZip(entries) {
    const locals = [];
    const centrals = [];
    let offset = 0;
    for (const e of entries) {
      const nameB = strBytes(e.name);
      const dataB = typeof e.data === 'string' ? strBytes(e.data) : e.data;
      const crc = crc32(dataB);
      const sz = dataB.length;
      const localHdr = new Uint8Array([
        0x50, 0x4b, 0x03, 0x04, 20, 0, 0, 8, 0, 0, 0, 0, 0, 0,
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nameB.length), 0, 0
      ]);
      locals.push(localHdr, nameB, dataB);
      const centralHdr = new Uint8Array([
        0x50, 0x4b, 0x01, 0x02, 20, 0, 20, 0, 0, 8, 0, 0, 0, 0, 0, 0,
        ...u32(crc), ...u32(sz), ...u32(sz), ...u16(nameB.length), 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0, ...u32(offset)
      ]);
      centrals.push(centralHdr, nameB);
      offset += localHdr.length + nameB.length + sz;
    }
    let cdSize = 0;
    for (const c of centrals) cdSize += c.length;
    const eocd = new Uint8Array([
      0x50, 0x4b, 0x05, 0x06, 0, 0, 0, 0,
      ...u16(entries.length), ...u16(entries.length),
      ...u32(cdSize), ...u32(offset), 0, 0
    ]);
    const total = offset + cdSize + eocd.length;
    const out = new Uint8Array(total);
    let p = 0;
    for (const part of [...locals, ...centrals, eocd]) {
      out.set(part, p);
      p += part.length;
    }
    return out;
  }

  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function colLetter(idx) {
    let n = idx + 1, s = '';
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function safeSheetName(name, fallbackIdx) {
    const clean = String(name || ('Sayfa ' + fallbackIdx))
      .replace(/[\\/*?:[\]]/g, ' ')
      .trim()
      .slice(0, 31);
    return clean || ('Sayfa ' + fallbackIdx);
  }

  function buildStylesXml() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="2">' +
      '<font><sz val="10"/><name val="Calibri"/><color rgb="FF1F1724"/></font>' +
      '<font><b/><sz val="10"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>' +
      '</fonts>' +
      '<fills count="4">' +
      '<fill><patternFill patternType="none"/></fill>' +
      '<fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FF481332"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFF9F4F7"/><bgColor indexed="64"/></patternFill></fill>' +
      '</fills>' +
      '<borders count="2">' +
      '<border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border><left style="thin"><color rgb="FFD7C3D0"/></left><right style="thin"><color rgb="FFD7C3D0"/></right><top style="thin"><color rgb="FFD7C3D0"/></top><bottom style="thin"><color rgb="FFD7C3D0"/></bottom><diagonal/></border>' +
      '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="4">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '</cellXfs>' +
      '</styleSheet>';
  }

  function buildWorksheetXml(sheet) {
    const rows = Array.isArray(sheet.rows) ? sheet.rows : [];
    const maxCols = rows.reduce((m, r) => Math.max(m, Array.isArray(r) ? r.length : 0), 1);

    // Auto-calculate column widths unless provided
    const widths = [];
    for (let c = 0; c < maxCols; c++) {
      if (Array.isArray(sheet.colWidths) && sheet.colWidths[c]) {
        widths.push(sheet.colWidths[c]);
      } else {
        let maxLen = 10;
        for (let r = 0; r < Math.min(rows.length, 60); r++) {
          const val = rows[r] && rows[r][c] != null ? String(rows[r][c]) : '';
          maxLen = Math.max(maxLen, Math.min(52, val.length + 3));
        }
        widths.push(maxLen);
      }
    }

    const colsXml = '<cols>' + widths.map((w, i) =>
      '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'
    ).join('') + '</cols>';

    const rowsXml = rows.map((row, rIdx) => {
      const rNum = rIdx + 1;
      const cells = (Array.isArray(row) ? row : []).map((val, cIdx) => {
        const ref = colLetter(cIdx) + rNum;
        const styleIdx = rIdx === 0 ? 1 : (rIdx % 2 === 0 ? 3 : 2);
        if (typeof val === 'number' && Number.isFinite(val)) {
          return '<c r="' + ref + '" s="' + styleIdx + '"><v>' + val + '</v></c>';
        }
        return '<c r="' + ref + '" t="inlineStr" s="' + styleIdx + '"><is><t xml:space="preserve">' + escXml(val) + '</t></is></c>';
      }).join('');
      const ht = rIdx === 0 ? ' ht="24" customHeight="1"' : '';
      return '<row r="' + rNum + '"' + ht + '>' + cells + '</row>';
    }).join('');

    const freezeXml = rows.length > 1
      ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
      : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';

    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      freezeXml +
      colsXml +
      '<sheetData>' + rowsXml + '</sheetData>' +
      '<pageSetup orientation="landscape" paperSize="9"/>' +
      '</worksheet>';
  }

  function buildXlsxUint8Array(sheets) {
    const list = (Array.isArray(sheets) && sheets.length) ? sheets : [{ name: 'Veri', rows: [['Boş']] }];
    const usedNames = new Set();
    const normSheets = list.map((s, idx) => {
      let nm = safeSheetName(s.name, idx + 1);
      while (usedNames.has(nm)) nm = safeSheetName(nm.slice(0, 27) + '_' + (idx + 1), idx + 1);
      usedNames.add(nm);
      return { name: nm, rows: s.rows || [], colWidths: s.colWidths };
    });

    const contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      normSheets.map((_, i) =>
        '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
      ).join('') +
      '</Types>';

    const rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>';

    const wbXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheets>' +
      normSheets.map((s, i) =>
        '<sheet name="' + escXml(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'
      ).join('') +
      '</sheets></workbook>';

    const wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      normSheets.map((_, i) =>
        '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'
      ).join('') +
      '<Relationship Id="rId' + (normSheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';

    const entries = [
      { name: '[Content_Types].xml', data: contentTypes },
      { name: '_rels/.rels', data: rootRels },
      { name: 'xl/workbook.xml', data: wbXml },
      { name: 'xl/_rels/workbook.xml.rels', data: wbRels },
      { name: 'xl/styles.xml', data: buildStylesXml() }
    ];
    normSheets.forEach((s, i) => {
      entries.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: buildWorksheetXml(s) });
    });

    return buildZip(entries);
  }

  function downloadWorkbook(filename, sheets) {
    const safeName = String(filename || 'KapsaRota-Tablo.xlsx').replace(/\.xls$/i, '.xlsx');
    const finalName = /\.xlsx$/i.test(safeName) ? safeName : (safeName + '.xlsx');
    const bytes = buildXlsxUint8Array(sheets);
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = finalName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1800);
  }

  global.KR_XLSX = {
    version: '1.0',
    buildXlsxUint8Array,
    downloadWorkbook
  };
})(typeof window !== 'undefined' ? window : globalThis);
