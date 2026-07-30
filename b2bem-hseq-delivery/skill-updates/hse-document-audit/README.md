# hse-document-audit skill — proposed updates (30/07/2026)

## What this folder is

These are **proposed** replacement files for the installed `hse-document-audit`
skill. This environment cannot write to the user's skill store — the live
skill lives outside this repository's working tree, at
`/root/.claude/skills/hse-document-audit/` — so the updated files are staged
here instead, for K. Duffy to review and apply.

## What changed and why

The monthly HSE document audit (Weekly Review Mode, SKILL.md Section 5) now
also generates ISO 9001 quality evidence. Each monthly cycle:

1. Completes **B2BEM-QA-FRM-007 — Monthly HSEQ Document Audit Checklist**
   (built this cycle; see `02. HSEQ/04. Forms & Templates/01.Templates/03. QA/`
   in the delivery folder).
2. Covers ISO 9001:2015 clauses 4–10 (Section B of the checklist) alongside
   the existing HS/E document control checks (Section A) — register vs disk
   reconciliation, naming/template conformance, review-date currency,
   superseded-document handling, folder-routing correctness, backup hygiene.
3. Issues the month's HS-REP audit note (Compliance Report) with its
   Regulatory Gaps and ISO Conformance Gaps sections drawn directly from the
   completed checklist.
4. Logs every finding (NCR / OBS / OFI) from the checklist's Section C to
   `QA-REG-002` (Continuous Improvement Register).

### Files in this folder

| File | Change |
|---|---|
| `SKILL.md` | Full-file replacement. Section 5 (Weekly Review Mode) gains two new steps (complete QA-FRM-007; log findings to QA-REG-002) and an expanded Step 4 describing the ISO 9001 cl.4–10 checks. Section 2 marks `iso-audit-criteria.md` as mandatory reading for a monthly cycle run (was "load as needed"). Section 8 (Filing Locations) gains a row for QA-FRM filing. Everything else — Sections 1, 3, 4, 6, 7, the regulatory basis, and the 6-step single-document workflow — is unchanged from the installed skill. |
| `references/iso-audit-criteria.md` | Full-file replacement. Sections 1–4 are unchanged **except** two clause rows added to the Section 3 ISO 9001 table that were missing before this update: cl.6.1 (risk and opportunities) and cl.8.3 (design and development) — both needed because the monthly checklist now checks COR-REG-007 and COR-PRO-012 against them, and neither clause had a row in this reference before. A new Section 5 maps B2BEM-QA-FRM-007's Section B check items to ISO 9001 clauses and their B2BEM evidence source (document/register), so an auditor completing the checklist has one table to follow. |

### Not included in this update

`references/weekly-review.md`, `references/regulatory-framework.md`,
`references/language-standards.md`, and `references/package-register.md` are
**not** modified here — only `SKILL.md` and `iso-audit-criteria.md` were in
scope for this build. `weekly-review.md` in particular still describes the
detailed step-by-step mechanics of Weekly Review Mode (subagent dispatch,
Compliance Report structure) without mentioning QA-FRM-007; the new SKILL.md
Section 5 steps summarise the addition at the top level, but a full
`weekly-review.md` update (adding QA-FRM-007 as an explicit step, and
updating the Compliance Report section structure to cite it) would make the
detailed workflow doc consistent with SKILL.md and is recommended as a
follow-on edit before this goes into daily use.

### An open item flagged, not fixed, in this update

`SKILL.md` Step 4 (Section 3) still contains the pre-existing formatting
checklist for a coloured 3-cell header (1800 Navy + 5426 Navy + 1800 Orange =
9026 DXA). This contradicts the header actually defined in the current
b2bem-documents skill (a light, borderless 3-cell header summing to 9638
DXA). This update adds a CAUTION note flagging the conflict at that point in
the file, but does not resolve it — reconciling the two specs is a decision
for whoever owns both skills, not something to silently overwrite here. See
`wave3b-findings.md` in the build notes for the full detail.

## How to apply this proposal

1. Open the live skill at `/root/.claude/skills/hse-document-audit/` in the
   environment that hosts it (this repository's working tree does not
   contain the installed skill — it is outside this project).
2. Back up the current `SKILL.md` and `references/iso-audit-criteria.md`.
3. Replace them with the two files in this folder.
4. Leave every other file under `references/` as-is (see "Not included"
   above).
5. Optionally, action the `weekly-review.md` follow-on update and the header
   reconciliation noted above before the next monthly cycle runs.
