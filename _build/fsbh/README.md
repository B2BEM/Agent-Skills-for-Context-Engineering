# _build/fsbh - FIR / SCF / BAL / HVY inspection-and-test pack workspace

This folder is the build workspace for the B2BEM Phase 14 batch (REP-017):
four discipline inspection-and-test procedures and 50 ITRs for Fire
Protection (FIR), Scaffolding & Temporary Works (SCF), Machine Balancing &
Condition Monitoring (BAL) and High Voltage Switchyard (HVY).

It was prepared on this git branch because the authoring session ran in a
remote Linux container with read-only SharePoint access - the git branch is
the delivery vehicle to the owner's Windows environment, where the batch is
rebuilt with the brand logo, rendered via Word, filed and registered.
**It is not part of the Agent-Skills-for-Context-Engineering collection** and
should live only on this branch / PR until copied to
`02. HSEQ\09. HSE Monthly doc audits\_build\fsbh\`.

Start here: **LOCAL-RUNBOOK.md** (Windows-side completion steps).

| File | Purpose |
|---|---|
| `b2bem_docx_builder.js` | Controlled-document builder (buildDoc) - reimplemented from references/build.md |
| `b2bem_itr_builder.js` | ITR form builder (buildITR) - spec shape documented in-file |
| `specs_fir.js` / `specs_scf.js` / `specs_bal.js` / `specs_hvy.js` | The 50 ITR specifications (single source of truth) |
| `build_bulk.js` | Builds all 50 ITRs |
| `build_pro_fsbh.js` | Builds the four procedures |
| `build_rep017.js` | Builds the REP-017 audit note (verify live register first) |
| `emit_manifest.js` / `manifest.json` | 55 register rows for the MDR append |
| `append_mdr.py` | Appends manifest rows to the live register (verify column map first) |
| `validate.py` | Structural gate (build.md section 9 + ITR checks) - run after every build |
| `render_samples.ps1` / `render_png.py` | Word COM foreground render + PNG eyeball set |
| `config.js` | Issue / review dates - set before the final build |
| `SKILL-PATCHES.md` | Exact naming.md / SKILL.md edits for the four new area codes |
| `FSBH-ITR Owner Word Review Checklist.md` | Owner sign-off checklist |
| `preview-no-logo/` | Remote builds (wordmark fallback, no logo) - content review only, do NOT file |

Status at handover from the remote session: all 55 documents built and passed
`validate.py` (0 failures); numbering verified against the live register
(607 rows, REP-016 highest, REP-013 reserved; FIR/SCF/BAL/HVY unused;
`06. Maintenance` ends at `08.Tanks`).
