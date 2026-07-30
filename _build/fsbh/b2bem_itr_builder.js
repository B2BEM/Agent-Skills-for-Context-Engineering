// =====================================================================
// b2bem_itr_builder.js - B2BEM Inspection Test Record (ITR) form builder.
// Type code ITR (Tier 4). Mirrors the delivered COM/MEC/CIV/PIP-ITR layout:
// form banner, discipline detail block (Detail / Entry), sectioned inspection
// checklist (Item / Description / OK / N/A / Punch with sub-band rows),
// optional test-results table with a test-equipment and calibration line,
// comments block and Contractor / Supervisor / Client-Accepted sign-off.
// Reconstructed 13/07/2026 for the FSBH workspace from references/build.md
// (Form / Register standard) and the rendered PIP-ITR exemplars, because the
// cloud session could not retrieve the on-disk builder through the read-only
// connector. If byte-identical helpers are preferred, replace this file with
// _build\mecciv\b2bem_itr_builder.js and adapt the spec mapping in
// build_bulk.js (the spec shape is documented below).
//
// buildITR(spec) - spec shape:
// {
//   docNo: "B2BEM-FIR-ITR-001",
//   docTitle: "Fire Hydrant Installation and Flow Test",   // on-page title; "/" allowed
//   intro: "This record captures ...",
//   warning: "..."            // optional WARNING callout after the intro
//   caution: "..."            // optional CAUTION callout after the intro
//   detailTitle: "SYSTEM AND TEST DETAILS",
//   details: ["Tag / equipment number", ...],              // Entry column left blank
//   checklist: [ { band: "PRE-INSTALLATION", items: ["Confirm ...", ...] }, ... ],
//   test: { title: "FLOW TEST RESULTS", equipLine: true,
//           rows: [["Residual pressure", "Per AS 2419.1"], ...] },   // optional
//   testCaution: "..."        // optional CAUTION callout after the test table
//   testNote: "..."           // optional NOTE callout after the test table
//   parent: "B2BEM-FIR-PRO-001",
// }
// File name: "/" in docTitle becomes " - " on disk (Windows-illegal char);
// the on-page title, header and register Document Title keep the "/".
// =====================================================================
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, PageNumber, Footer, VerticalAlign,
} = require("docx");
const fs = require("fs");
const {
  ENTITIES, t, tb, body, spacer, noteBox, cautionBox, warningBox,
  cell, titleCell, colHdr, valCell, tableBorders, B, noB,
  makeHeader, CONTENT_W, PAGE_W, PAGE_H, M_TOP, M_LR, M_BOT,
  NAVY, GOLD, LIGHT_GREY, BODY,
} = require("./b2bem_docx_builder.js");

const ENTITY = ENTITIES.specialists;

// Section heading for forms - Navy caps with a Gold underline.
const formH = (x) => new Paragraph({ spacing: { before: 240, after: 100 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: GOLD, space: 4 } },
  children: [new TextRun({ text: x, font: "Arial", size: 28, bold: true, color: NAVY, allCaps: true })] });

// Compact ITR banner: wordmark, INSPECTION AND TEST RECORD, title, number sub-line.
function itrBanner(docNo, docTitle) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W],
    borders: { top: noB, bottom: noB, left: noB, right: noB },
    rows: [new TableRow({ children: [new TableCell({ width: { size: CONTENT_W, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 80, right: 80 }, children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [new TextRun({ text: "B2BEM", font: "Arial", size: 36, bold: true, color: NAVY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [new TextRun({ text: "INSPECTION AND TEST RECORD", font: "Arial", size: 22, bold: true, color: NAVY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 30 }, children: [new TextRun({ text: docTitle, font: "Arial", size: 24, bold: true, color: NAVY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${docNo} - ${docTitle} - v1.0`, font: "Arial", size: 22, color: BODY })] }),
    ] })] })] });
}

// Detail block (Detail / Entry) - entries left blank for field completion.
const DET_L = 3400, DET_R = CONTENT_W - DET_L;
function detailTable(title, rows) {
  const trs = [new TableRow({ children: [titleCell(title, 2)] }),
    new TableRow({ children: [colHdr("Detail", DET_L), colHdr("Entry", DET_R)] })];
  rows.forEach((l) => trs.push(new TableRow({ children: [valCell(l, DET_L), valCell("", DET_R)] })));
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [DET_L, DET_R], borders: tableBorders, rows: trs });
}

// Sectioned inspection checklist: Item / Description / OK / N/A / Punch.
const CK_ITEM = 700, CK_OK = 700, CK_NA = 700, CK_PUNCH = 900;
const CK_DESC = CONTENT_W - CK_ITEM - CK_OK - CK_NA - CK_PUNCH;
const CK_W = [CK_ITEM, CK_DESC, CK_OK, CK_NA, CK_PUNCH];
function checklistTable(sections) {
  const trs = [new TableRow({ children: [titleCell("Inspection Checklist", 5)] }),
    new TableRow({ children: [colHdr("Item", CK_W[0]), colHdr("Description", CK_W[1]), colHdr("OK", CK_W[2]), colHdr("N/A", CK_W[3]), colHdr("Punch", CK_W[4])] })];
  let n = 0;
  sections.forEach((sec) => {
    if (sec.band) trs.push(new TableRow({ children: [cell(
      new Paragraph({ children: [new TextRun({ text: sec.band, font: "Arial", size: 18, bold: true, color: NAVY, allCaps: true })] }),
      CONTENT_W, { fill: LIGHT_GREY, span: 5 })] }));
    sec.items.forEach((it) => {
      n += 1;
      trs.push(new TableRow({ children: [
        cell(new Paragraph({ alignment: AlignmentType.CENTER, children: [t(String(n))] }), CK_W[0], { valign: VerticalAlign.TOP }),
        valCell(it, CK_W[1]),
        valCell("", CK_W[2]), valCell("", CK_W[3]), valCell("", CK_W[4]),
      ] }));
    });
  });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: CK_W, borders: tableBorders, rows: trs });
}

// Test-results table: Item / Requirement / Recorded / Acc.
const TR_ITEM = 2900, TR_REQ = 3400, TR_ACC = 900;
const TR_REC = CONTENT_W - TR_ITEM - TR_REQ - TR_ACC;
const TR_W = [TR_ITEM, TR_REQ, TR_REC, TR_ACC];
function testTable(title, rows) {
  const trs = [new TableRow({ children: [titleCell(title, 4)] }),
    new TableRow({ children: [colHdr("Item", TR_W[0]), colHdr("Requirement", TR_W[1]), colHdr("Recorded", TR_W[2]), colHdr("Acc.", TR_W[3])] })];
  rows.forEach(([item, req]) => trs.push(new TableRow({ children: [
    valCell(item, TR_W[0]), valCell(req, TR_W[1]), valCell("", TR_W[2]), valCell("", TR_W[3]),
  ] })));
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: TR_W, borders: tableBorders, rows: trs });
}

const equipLine = () => body([
  t("Test equipment: ________________   Serial no.: ________________   Calibration due: ________________"),
]);

// Comments block - title bar over an empty writing area.
function commentsBlock() {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W], borders: tableBorders,
    rows: [new TableRow({ children: [titleCell("Comments, Observations & Punch-List Items", 1)] }),
      new TableRow({ children: [new TableCell({ width: { size: CONTENT_W, type: WidthType.DXA },
        margins: { top: 60, bottom: 60, left: 120, right: 120 }, verticalAlign: VerticalAlign.TOP,
        children: [body(t("")), body(t("")), body(t(""))] })] })] });
}

// Completion sign-off: label column + Contractor / Supervisor / Client columns.
const SO_L = 1700, SO_C = Math.floor((CONTENT_W - SO_L) / 3);
const SO_W = [SO_L, SO_C, SO_C, CONTENT_W - SO_L - SO_C * 2];
function signoffTable() {
  const row = (label) => new TableRow({ children: [
    cell(new Paragraph({ children: [tb(label, { color: NAVY })] }), SO_W[0], { fill: LIGHT_GREY }),
    valCell("", SO_W[1]), valCell("", SO_W[2]), valCell("", SO_W[3]),
  ] });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: SO_W, borders: tableBorders, rows: [
    new TableRow({ children: [titleCell("Completion Sign-Off", 4)] }),
    new TableRow({ children: [colHdr("", SO_W[0]), colHdr("Performed By (Contractor)", SO_W[1]), colHdr("Reviewed By (Supervisor / Lead)", SO_W[2]), colHdr("Client Accepted By", SO_W[3])] }),
    row("Name"), row("Signature"), row("Company"), row("Date"),
  ] });
}

// ITR footer - preparer/reviewer line above the uncontrolled statement.
function itrFooter(docNo) {
  return new Footer({ children: [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 20 }, children: [
      new TextRun({ text: `Author: K. Duffy, ${ENTITY.name}          Reviewer: S. Claydon, Director`, font: "Arial", size: 14, color: BODY })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, border: { top: { style: BorderStyle.SINGLE, size: 6, color: NAVY, space: 2 } }, children: [
      new TextRun({ text: `UNCONTROLLED DOCUMENT WHEN PRINTED  |  ${docNo} Rev 1.0  |  © ${ENTITY.name} ${ENTITY.acn}  |  www.b2bem.au  |  0448 883 312  |  Page `, font: "Arial", size: 14, color: BODY }),
      new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 14, color: BODY }),
      new TextRun({ text: " of ", font: "Arial", size: 14, color: BODY }),
      new TextRun({ children: [PageNumber.TOTAL_PAGES], font: "Arial", size: 14, color: BODY }),
    ] })] });
}

const sanitiseFile = (title) => title.replace(/\s*\/\s*/g, " - ");

function buildITR(spec) {
  let sect = 0;
  const children = [itrBanner(spec.docNo, spec.docTitle), spacer(120), body(t(spec.intro))];
  if (spec.warning) { children.push(warningBox(spec.warning), spacer(80)); }
  if (spec.caution) { children.push(cautionBox(spec.caution), spacer(80)); }

  sect += 1;
  children.push(formH(`${sect}. ${spec.detailTitle}`), detailTable(spec.detailTitle, spec.details), spacer(120));

  sect += 1;
  children.push(formH(`${sect}. INSPECTION CHECKLIST`), checklistTable(spec.checklist), spacer(120));

  if (spec.test) {
    sect += 1;
    children.push(formH(`${sect}. ${spec.test.title}`));
    if (spec.test.equipLine) children.push(equipLine());
    children.push(testTable(spec.test.title, spec.test.rows), spacer(120));
    if (spec.testCaution) { children.push(cautionBox(spec.testCaution), spacer(80)); }
    if (spec.testNote) { children.push(noteBox(spec.testNote), spacer(80)); }
  }

  sect += 1;
  children.push(formH(`${sect}. COMPLETION`), commentsBlock(), spacer(160),
    body(t("I confirm that the work recorded above has been completed and inspected in accordance with the approved drawings, specifications and this inspection and test record.")),
    signoffTable(), spacer(120),
    noteBox(`This inspection and test record is completed together with the parent procedure ${spec.parent}. Acceptance criteria, tolerances and hold points are defined in that procedure and in the client's approved ITP. Confirm the client's endorsed acceptance criteria before this record is issued as controlled on an engagement.`));

  const doc = new Document({
    creator: ENTITY.name, title: spec.docTitle, description: `B2BEM controlled form ${spec.docNo}`,
    styles: { default: { document: { run: { font: "Arial", size: 20, color: BODY } } } },
    sections: [{
      properties: { page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: M_TOP, right: M_LR, bottom: M_BOT, left: M_LR, header: 113, footer: 454 } } },
      headers: { default: makeHeader(spec.docNo, spec.docTitle) },
      footers: { default: itrFooter(spec.docNo) },
      children,
    }],
  });

  const file = `${spec.docNo} - ${sanitiseFile(spec.docTitle)}.docx`;
  return Packer.toBuffer(doc).then(buf => { fs.writeFileSync(file, buf); console.log("OK", file, buf.length); });
}

module.exports = { buildITR, sanitiseFile, formH, detailTable, checklistTable, testTable, itrBanner, itrFooter };
