---
name: hse-document-audit
description: >
  Audit and correct HSE documents for B2BEM. Triggers when the user asks to
  review, audit, check, or fix any HSE document, safety procedure, management
  plan, or compliance pack — even without the word "audit". Also runs a full
  weekly review when the user says "run the weekly HSE audit". Each monthly
  cycle of that review additionally completes B2BEM-QA-FRM-007 to generate
  ISO 9001 quality evidence alongside the existing HS/E document checks.
metadata:
  proposed_update: 2026-07-30 — adds ISO 9001 quality-evidence coverage
    (B2BEM-QA-FRM-007) to the monthly cycle of Weekly Review Mode. See the
    README in this delivery folder for how to apply this proposal to the
    installed skill.
  triggers:
    - "audit this HSE document"
    - "check this procedure"
    - "review this management plan"
    - "fix this safety doc"
    - "run the weekly HSE audit"
    - any HSE document, safety procedure, PHMP, MSMS, management plan, or
      compliance pack presented for review
  depends_on:
    - b2bem-documents
    - docx
    - stop-slop
    - xlsx (weekly review only)
---

# HSE Document Audit Skill

Audit and correct B2BEM HSE documents against:
- Work Health and Safety Act 2020 (WA)
- WHS (Mines) Regulations 2022 (WA)
- WHS (General) Regulations 2022 (WA)
- ISO 45001:2018, ISO 45003:2021, ISO 9001:2015

**For deep reference, see:**
- `references/regulatory-framework.md` — legislation, legacy citations, duty holders, regulation checklist
- `references/iso-audit-criteria.md` — ISO clause structures and common conformance gaps (no verbatim standard text); Section 5 maps B2BEM-QA-FRM-007 to ISO 9001 clauses 4–10
- `references/language-standards.md` — Tier 1 WA mining terminology, stop-slop rules
- `references/package-register.md` — sellable HSE package compositions and register structure
- `references/weekly-review.md` — weekly audit workflow, parallel subagent dispatch, output files

---

## 1. Mode Selection

**Check first:** does the user's message contain "run the weekly HSE audit"?

- **Yes** → go to Section 5 (Weekly Review Mode — this is also the monthly HSEQ / ISO 9001 quality-evidence cycle, see Section 5)
- **No** → go to Section 3 (Single Document Audit)

---

## 2. Pre-Audit Setup

Before auditing any document, load these skills:
1. Read `b2bem-documents` SKILL.md (document structure and formatting spec)
2. Read `docx` SKILL.md (docx build/edit pattern)
3. Read `stop-slop` SKILL.md (language rules)
4. Read `references/regulatory-framework.md` (legislation and citation rules)

Load additional references only as needed:
- `references/iso-audit-criteria.md` — when auditing content completeness against ISO clauses. **Mandatory** (not optional) for every Weekly Review Mode / monthly cycle run — see Section 5 Step 4.
- `references/language-standards.md` — when rewriting prose
- `references/package-register.md` — weekly review only
- `references/weekly-review.md` — weekly review only

---

## 3. Single Document Audit — 6-Step Workflow

Run all 6 steps on every document. Do not skip steps for short or simple documents.

### Step 1 — Classify the document

Determine: is this a B2BEM controlled document, or a client document?

**B2BEM controlled document indicators:**
- Filename matches `B2BEM-[AREA]-[TYPE]-[NNN]` format
- Header contains "B2BEM" or entity name (Enterprise Management / Enterprise Specialists)
- Document Control Table present

**If B2BEM controlled:** apply the b2bem-documents skill in full for Steps 4 and 6:
- Correct document numbering (B2BEM-[AREA]-[TYPE]-[NNN] format)
- Correct header (3-cell: 1800 Navy + 5426 Navy + 1800 Orange = 9026 DXA)
- Correct footer (entity name + ACN + uncontrolled statement + page number)
- Document Control Table present with correct fields — NO ISO Reference row
- Five-tier hierarchy respected
- Correct filing location

**If client document:** apply regulatory and ISO checks (Steps 2 and 3) and language pass (Step 5). Do not apply B2BEM document numbering or branding. Note in the change log that document structure follows client system.

---

### Step 2 — Content completeness

Check mandatory content against the regulatory basis for this document type.

Read `references/regulatory-framework.md` Section 5 (regulation checklist) and `references/iso-audit-criteria.md` Section 4 (document-type mapping) to identify which obligations apply.

**List every missing mandatory element.** Regulatory gaps are always Major Issues.

Common mandatory content gaps:
- MSMS documents missing r.622 content items
- Emergency plans missing Schedule 22 content
- PHMPs not covering all applicable Schedule 19 hazards
- No SSE identified where r.675ZH applies
- Psychosocial hazards not addressed where required
- Hierarchy of controls not followed (elimination before admin before PPE)
- Objectives stated without measurable indicators or timelines (ISO 45001 cl.6.2)
- Competence requirements not specified (ISO 45001 cl.7.2)
- Management of change process absent (ISO 45001 cl.8.1.3)
- Contractor management absent (ISO 45001 cl.8.1.4)
- Compliance evaluation frequency not defined (ISO 45001 cl.9.1.2)

---

### Step 3 — Accuracy check

**Legislation citations:**
- Identify any legacy citations: WSH Act, OSH Act 1984, MSIA 1994, MSIR 1995, OSH Regulations 1996
- **HOLD POINT:** Before asserting any citation is wrong, web-search the current version on legislation.wa.gov.au. Confirm currency at audit runtime.
- Replace legacy citations with correct current instruments
- Verify regulation numbers match the claimed requirement
- Check that mine-specific obligations cite Mines Regulations (not General Regulations) and vice versa

**Statutory positions:**
- Verify position titles match Schedule 26 of WHS (Mines) Regulations 2022
- Flag any MSIA 1994 position titles still in use
- Verify SSE is named or referenced where r.675ZH applies

**Defined terms:**
- Check definitions match those in WHS (Mines) Regulations 2022 for mine documents
- Flag any self-created definitions that conflict with statutory definitions
- Particularly check: `administrative control`, `engineering control`, `competent person`, `confined space`, `earthmoving machinery`, `externally-controlled plant`

**Other accuracy checks:**
- Referenced document numbers exist in the current document register
- Review dates have not passed without review
- Role titles match current organisation chart (if known)
- Dates are DD/MM/YYYY format

**Rule:** Never delete inaccurate content and leave blank. Replace it with correct content. Record the replacement in the change log with a source citation.

---

### Step 4 — Formatting check

Apply b2bem-documents spec to B2BEM controlled documents:

- [ ] Header: 3-cell table (1800 Navy + 5426 Navy + 1800 Orange = 9026 DXA) — correct entity name in left cell
- [ ] Footer: entity name + ACN + "UNCONTROLLED DOCUMENT WHEN PRINTED" + page number
- [ ] Document Control Table: present; NO ISO Reference row
- [ ] Document Control Table fields: Document Number, Title, Version, Issue Date, Review Date, Document Owner, Supersedes, Related Documents, Filing Location, Classification
- [ ] Review and Approval Table present
- [ ] Version History Table present
- [ ] Document number matches header, footer, filename, and document control table
- [ ] Fonts: Arial throughout; H1 bold 14pt Navy UPPERCASE with orange bottom border; Body 10pt dark grey

**CAUTION (open item — not corrected in this update):** the coloured 3-cell header spec above (1800 Navy + 5426 Navy + 1800 Orange = 9026 DXA) does not match the header currently defined in the b2bem-documents skill (Section 8: a light, borderless 3-cell header — doc number · title · logo/wordmark — summing to 9638 DXA, no fill). Confirm which spec is current against the b2bem-documents skill and the live layout exemplar it names before auditing any document's header. Do not apply this checklist item until reconciled — see the monthly-audit findings note dated 30/07/2026 for detail.

Rebuild non-conforming .docx files using the docx skill and b2bem-documents build pattern.

---

### Step 5 — Language pass

Apply `references/language-standards.md` rules to all body text:

- Replace generic terms with correct Tier 1 WA mining terminology
- Apply stop-slop rules: active voice, no adverbs, no em-dashes, cut filler phrases
- Ensure every acronym is defined on first use in body text
- Verify warning/caution/note callouts use standardised format
- Score rewritten prose (language-standards.md Section 4); revise if below 35/50

---

### Step 6 — Output

For each document, produce:

**1. Corrected .docx**
- Save to the original filing location
- Increment version number (minor revision: +0.1; major scope/structure change: +1.0)
- Update Version History Table: version, today's date, "Audit corrections — see change log", auditor name

**2. Change log table** (append as document appendix; also return in audit summary):

| Location | What Was Wrong | Replacement | Source |
|----------|---------------|-------------|--------|
| Document Control Table | ISO Reference row present | Row removed | b2bem-documents skill — ISO Reference row must not appear |
| Section 3, para 2 | Cited "Mines Safety and Inspection Act 1994" | "Work Health and Safety Act 2020 (WA) and Work Health and Safety (Mines) Regulations 2022" | WHS (Mines) Regs 2022 r.716; MSIA 1994 repealed |

---

## 4. Audit Summary

Return after completing the 6-step audit:
- Document number and title
- Audit result: **Pass** / **Minor Issues** / **Major Issues**
- Count of changes by category (formatting, citation corrections, content additions, language)
- Full change log table
- Items requiring Kyron's decision (scope questions, missing information not determinable from the document)

**Major Issues** = change necessary to avoid regulatory non-compliance (wrong Act, missing mandatory content, incorrect statutory position).
**Minor Issues** = formatting, language, or preferred-but-not-mandatory content changes.
**Pass** = no issues found, or cosmetic changes only.

For a monthly cycle run (Section 5), the audit summary also reports the ISO 9001 quality-clause results recorded on B2BEM-QA-FRM-007 alongside the HS/E results — see Section 5 Step 4.

---

## 5. Weekly Review Mode

Trigger: user says "run the weekly HSE audit"

Follow the full workflow in `references/weekly-review.md`:
1. Enumerate all documents in `C:\Users\B2BEM\B2BEM\B2BEM - Internal\02 1.HSEQ`
2. Dispatch parallel subagents — one per subfolder batch
3. Update `B2BEM HSE Package Register.xlsx` (xlsx skill)
4. **Complete B2BEM-QA-FRM-007 (Monthly HSEQ Document Audit Checklist)** — this is the monthly ISO 9001 quality-evidence cycle layered onto the same review:
   - **Section A** — the existing HS/E document control checks: register vs disk reconciliation, naming/template conformance, review-date currency, superseded-document handling, folder-routing correctness, backup hygiene. Populate from the Step 1–2 findings above rather than re-sampling separately.
   - **Section B** — ISO 9001:2015 quality-clause checks, clauses 4–10, sampled alongside the Step 2 document audits. Read `references/iso-audit-criteria.md` Section 5 (ISO 9001 clause-to-evidence mapping) before completing this section: cl.4 context/scope (IMS Manual COR-MAN-001 review date and scope statement), cl.5 policy (COR-POL-001 displayed, signed, current), cl.6 objectives and risk (current month's data in QA-REG-001; risk register COR-REG-007 reviewed/updated), cl.7 competence and document control (HR-REG-002, HS-PRO-019 compliance), cl.8 operational records sampled (job records COR-PRO-009; design records COR-PRO-012 where design work occurred; purchasing COR-PRO-010; nonconforming outputs COR-PRO-011 section 6.1), cl.9 monitoring (QA-REG-002 currency, audit schedule QA-REG-003 on track, client feedback logged), cl.10 corrective actions (on due date, or closed with effectiveness reviewed).
   - **Section C** — log every finding (NCR / OBS / OFI) with its type, owner, and due date.
5. **Log every Section C finding on `QA-REG-002` (Continuous Improvement Register)**, using the xlsx skill, and record the QA-REG-002 reference back onto the completed QA-FRM-007.
6. **Issue the month's HS-REP audit note from the QA-FRM-007 results** — produce the B2BEM-formatted Compliance Report (.docx via docx skill), drawing Section 5 (Regulatory Gaps) and Section 6 (ISO Conformance Gaps) of that report directly from the completed checklist, per `references/weekly-review.md` Section 2 Step 4.

**First run:** Run the first-run interview in `references/package-register.md` Section 2 to confirm package compositions before building the register. On the first monthly QA-FRM-007 run, confirm the audit month, auditor, and reviewer with the user before filing the completed checklist.

---

## 6. ISO Copyright Constraint

ISO 45001:2018, ISO 45003:2021, and ISO 9001:2015 are copyrighted. This skill and all documents it produces — including B2BEM-QA-FRM-007 — must not reproduce verbatim ISO clause text. Evidence-reference cells on the checklist record which B2BEM document or register was sighted, never quoted standard wording.

**HOLD POINT:** Before quoting or paraphrasing any ISO clause in an audited document or change log, confirm wording against B2BEM's licensed copies.

---

## 7. Standards Folder

B2BEM's licensed regulatory documents are at:
`C:\Users\B2BEM\B2BEM\B2BEM - Internal\02 1.HSEQ\05. Regulations & Standards`

Access via SharePoint MCP when source verification is needed. Prefer source material over training knowledge where they conflict.

---

## 8. HSE Filing Locations

| Document Type | Path within `02 1.HSEQ` |
|--------------|------------------------|
| Policies | `01.Policies` |
| HSE Procedures | `02.Procedures / 01.HSE Procedures / 01. Procedures` |
| Management Plans | `03. Management plans` |
| HSE Forms and Templates | `04. Forms & Templates / 01.Templates / 01. HSE` |
| **QA Forms (QA-FRM, incl. B2BEM-QA-FRM-007)** | `04. Forms & Templates / 01.Templates / 03. QA` — filed under Templates, not Forms; do not route to the HSE forms path above |
| Package Register | `02 1.HSEQ` root |
| Compliance Reports | `02 1.HSEQ` root |
