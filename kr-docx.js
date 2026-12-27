/*!
 * KapsaRota Genuine OOXML (.docx) Client-Side Generator (Zero-Dependency, Offline-Safe)
 * Produces spec-compliant .docx ZIP archives (WordprocessingML) with Turkish UTF-8,
 * A4 Portrait/Landscape, tables (colspan/shading), lists, and RTL (Arabic/Persian) support.
 */
(function (global) {
  'use strict';

  const te = new TextEncoder();
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    CRC_TABLE[i] = c >>> 0;
  }
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeZip(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);

    files.forEach(f => {
      const nameB = te.encode(f.name);
      const dataB = typeof f.data === 'string' ? te.encode(f.data) : f.data;
      const crc = crc32(dataB);
      const sz = dataB.length;

      const lh = new Uint8Array(30 + nameB.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // Store
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, sz, true);
      lv.setUint32(22, sz, true);
      lv.setUint16(26, nameB.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameB, 30);
      localParts.push(lh, dataB);

      const ch = new Uint8Array(46 + nameB.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, sz, true);
      cv.setUint32(24, sz, true);
      cv.setUint16(28, nameB.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameB, 46);
      centralParts.push(ch);

      offset += lh.length + dataB.length;
    });

    const centralSize = centralParts.reduce((s, a) => s + a.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const total = offset + centralSize + eocd.length;
    const out = new Uint8Array(total);
    let pos = 0;
    localParts.forEach(a => { out.set(a, pos); pos += a.length; });
    centralParts.forEach(a => { out.set(a, pos); pos += a.length; });
    out.set(eocd, pos);
    return out;
  }

  function xmlEsc(s) {
    return String(s || '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function makeRun(text, fmt) {
    if (!text) return '';
    const rPr = [];
    if (fmt.bold) rPr.push('<w:b/><w:bCs/>');
    if (fmt.italic) rPr.push('<w:i/><w:iCs/>');
    if (fmt.underline) rPr.push('<w:u w:val="single"/>');
    if (fmt.color) rPr.push('<w:color w:val="' + fmt.color + '"/>');
    if (fmt.size) rPr.push('<w:sz w:val="' + fmt.size + '"/><w:szCs w:val="' + fmt.size + '"/>');
    if (fmt.rtl) rPr.push('<w:rtl/>');
    const rPrXml = rPr.length ? '<w:rPr>' + rPr.join('') + '</w:rPr>' : '';
    return '<w:r>' + rPrXml + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r>';
  }

  function collectInlineRuns(node, fmt, runs) {
    if (node.nodeType === 3) {
      const txt = node.nodeValue.replace(/\s+/g, ' ');
      if (txt) runs.push(makeRun(txt, fmt));
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;
    if (tag === 'BR') {
      runs.push('<w:r><w:br/></w:r>');
      return;
    }
    const next = Object.assign({}, fmt);
    if (tag === 'STRONG' || tag === 'B' || tag === 'TH') next.bold = true;
    if (tag === 'EM' || tag === 'I') next.italic = true;
    if (tag === 'U') next.underline = true;
    if (tag === 'SMALL') next.size = Math.min(next.size || 20, 17);
    if (tag === 'CODE') next.color = '251D5C';
    if (node.getAttribute && node.getAttribute('dir') === 'rtl') next.rtl = true;
    for (let i = 0; i < node.childNodes.length; i++) {
      collectInlineRuns(node.childNodes[i], next, runs);
    }
  }

  function makeParagraph(runsXml, opts) {
    opts = opts || {};
    const pPr = [];
    if (opts.pageBreakBefore) pPr.push('<w:pageBreakBefore/>');
    if (opts.keepNext) pPr.push('<w:keepNext/>');
    if (opts.rtl) pPr.push('<w:bidi/>');
    if (opts.align) pPr.push('<w:jc w:val="' + opts.align + '"/>');
    const before = opts.spaceBefore != null ? opts.spaceBefore : 40;
    const after = opts.spaceAfter != null ? opts.spaceAfter : 80;
    pPr.push('<w:spacing w:before="' + before + '" w:after="' + after + '" w:line="276" w:lineRule="auto"/>');
    if (opts.indent) pPr.push('<w:ind w:left="' + opts.indent + '"/>');
    if (opts.borderBottom) pPr.push('<w:pBdr><w:bottom w:val="single" w:sz="10" w:space="4" w:color="481332"/></w:pBdr>');
    if (opts.shading) pPr.push('<w:shd w:val="clear" w:color="auto" w:fill="' + opts.shading + '"/>');
    const pPrXml = '<w:pPr>' + pPr.join('') + '</w:pPr>';
    return '<w:p>' + pPrXml + (runsXml || '') + '</w:p>';
  }

  function convertTable(tblEl, contentWidthTwips) {
    const trs = Array.from(tblEl.querySelectorAll('tr')).filter(tr => tr.closest('table') === tblEl);
    if (!trs.length) return '';
    let maxCols = 1;
    trs.forEach(tr => {
      let c = 0;
      Array.from(tr.children).forEach(td => {
        if (td.tagName === 'TD' || td.tagName === 'TH') c += Math.max(1, parseInt(td.getAttribute('colspan') || '1', 10) || 1);
      });
      if (c > maxCols) maxCols = c;
    });
    const colW = Math.floor(contentWidthTwips / maxCols);
    const gridXml = '<w:tblGrid>' + Array.from({ length: maxCols }, () => '<w:gridCol w:w="' + colW + '"/>').join('') + '</w:tblGrid>';
    const tblPr = '<w:tblPr>'
      + '<w:tblW w:w="' + contentWidthTwips + '" w:type="dxa"/>'
      + '<w:tblBorders>'
      + '<w:top w:val="single" w:sz="6" w:space="0" w:color="777777"/>'
      + '<w:left w:val="single" w:sz="6" w:space="0" w:color="777777"/>'
      + '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="777777"/>'
      + '<w:right w:val="single" w:sz="6" w:space="0" w:color="777777"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="999999"/>'
      + '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="999999"/>'
      + '</w:tblBorders>'
      + '<w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="95" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="95" w:type="dxa"/></w:tblCellMar>'
      + '</w:tblPr>';

    const rowsXml = trs.map(tr => {
      const isHol = (tr.className || '').includes('hol-row') || ((tr.getAttribute('style') || '').includes('#fef3c7'));
      const cells = Array.from(tr.children).filter(el => el.tagName === 'TD' || el.tagName === 'TH');
      const isHeaderRow = cells.length > 0 && cells.every(el => el.tagName === 'TH');
      const cellsXml = cells.map(cell => {
        const span = Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10) || 1);
        const isTh = cell.tagName === 'TH';
        const isRtl = cell.getAttribute('dir') === 'rtl';
        const styleAttr = (cell.getAttribute('style') || '').toLowerCase();
        const align = isRtl || styleAttr.includes('text-align:right') ? 'right' : (styleAttr.includes('text-align:center') ? 'center' : 'left');
        const fill = isHol ? 'FEF3C7' : (isTh ? 'F3E8EF' : '');
        const tcPr = '<w:tcPr>'
          + '<w:tcW w:w="' + (colW * span) + '" w:type="dxa"/>'
          + (span > 1 ? '<w:gridSpan w:val="' + span + '"/>' : '')
          + (fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + fill + '"/>' : '')
          + '<w:vAlign w:val="top"/>'
          + '</w:tcPr>';

        const innerBlocks = [];
        convertChildrenToBlocks(cell, innerBlocks, {
          inTable: true,
          bold: isTh,
          color: isTh ? '481332' : (isHol ? '78350F' : '111111'),
          size: 19,
          rtl: isRtl,
          align: align,
          contentWidthTwips: colW * span
        });
        if (!innerBlocks.length) innerBlocks.push(makeParagraph('', { spaceBefore: 20, spaceAfter: 20 }));
        return '<w:tc>' + tcPr + innerBlocks.join('') + '</w:tc>';
      }).join('');
      return '<w:tr>' + (isHeaderRow ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + cellsXml + '</w:tr>';
    }).join('');

    return '<w:tbl>' + tblPr + gridXml + rowsXml + '</w:tbl>' + makeParagraph('', { spaceBefore: 0, spaceAfter: 40 });
  }

  function convertChildrenToBlocks(container, out, ctx) {
    const inlineBuf = [];
    const flushInline = () => {
      if (!inlineBuf.length) return;
      const combined = inlineBuf.join('');
      inlineBuf.length = 0;
      if (combined.replace(/<[^>]+>/g, '').trim() || combined.includes('<w:br/>')) {
        out.push(makeParagraph(combined, {
          align: ctx.align || (ctx.rtl ? 'right' : 'left'),
          rtl: !!ctx.rtl,
          spaceBefore: ctx.inTable ? 20 : 40,
          spaceAfter: ctx.inTable ? 40 : 80
        }));
      }
    };

    const baseFmt = { bold: !!ctx.bold, color: ctx.color || '111111', size: ctx.size || 20, rtl: !!ctx.rtl };

    for (let i = 0; i < container.childNodes.length; i++) {
      const node = container.childNodes[i];
      if (node.nodeType === 3) {
        const t = node.nodeValue.replace(/\s+/g, ' ');
        if (t.trim()) inlineBuf.push(makeRun(t, baseFmt));
        continue;
      }
      if (node.nodeType !== 1) continue;
      const tag = node.tagName.toUpperCase();
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT') continue;
      if ((node.className || '').includes('no-print')) continue;

      if (tag === 'TABLE') {
        flushInline();
        out.push(convertTable(node, ctx.contentWidthTwips || 9638));
      } else if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4') {
        flushInline();
        const runs = [];
        const sz = tag === 'H1' ? 30 : tag === 'H2' ? 26 : tag === 'H3' ? 23 : 21;
        collectInlineRuns(node, { bold: true, color: '481332', size: sz, rtl: ctx.rtl || node.getAttribute('dir') === 'rtl' }, runs);
        const st = (node.getAttribute('style') || '').toLowerCase();
        out.push(makeParagraph(runs.join(''), {
          keepNext: true,
          align: st.includes('text-align:center') ? 'center' : (ctx.rtl ? 'right' : 'left'),
          rtl: ctx.rtl || node.getAttribute('dir') === 'rtl',
          spaceBefore: tag === 'H2' ? 180 : 120,
          spaceAfter: 80,
          borderBottom: tag === 'H1' || tag === 'H2'
        }));
      } else if (tag === 'UL' || tag === 'OL') {
        flushInline();
        const lis = Array.from(node.children).filter(c => c.tagName === 'LI');
        lis.forEach((li, idx) => {
          const runs = [];
          const pfx = tag === 'OL' ? ((idx + 1) + '. ') : '• ';
          const isRtl = ctx.rtl || li.getAttribute('dir') === 'rtl' || node.getAttribute('dir') === 'rtl';
          runs.push(makeRun(pfx, { bold: true, color: '481332', size: baseFmt.size, rtl: isRtl }));
          collectInlineRuns(li, Object.assign({}, baseFmt, { rtl: isRtl }), runs);
          out.push(makeParagraph(runs.join(''), {
            indent: 280,
            rtl: isRtl,
            align: isRtl ? 'right' : 'left',
            spaceBefore: 20,
            spaceAfter: 50
          }));
        });
      } else if (tag === 'HR') {
        flushInline();
        out.push(makeParagraph('', { borderBottom: true, spaceBefore: 60, spaceAfter: 80 }));
      } else if (tag === 'P' || tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'HEADER' || tag === 'BLOCKQUOTE') {
        flushInline();
        const st = (node.getAttribute('style') || '').toLowerCase();
        const isRtl = ctx.rtl || node.getAttribute('dir') === 'rtl';
        const align = st.includes('text-align:center') ? 'center' : (st.includes('text-align:right') || isRtl ? 'right' : (ctx.align || 'left'));
        const hasBlockChild = Array.from(node.children).some(c => /^(TABLE|DIV|P|H[1-6]|UL|OL|SECTION|ARTICLE|HR)$/.test(c.tagName));
        if (hasBlockChild) {
          convertChildrenToBlocks(node, out, Object.assign({}, ctx, { rtl: isRtl, align }));
        } else {
          const runs = [];
          const pFmt = Object.assign({}, baseFmt, { rtl: isRtl, bold: baseFmt.bold || st.includes('font-weight:bold') });
          collectInlineRuns(node, pFmt, runs);
          if (runs.length) {
            out.push(makeParagraph(runs.join(''), {
              align,
              rtl: isRtl,
              pageBreakBefore: st.includes('page-break-before:always'),
              spaceBefore: ctx.inTable ? 20 : 40,
              spaceAfter: ctx.inTable ? 40 : 80
            }));
          }
        }
      } else {
        collectInlineRuns(node, baseFmt, inlineBuf);
      }
    }
    flushInline();
  }

  function buildDocxUint8Array(title, htmlStr, opts) {
    opts = opts || {};
    const landscape = opts.landscape != null ? !!opts.landscape : /@page[^}]*landscape/i.test(htmlStr);
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlStr, 'text/html');
    const body = doc.body || doc.documentElement;
    const contentWidthTwips = landscape ? 14800 : 9900;
    const blocks = [];
    convertChildrenToBlocks(body, blocks, { contentWidthTwips, size: 20 });
    if (!blocks.length) blocks.push(makeParagraph(makeRun(title || 'KapsaRota Belgesi', { bold: true, size: 22 }), {}));

    const sectPr = landscape
      ? '<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="720" w:right="850" w:bottom="720" w:left="850" w:header="450" w:footer="450" w:gutter="0"/></w:sectPr>'
      : '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="960" w:right="960" w:bottom="960" w:left="960" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr>';

    const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
      + '<w:body>' + blocks.join('') + sectPr + '</w:body></w:document>';

    const contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
      + '</Types>';

    const relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '</Relationships>';

    const docRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
      + '</Relationships>';

    const stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
      + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:docDefaults><w:rPrDefault><w:rPr>'
      + '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Tahoma"/>'
      + '<w:sz w:val="20"/><w:szCs w:val="20"/>'
      + '<w:lang w:val="tr-TR" w:bidi="ar-SA"/>'
      + '</w:rPr></w:rPrDefault></w:docDefaults>'
      + '</w:styles>';

    return makeZip([
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: relsXml },
      { name: 'word/_rels/document.xml.rels', data: docRelsXml },
      { name: 'word/styles.xml', data: stylesXml },
      { name: 'word/document.xml', data: documentXml }
    ]);
  }

  function downloadHtmlAsDocx(filename, title, htmlStr, opts) {
    const safeName = String(filename || 'KapsaRota-Belge.docx').replace(/\.doc$/i, '.docx');
    const bytes = buildDocxUint8Array(title, htmlStr, opts);
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    a.dataset.krDocxReady = '1';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // Transparent upgrade hook: converts legacy HTML-based .doc Blob downloads into genuine OOXML .docx!
  const blobRegistry = new Map();
  const origCreateObjUrl = URL.createObjectURL.bind(URL);
  const origRevokeObjUrl = URL.revokeObjectURL.bind(URL);

  URL.createObjectURL = function (obj) {
    const u = origCreateObjUrl(obj);
    if (obj instanceof Blob && /msword/i.test(obj.type || '')) {
      blobRegistry.set(u, obj);
    }
    return u;
  };
  URL.revokeObjectURL = function (u) {
    blobRegistry.delete(u);
    return origRevokeObjUrl(u);
  };

  const origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.dataset.krDocxReady && this.download && /\.doc$/i.test(this.download) && blobRegistry.has(this.href)) {
      const srcBlob = blobRegistry.get(this.href);
      const targetName = this.download.replace(/\.doc$/i, '.docx');
      const self = this;
      srcBlob.text().then(htmlTxt => {
        if (htmlTxt && /<html|<body|<table|<p|<h[1-4]/i.test(htmlTxt)) {
          downloadHtmlAsDocx(targetName, targetName, htmlTxt);
        } else {
          self.dataset.krDocxReady = '1';
          origClick.call(self);
        }
      }).catch(() => {
        self.dataset.krDocxReady = '1';
        origClick.call(self);
      });
      return;
    }
    return origClick.call(this);
  };

  function exportPdf(title, htmlContent, opts) {
    const o = opts || {};
    const landscape = !!o.landscape;
    const rtl = !!o.rtl;
    const bodyHtml = extractBodyHtml(htmlContent);
    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(frame);
    const doc = frame.contentWindow.document;
    doc.open();
    doc.write(
      '<!doctype html><html lang="tr"' + (rtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><title>' +
      String(title || 'KapsaRota Belgesi').replace(/</g, '&lt;') +
      '</title><style>' +
      '@page{size:A4' + (landscape ? ' landscape' : '') + ';margin:14mm}' +
      '*{box-sizing:border-box}body{font:10.5pt/1.45 Calibri,Arial,sans-serif;color:#1b1520;margin:0;padding:0}' +
      'h1{font-size:14pt;color:#481332;border-bottom:1.5pt solid #761c4c;padding-bottom:4pt;margin:0 0 8pt}' +
      'h2{font-size:12pt;color:#481332;margin:12pt 0 5pt}h3,h4{font-size:10.8pt;color:#481332;margin:9pt 0 4pt}' +
      'p{margin:0 0 6pt}ul,ol{margin:4pt 0 8pt;padding-left:18pt}li{margin:2pt 0}' +
      'table{width:100%;border-collapse:collapse;margin:6pt 0;font-size:9.3pt;page-break-inside:auto}' +
      'tr{page-break-inside:avoid}th,td{border:.75pt solid #8a7383;padding:4pt 5pt;text-align:left;vertical-align:top}' +
      'th{background:#f3e8ef;color:#3d112b;font-weight:700}' +
      '.hol-row td{background:#fef3c7;color:#78350f;font-weight:700}' +
      '.code-chip{font:700 8.5pt Consolas,monospace;background:#eef0ff;color:#251d5c;padding:1pt 4pt;border-radius:3pt}' +
      '.no-print,button{display:none!important}' +
      '</style></head><body>' + bodyHtml + '</body></html>'
    );
    doc.close();
    setTimeout(() => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (_) {}
      setTimeout(() => { try { frame.remove(); } catch (_) {} }, 2500);
    }, 120);
  }

  global.KR_DOCX = {
    version: '1.1',
    makeZip,
    buildDocxUint8Array,
    downloadHtmlAsDocx,
    exportPdf
  };
})(window);
