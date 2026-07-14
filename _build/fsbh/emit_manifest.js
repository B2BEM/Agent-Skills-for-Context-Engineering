// =====================================================================
// emit_manifest.js - emit manifest.json: one register row per document
// (4 procedures + 50 ITRs + REP-017), same row schema as the piping batch.
// append_mdr.py consumes this to append the Controlled Library rows.
// =====================================================================
const fs = require("fs");
const fir = require("./specs_fir.js");
const scf = require("./specs_scf.js");
const bal = require("./specs_bal.js");
const hvy = require("./specs_hvy.js");
const { sanitiseFile } = require("./b2bem_itr_builder.js");
const { ISSUE_DATE } = require("./config.js");

const PRO_FILING = "02. HSEQ\\02.Procedures\\04.Maintenance procedures\\04. commissioning procedures";
const ITR_FILING = {
  FIR: "06. Maintenance\\09.Fire\\Inspection Test Records",
  SCF: "06. Maintenance\\10.Scaffolding\\Inspection Test Records",
  BAL: "06. Maintenance\\11.Balancing\\Inspection Test Records",
  HVY: "06. Maintenance\\12.HV Switchyard\\Inspection Test Records",
};

const PROS = [
  ["B2BEM-FIR-PRO-001", "Fire Protection Systems Inspection and Test Procedure", "FIR"],
  ["B2BEM-SCF-PRO-001", "Scaffolding and Temporary Works Inspection and Test Procedure", "SCF"],
  ["B2BEM-BAL-PRO-001", "Machine Balancing, Alignment and Condition Monitoring Procedure", "BAL"],
  ["B2BEM-HVY-PRO-001", "High Voltage Switchyard Inspection and Test Procedure", "HVY"],
];

const rows = [];
PROS.forEach(([docNo, title, area]) => rows.push({
  docNo, title, area, type: "PRO", tier: "3", entity: "Specialists",
  filing: PRO_FILING, file: `${docNo} - ${title}.docx`,
  notes: `Authored ${ISSUE_DATE} (REP-017) - new discipline ${area} inspection and test procedure.`,
}));

[[fir, "FIR"], [scf, "SCF"], [bal, "BAL"], [hvy, "HVY"]].forEach(([specs, area]) => {
  specs.forEach((s) => rows.push({
    docNo: s.docNo, title: s.docTitle, area, type: "ITR", tier: "4", entity: "Specialists",
    filing: ITR_FILING[area], file: `${s.docNo} - ${sanitiseFile(s.docTitle)}.docx`,
    notes: `Authored ${ISSUE_DATE} (REP-017) - native B2BEM ITR. Parent: ${s.parent} v1.0.`,
  }));
});

rows.push({
  docNo: "B2BEM-HS-REP-017",
  title: "Document Control Audit Note - Phase 14 (Fire, Scaffolding, Balancing and HV Switchyard Inspection and Test Pack Authoring)",
  area: "HS", type: "REP", tier: "5", entity: "Management",
  filing: "02. HSEQ\\09. HSE Monthly doc audits",
  file: "B2BEM-HS-REP-017 - Document Control Audit Note - Phase 14 FSBH ITP-ITR Authoring.docx",
  notes: `Phase 14 audit note ${ISSUE_DATE}. Reviewer S. Claydon.`,
});

fs.writeFileSync("manifest.json", JSON.stringify(rows, null, 1));
console.log(`manifest.json written: ${rows.length} rows (expect 55).`);
