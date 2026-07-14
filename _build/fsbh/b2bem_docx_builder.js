// =====================================================================
// b2bem_docx_builder.js - B2BEM controlled-document builder
// CANONICAL new cover-page format (b2bem-documents skill, references/build.md).
// Reconstructed 13/07/2026 for the FSBH workspace from the canonical build
// reference (sections 1-9) because the cloud session could not retrieve the
// on-disk builder through the read-only connector. Layout, palette, geometry
// and helper behaviour follow references/build.md exactly. If byte-identical
// helpers are preferred, replace this file with _build\piping\b2bem_docx_builder.js
// (the buildDoc cfg shape is the same).
// =====================================================================
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign,
  PageNumber, PageBreak, Header, Footer, LevelFormat, TableOfContents, HeadingLevel,
} = require("docx");
const fs = require("fs");

// A4 - the Australian standard for all B2BEM documents.
const PAGE_W = 11906, PAGE_H = 16838;         // A4 in DXA
const M_TOP = 1474, M_LR = 1134, M_BOT = 850; // page margins
const CONTENT_W = PAGE_W - M_LR * 2;          // 9638 DXA

// B2BEM brand palette
const NAVY       = "0B2341";
const NAVY_MID   = "154EB4";
const GOLD       = "F4B300";
const ORANGE     = "F28C00";
const LIGHT_GREY = "F2F2F2";
const GRID       = "E0E4EA";
const BODY       = "555555";
const WHITE      = "FFFFFF";

// Entities. Technical documents default to Specialists; audit notes (REP) use Management.
const ENTITIES = {
  specialists: { name: "B2BEM Enterprise Specialists", short: "Enterprise Specialists", acn: "ACN 698 971 550" },
  management:  { name: "B2BEM Enterprise Management",  short: "Enterprise Management",  acn: "ACN 698 934 477" },
};

// --- text, paragraph & list helpers -------------------------------------
const t  = (x, o = {}) => new TextRun({ text: x, font: "Arial", size: 20, color: BODY, ...o });
const tb = (x, o = {}) => t(x, { bold: true, ...o });
const body = (ch, o = {}) => new Paragraph({ spacing: { after: 120, line: 276, lineRule: "auto" }, children: Array.isArray(ch) ? ch : [ch], ...o });

const h1 = (x) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: x.toUpperCase(), font: "Arial", size: 28, bold: true, color: NAVY })] });
const h2 = (x) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: x, font: "Arial", size: 24, bold: true, color: NAVY })] });
const h3 = (x) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: x, font: "Arial", size: 22, bold: true, color: NAVY })] });

const bul  = (x) => new Paragraph({ numbering: { reference: "b2-bullets", level: 0 }, spacing: { after: 60, line: 276, lineRule: "auto" }, children: [t(x)] });
const bulb = (lead, rest) => new Paragraph({ numbering: { reference: "b2-bullets", level: 0 }, spacing: { after: 60, line: 276, lineRule: "auto" }, children: [tb(lead), t(rest)] });
const num  = (x) => new Paragraph({ numbering: { reference: "b2-numbers", level: 0 }, spacing: { after: 60, line: 276, lineRule: "auto" }, children: [t(x)] });

const spacer = (sz = 120) => new Paragraph({ spacing: { after: sz }, children: [new TextRun({ text: "", font: "Arial", size: 8 })] });

// --- borders & the two-tone cell system ----------------------------------
const B = (c, sz = 4) => ({ style: BorderStyle.SINGLE, size: sz, color: c });
const noB = B(WHITE, 0);
const tableBorders = { top: B(NAVY), bottom: B(NAVY), left: B(NAVY), right: B(NAVY), insideHorizontal: B(GRID), insideVertical: B(GRID) };

function cell(ch, w, o = {}) {
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, columnSpan: o.span,
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    verticalAlign: o.valign || VerticalAlign.CENTER,
    shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR } : undefined,
    children: Array.isArray(ch) ? ch : [ch],
  });
}

const titleCell = (label, span) => cell(
  new Paragraph({ children: [new TextRun({ text: label, font: "Arial", size: 20, bold: true, color: WHITE, allCaps: true })] }),
  CONTENT_W, { fill: NAVY, span });

const colHdr = (label, w) => cell(
  new Paragraph({ children: [new TextRun({ text: label, font: "Arial", size: 18, bold: true, color: WHITE, allCaps: true })] }),
  w, { fill: NAVY_MID });

const labelCell = (label, w) => cell(new Paragraph({ children: [tb(label, { color: NAVY })] }), w, { fill: LIGHT_GREY });

const valCell = (v, w, o = {}) => cell(new Paragraph({ spacing: { line: 276, lineRule: "auto" }, children: [t(v)] }), w, { valign: VerticalAlign.TOP, ...o });

// --- callouts -------------------------------------------------------------
function callout(kind, text, edge, label) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W],
    borders: { top: B(edge), bottom: B(edge), left: B(edge), right: B(edge) },
    rows: [new TableRow({ children: [cell(new Paragraph({ spacing: { line: 276, lineRule: "auto" }, children: [
      new TextRun({ text: kind + ":  ", font: "Arial", size: 20, bold: true, color: label }), t(text),
    ] }), CONTENT_W, { fill: LIGHT_GREY, valign: VerticalAlign.TOP })] })] });
}
const noteBox    = (x) => callout("NOTE", x, NAVY, NAVY);
const cautionBox = (x) => callout("CAUTION", x, GOLD, GOLD);
const warningBox = (x) => callout("WARNING", x, ORANGE, ORANGE);

// --- running header & footer ----------------------------------------------
const HDR_W = [1700, CONTENT_W - 1700 - 2200, 2200];
const LOGO = fs.existsSync("b2bem_logo.png") ? fs.readFileSync("b2bem_logo.png") : null;

function headerRightCell() {
  const child = LOGO
    ? new ImageRun({ type: "png", data: LOGO, transformation: { width: 140, height: 47 },
        altText: { title: "B2BEM", description: "B2BEM logo", name: "B2BEMLogo" } })
    : new TextRun({ text: "B2BEM", font: "Arial", size: 22, bold: true, color: NAVY });
  return new TableCell({ width: { size: HDR_W[2], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 20, bottom: 20, left: 40, right: 40 },
    children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [child] })] });
}

function makeHeader(docNo, docTitle) {
  return new Header({ children: [new Paragraph({ children: [] }),
    new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: HDR_W,
      borders: { top: noB, bottom: noB, left: noB, right: noB, insideHorizontal: noB, insideVertical: noB },
      rows: [new TableRow({ children: [
        new TableCell({ width: { size: HDR_W[0], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 20, bottom: 20, left: 40, right: 40 },
          children: [new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ text: docNo, font: "Arial", size: 18, color: NAVY })] })] }),
        new TableCell({ width: { size: HDR_W[1], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 20, bottom: 20, left: 40, right: 40 },
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: docTitle, font: "Arial", size: 18, bold: true, color: NAVY })] })] }),
        headerRightCell(),
      ] })] }),
  ] });
}

function makeFooter(docNo, entity) {
  return new Footer({ children: [new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 40 },
    border: { top: { style: BorderStyle.SINGLE, size: 6, color: NAVY, space: 2 } },
    children: [
      new TextRun({ text: `UNCONTROLLED DOCUMENT WHEN PRINTED  |  ${docNo} Rev 1.0  |  © ${entity.name} ${entity.acn}  |  www.b2bem.au  |  0448 883 312  |  Page `, font: "Arial", size: 14, color: BODY }),
      new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 14, color: BODY }),
      new TextRun({ text: " of ", font: "Arial", size: 14, color: BODY }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], font: "Arial", size: 14, color: BODY }),
    ] })] });
}

// --- cover blocks -----------------------------------------------------------
function makeBanner(typeLine, subLine) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W],
    borders: { top: noB, bottom: noB, left: noB, right: noB },
    rows: [new TableRow({ children: [new TableCell({ width: { size: CONTENT_W, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 80, right: 80 }, children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: "B2BEM", font: "Arial", size: 72, bold: true, color: NAVY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: typeLine, font: "Arial", size: 48, bold: true, color: NAVY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: subLine, font: "Arial", size: 22, color: BODY })] }),
    ] })] })] });
}

const HALF = CONTENT_W / 2;
function docControl(rows) {
  const trs = [new TableRow({ children: [titleCell("Document Control", 2)] })];
  rows.forEach(([l, v]) => trs.push(new TableRow({ children: [labelCell(l, HALF), valCell(v, HALF)] })));
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [HALF, HALF], borders: tableBorders, rows: trs });
}

const AUTHOR = { name: "K. Duffy", position: "Director, Governance & Engagement" };
const REVIEWERS = {
  it:    { name: "S. Claydon",   position: "Director, IT & Communications" },
  brand: { name: "S. Ziegelaar", position: "Manager, Brand & Advertisement" },
};
const FIFTH = Math.floor(CONTENT_W / 5), AR_W = [FIFTH, FIFTH, FIFTH, FIFTH, CONTENT_W - FIFTH * 4];
function authorReviewer(reviewer) {
  const rev = reviewer || REVIEWERS.it;
  const ar = (r, n, p) => new TableRow({ children: [valCell(r, AR_W[0]), valCell(n, AR_W[1]), valCell(p, AR_W[2]), valCell("", AR_W[3]), valCell("", AR_W[4])] });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: AR_W, borders: tableBorders, rows: [
    new TableRow({ children: [titleCell("Author & Reviewer", 5)] }),
    new TableRow({ children: [colHdr("Role", AR_W[0]), colHdr("Name", AR_W[1]), colHdr("Position", AR_W[2]), colHdr("Signature", AR_W[3]), colHdr("Date", AR_W[4])] }),
    ar("Author", AUTHOR.name, AUTHOR.position),
    ar("Reviewer", rev.name, rev.position),
  ] });
}

const Q = Math.floor(CONTENT_W / 4), VH_W = [Q, Q, CONTENT_W - Q * 3, Q];
function versionHistory(issueDate, description) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: VH_W, borders: tableBorders, rows: [
    new TableRow({ children: [titleCell("Version History", 4)] }),
    new TableRow({ children: [colHdr("Version", VH_W[0]), colHdr("Date", VH_W[1]), colHdr("Description", VH_W[2]), colHdr("Author", VH_W[3])] }),
    new TableRow({ children: [valCell("1.0", VH_W[0]), valCell(issueDate, VH_W[1]), valCell(description, VH_W[2]), valCell("K. Duffy", VH_W[3])] }),
  ] });
}

const RD_W = [2700, CONTENT_W - 2700];
function relatedDocs(rows) {
  const trs = [new TableRow({ children: [titleCell("Related Documents", 2)] }),
    new TableRow({ children: [colHdr("Document Number", RD_W[0]), colHdr("Document Name", RD_W[1])] })];
  rows.forEach(([no, name]) => trs.push(new TableRow({ children: [valCell(no, RD_W[0]), valCell(name, RD_W[1])] })));
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: RD_W, borders: tableBorders, rows: trs });
}

function dataTable(title, headers, rows, widths) {
  const trs = [new TableRow({ children: [titleCell(title, headers.length)] }),
    new TableRow({ children: headers.map((h, i) => colHdr(h, widths[i])) })];
  rows.forEach(r => trs.push(new TableRow({ children: r.map((c, i) => valCell(c, widths[i])) })));
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: widths, borders: tableBorders, rows: trs });
}

// --- document assembly -------------------------------------------------------
// cfg: { docNo, docTitle, bannerType, control:[[l,v]...], related:[[no,name]...],
//        content:[...], file, reviewer?, entity?, issueDate, versionDescription }
function buildDoc(cfg) {
  const entity = cfg.entity || ENTITIES.specialists;
  const leadSpacer = new Paragraph({ spacing: { line: 2700, lineRule: "exact", before: 0, after: 0 }, children: [new TextRun({ text: "", font: "Arial" })] });

  const cover = [
    leadSpacer,
    makeBanner(cfg.bannerType, `${cfg.docNo} - ${cfg.bannerType} - v1.0`),
    spacer(240), docControl(cfg.control),
    spacer(120), authorReviewer(cfg.reviewer),
    spacer(120), versionHistory(cfg.issueDate, cfg.versionDescription),
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({ spacing: { after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 4 } },
      children: [new TextRun({ text: "CONTENTS", font: "Arial", size: 28, bold: true, color: NAVY })] }),
    new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
    new Paragraph({ children: [new PageBreak()] }),
  ];

  const relatedSection = [
    h1("Related Documents"),
    body(t("These controlled documents are read together with this document.")),
    relatedDocs(cfg.related),
  ];

  const doc = new Document({
    creator: entity.name, title: cfg.docTitle, description: `B2BEM controlled document ${cfg.docNo}`,
    features: { updateFields: true },
    numbering: { config: [
      { reference: "b2-bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 620, hanging: 300 } } } }] },
      { reference: "b2-numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 620, hanging: 300 } } } }] },
    ] },
    styles: { default: { document: { run: { font: "Arial", size: 20, color: BODY } } }, paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Arial", color: NAVY, allCaps: true },
        paragraph: { spacing: { before: 300, after: 120 }, outlineLevel: 0, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 4 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: NAVY }, paragraph: { spacing: { before: 220, after: 80 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: "Arial", color: NAVY }, paragraph: { spacing: { before: 160, after: 60 }, outlineLevel: 2 } },
    ] },
    sections: [{
      properties: { page: { size: { width: PAGE_W, height: PAGE_H },
        margin: { top: M_TOP, right: M_LR, bottom: M_BOT, left: M_LR, header: 113, footer: 454 } } },
      headers: { default: makeHeader(cfg.docNo, cfg.docTitle) },
      footers: { default: makeFooter(cfg.docNo, entity) },
      children: cover.concat(cfg.content, relatedSection),
    }],
  });

  return Packer.toBuffer(doc).then(buf => { fs.writeFileSync(cfg.file, buf); console.log("OK", cfg.file, buf.length); });
}

module.exports = {
  buildDoc, ENTITIES, REVIEWERS, AUTHOR,
  t, tb, body, h1, h2, h3, bul, bulb, num, spacer,
  noteBox, cautionBox, warningBox,
  dataTable, docControl, relatedDocs,
  cell, titleCell, colHdr, labelCell, valCell, tableBorders, B, noB,
  makeHeader, makeFooter,
  CONTENT_W, PAGE_W, PAGE_H, M_TOP, M_LR, M_BOT,
  NAVY, NAVY_MID, GOLD, ORANGE, LIGHT_GREY, GRID, BODY, WHITE,
};
