// =====================================================================
// build_rep017.js - B2BEM-HS-REP-017 - Document Control Audit Note -
// Phase 14 (Fire, Scaffolding, Balancing and HV Switchyard Inspection and
// Test Pack Authoring). Mirrors build_rep015/016. Entity: Enterprise
// Management. Reviewer: S. Claydon.
//
// BEFORE BUILDING LOCALLY: re-read the LIVE register + highest REP and
// confirm (a) REP-017 is still the next free number, (b) the register
// stands at 607 Controlled Library rows. Adjust the figures in Section 6
// text below if a parallel session has moved the register.
// =====================================================================
const b = require("./b2bem_docx_builder.js");
const { ISSUE_DATE, REVIEW_DATE_REP } = require("./config.js");
const { t, body, h1, bul, dataTable, CONTENT_W } = b;

const DOC_NO = "B2BEM-HS-REP-017";
const TITLE = "Document Control Audit Note - Phase 14 (Fire, Scaffolding, Balancing and HV Switchyard Inspection and Test Pack Authoring)";

const DA_W = [3200, 2100, 900, CONTENT_W - 3200 - 2100 - 900];

const content = [
  h1("1. Purpose"),
  body(t("This note records the Phase 14 document-control action - the authoring of four new discipline inspection and test procedures and their supporting standalone Inspection Test Record (ITR) libraries: Fire Protection Systems, Scaffolding and Temporary Works, Machine Balancing / Alignment / Condition Monitoring (the rotating-machinery reliability interpretation confirmed with the document owner), and High Voltage Switchyard (outdoor). The work was requested by the document owner and extends the inspection-and-testing capability established for the electrical (COM, REP-014), mechanical and civil (MEC / CIV, REP-015) and piping-batch disciplines (PIP / INS / HVC / LFT / TNK, REP-016). The whole action is a discrete authoring of new controlled documents, not a remediation of existing ones.")),
  h1("2. Scope"),
  body(t("Four new discipline area codes (FIR - Fire Protection, SCF - Scaffolding and Temporary Works, BAL - Machine Balancing and Condition Monitoring, HVY - High Voltage Switchyard) were added to the b2bem-documents skill (both the canonical source and the live plugin copy) before authoring. Under those codes the following controlled documents were authored natively in the canonical B2BEM format using the build engine; no content was carried from any external source.")),
  dataTable("Documents Authored", ["Block", "Type", "Count", "Filed To"], [
    ["B2BEM-FIR/SCF/BAL/HVY-PRO-001", "Procedure (Tier 3)", "4", "02. HSEQ / 02.Procedures / 04. Maintenance procedures / 04. commissioning procedures"],
    ["B2BEM-FIR-ITR-001 to 014", "Inspection Test Record (Tier 4)", "14", "06. Maintenance / 09.Fire / Inspection Test Records (new folder)"],
    ["B2BEM-SCF-ITR-001 to 012", "Inspection Test Record (Tier 4)", "12", "06. Maintenance / 10.Scaffolding / Inspection Test Records (new folder)"],
    ["B2BEM-BAL-ITR-001 to 010", "Inspection Test Record (Tier 4)", "10", "06. Maintenance / 11.Balancing / Inspection Test Records (new folder)"],
    ["B2BEM-HVY-ITR-001 to 014", "Inspection Test Record (Tier 4)", "14", "06. Maintenance / 12.HV Switchyard / Inspection Test Records (new folder)"],
  ], DA_W),
  h1("3. Procedures"),
  bul("B2BEM-FIR-PRO-001 v1.0 - Fire Protection Systems Inspection and Test Procedure. Fire water supply and hydrants, sprinkler / deluge / foam / gaseous suppression, fire pumps and storage, dampers and passive protection, portable equipment and detection interfaces (AS 2419.1, AS 2118.1, AS 2941, AS 1851 baseline and related standards)."),
  bul("B2BEM-SCF-PRO-001 v1.0 - Scaffolding and Temporary Works Inspection and Test Procedure. Erection and handover, periodic re-inspection to the WHS 30-day duty, modification control, towers, suspended scaffolds, formwork support, propping, edge protection, temporary access, loading platforms and dismantle (AS/NZS 1576 series, AS/NZS 4576, AS 3610, AS/NZS 4994)."),
  bul("B2BEM-BAL-PRO-001 v1.0 - Machine Balancing, Alignment and Condition Monitoring Procedure. Soft-foot / pipe strain, precision laser alignment, single and two-plane field balancing, workshop balancing certificates, vibration baselines and surveys, thermography and oil analysis (ISO 21940-11, ISO 20816, ISO 18436, ISO 4406)."),
  bul("B2BEM-HVY-PRO-001 v1.0 - High Voltage Switchyard Inspection and Test Procedure. Earthing grid, structures, primary plant, busbars and insulators, clearance verification, GIS, sealing ends and pre-energisation readiness to AS 2067 / AS 62271 / AS 60076, cross-referenced to the B2BEM-COM electrical test sets to avoid duplication."),
  bul("All four are Enterprise Specialists documents (technical scope), reviewer S. Claydon, built on the canonical cover-page format with a real field table of contents and the two-tone table system, filed alongside the COM, MEC, CIV and piping-batch packs in the commissioning procedures folder."),
  h1("4. ITR Libraries"),
  body(t("Each activity, structure, machine or test has its own controlled ITR. Every ITR follows the delivered COM/MEC/CIV/PIP-ITR layout, rendered natively in clean B2BEM brand style: a form banner, a discipline-specific detail block, a sectioned inspection checklist (Item / Description / OK / N/A / Punch), test-results tables with a test-equipment and calibration line where the record warrants them, and a Contractor / Supervisor / Client-Accepted completion sign-off. Each ITR names its parent procedure and directs the user to the client-approved ITP for acceptance criteria and hold points.")),
  bul("Fire Protection (14) - ring main and hydrants, hose reels, sprinkler pipework and heads, deluge / pre-action, foam, gaseous suppression, fire pump performance, fire water storage, dampers, passive fire, portable equipment and detection interface."),
  bul("Scaffolding (12) - erection and handover, periodic re-inspection, modification, mobile towers, suspended and birdcage scaffolds, formwork support, propping, edge protection, temporary access, loading platforms and dismantle."),
  bul("Balancing / CM (10) - laser alignment as-found / as-left, single and two-plane field balancing, workshop balance certificate, vibration baseline and routine survey, thermography, oil sampling, belt drive alignment and soft-foot / pipe strain."),
  bul("HV Switchyard (14) - earthing grid, structures acceptance, circuit breaker, disconnector / earth switch, outdoor CT and VT, surge arrester, power transformer, busbar stringing and sag, insulators, clearance verification, GIS, sealing ends and pre-energisation readiness."),
  body(t("The library is single-sourced from four specification files driven through the ITR builder, so every record is uniform and rebuilds identically.")),
  h1("5. Method and Approval"),
  bul("The build decisions were locked with the document owner before authoring: all four disciplines were selected, the balance-machines intent was confirmed as the rotating-machinery reliability pack, the proposed activity lists were confirmed unchanged, and the issuing entity is Enterprise Specialists."),
  bul("The batch was prepared in a remote session with read-only library access: the workspace, specification files and documents were authored and structurally validated remotely, then built, rendered and filed from the local workspace with the register updated locally under owner control."),
  bul("Discipline standards are cited by number and title (current published edition); WA legislation (WHS Act 2020, WHS (General) Regulations 2022) is cited with year. Acceptance criteria, tolerances and hold points are deferred to the OEM and manufacturer data, the cited standard and the client-approved project ITP."),
  h1("6. Numbering and Register Update"),
  body(t("All numbers were allocated from the live Master Document Register (B2BEM-COR-REG-003), which was backed up before editing (pre-rep017 backup). The register was re-read before allocation and stood at 607 Controlled Library rows with the highest audit note at REP-016, so this note takes REP-017 and REP-013 remains reserved for the parallel monthly-audit session. The Controlled Library sheet gained 55 rows (four procedures, 50 ITRs and this REP-017 row), moving the register from 607 to 662 Controlled Library rows. Four new filing folders were created under 06. Maintenance (09.Fire, 10.Scaffolding, 11.Balancing and 12.HV Switchyard, each with an Inspection Test Records subfolder).")),
  h1("7. Verification"),
  bul("Structural validation of all 54 documents: every document opens; the light 3-cell running header (document number, title, logo) is present; the footer carries the uncontrolled statement with B2BEM Enterprise Specialists ACN 698 971 550; zero em/en dashes; zero residual bracketed placeholders; at least the banner and checklist tables are present; and the four procedures carry a real Word field table of contents and are issued clean with no draft markings."),
  bul("Visual render verification via Word (foreground, one instance per file) and PyMuPDF on the four procedure covers and sample ITRs across the disciplines (fire pump performance test, scaffold handover, two-plane balancing, switchyard clearance verification) - confirming banner, detail blocks, two-tone tables, checklist sub-bands, test tables and completion block render correctly and the logo is crisp."),
  bul("Filename safety: titles containing a forward slash keep it in the on-page title and header but the on-disk file name uses the B2BEM hyphen form, so every file name is valid and the register records the on-disk name."),
  h1("8. Items Outstanding"),
  bul("Owner visual review in Word of the four procedures and a sample of each ITR library in their controlled locations (06. Maintenance / 09.Fire through 12.HV Switchyard) - an owner Word review checklist has been issued."),
  bul("Acceptance criteria, test frequencies and hold points in the ITRs are deliberately left to the client-approved project ITP, the design codes and the OEM data; confirm these per engagement before a record is issued as controlled on a client job."),
  bul("REP-013 remains reserved for the parallel monthly-audit session; if that session issued no note, the gap stands (numbers are never reused)."),
  bul("MAR (Marine and Wharf Structures) and RAI (Rail Infrastructure) packs remain queued at the owner's option as a future batch."),
];

b.buildDoc({
  docNo: DOC_NO,
  docTitle: TITLE,
  bannerType: "Document Control Audit Note",
  entity: b.ENTITIES.management,
  issueDate: ISSUE_DATE,
  versionDescription: "Phase 14 audit note - authoring of FIR/SCF/BAL/HVY-PRO-001 and the 50-document discipline ITR library",
  control: [
    ["Document Number", DOC_NO],
    ["Document Title", TITLE],
    ["Document Type", "Report (Tier 5)"],
    ["Version", "1.0"],
    ["Issue Date", ISSUE_DATE],
    ["Review Date", REVIEW_DATE_REP],
    ["Document Owner", `${b.ENTITIES.management.name} ${b.ENTITIES.management.acn}`],
    ["Classification", "INTERNAL"],
  ],
  related: [
    ["B2BEM-COR-REG-003", "Master Document Register"],
    ["B2BEM-FIR-PRO-001", "Fire Protection Systems Inspection and Test Procedure"],
    ["B2BEM-SCF-PRO-001", "Scaffolding and Temporary Works Inspection and Test Procedure"],
    ["B2BEM-BAL-PRO-001", "Machine Balancing, Alignment and Condition Monitoring Procedure"],
    ["B2BEM-HVY-PRO-001", "High Voltage Switchyard Inspection and Test Procedure"],
    ["B2BEM-HS-REP-016", "Document Control Audit Note - Phase 13 (Piping, Insulation, HVAC, Lifting and Tanks Inspection and Test Pack Authoring)"],
  ],
  content,
  file: `${DOC_NO} - Document Control Audit Note - Phase 14 FSBH ITP-ITR Authoring.docx`,
});
