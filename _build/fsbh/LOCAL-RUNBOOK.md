# FSBH batch - local (Windows) runbook

**Batch:** FIR / SCF / BAL / HVY inspection-and-test packs (Phase 14, REP-017).
**Prepared:** 13-14/07/2026 in a remote session with read-only SharePoint access.
All content is authored, built and structurally validated. This runbook is the
Windows-side completion: rebuild with the real logo, Word render / eyeball,
file, register, REP-017 and owner checklist.

**Owner decisions locked (13/07/2026):** all four disciplines; BAL = rotating-
machinery balancing / alignment / condition monitoring; activity lists as
proposed (14 / 12 / 10 / 14); entity B2BEM Enterprise Specialists ACN 698 971 550;
Author K. Duffy, Reviewer S. Claydon; delivery via this git branch.

## Builder provenance (read once)

The remote connector could not download `.js` files, so
`b2bem_docx_builder.js` and `b2bem_itr_builder.js` in this workspace were
**reimplemented faithfully from `references/build.md`** (the canonical standard
the originals were written from) plus the rendered PIP-ITR exemplars. All 55
documents build and pass the build.md section 9 structural checks. If you
prefer the on-disk canonical builders instead:
- `b2bem_docx_builder.js` - drop in `_build\piping\b2bem_docx_builder.js`
  (same `buildDoc(cfg)` shape; this copy adds `entity` / `issueDate` /
  `versionDescription` cfg fields the drop-in may expect inline - reconcile).
- `b2bem_itr_builder.js` - the spec shape here is documented at the top of the
  file; the mecciv builder's spec shape may differ. Adapt in `build_bulk.js`
  only (one mapping point).
The pragmatic path: build with the shipped builders, then eyeball a rendered
FSBH ITR next to a filed PIP ITR. They should be visually identical; escalate
any difference to the owner review checklist rather than blocking the batch.

## Steps

### 1. Stage the workspace
1. Copy this whole `fsbh` folder to
   `02. HSEQ\09. HSE Monthly doc audits\_build\fsbh\`.
2. Copy `b2bem_logo.png` from `_build\piping\` (or `_build\mecciv\`) into
   `_build\fsbh\`. **The remote build used the wordmark fallback - the batch
   MUST be rebuilt with the logo present.**
3. `npm install docx@9` in the workspace (or copy `node_modules` from
   `_build\piping\`).

### 2. Verify live state (do not skip)
1. Re-read the LIVE `B2BEM-COR-REG-003`: expect **607 Controlled Library rows**
   and highest audit note **REP-016** (REP-013 reserved). A monthly-audit
   session may be active - if the numbers moved, adjust `build_rep017.js`
   Section 6 text (and the REP number everywhere, if 017 is taken).
2. Confirm `06. Maintenance\` still ends at `08.Tanks` so the new folders are
   `09.Fire`, `10.Scaffolding`, `11.Balancing`, `12.HV Switchyard`.
3. Set `ISSUE_DATE` (and review dates) in `config.js` to the actual issue date.

### 3. Patch the skill
Apply `SKILL-PATCHES.md` to BOTH skill copies (canonical + live plugin),
refresh the naming.md snapshot date.

### 4. Build
```
node build_bulk.js        # 50 ITRs
node build_pro_fsbh.js    # 4 procedures
node build_rep017.js      # REP-017 (after step 2 verification)
node emit_manifest.js     # manifest.json - 55 rows
python validate.py        # must be 0 failures
```
Outputs land in the workspace root (ignore/delete `preview-no-logo\` - those
are the remote no-logo previews for content review only; do NOT file them).

### 5. Render and eyeball (Word COM rules)
- FOREGROUND PowerShell only; ONE fresh Word instance per file;
  field-TOC docs (PROs + REP) render from a copy with `<w:updateFields/>`
  stripped (render_samples.ps1 does all of this).
- `powershell -ExecutionPolicy Bypass -File render_samples.ps1`
- `python render_png.py` then eyeball: banner, one table width, crisp logo,
  checklist sub-bands, sign-off block. Kill WINWORD if it wedges. No headless
  docx->PDF.
- Open one procedure in Word, accept the update-fields prompt, confirm the TOC
  paginates (Ctrl+A, F9).

### 6. File to SharePoint
- Procedures + REP-017: procedures to
  `02. HSEQ\02.Procedures\04. Maintenance procedures\04. commissioning procedures`,
  REP-017 to `02. HSEQ\09. HSE Monthly doc audits\`.
- Create `06. Maintenance\09.Fire\Inspection Test Records` (and 10/11/12
  equivalents) and file each discipline's ITRs per `manifest.json` `filing`.

### 7. Register (MDR)
1. Back up the live register as
   `B2BEM-COR-REG-003 - Master Document Register.pre-rep017-backup.xlsx`.
2. Re-read live once more (parallel sessions), then:
   `python append_mdr.py "<path to live register>"`.
   **First verify** the sheet name and column order in `append_mdr.py` against
   `_build\piping\append_mdr.py` / the live register header - this copy was
   reconstructed remotely.
3. Confirm 607 -> 662 rows.

### 8. Close out
- Send `FSBH-ITR Owner Word Review Checklist.md` to the owner (copy to
  `08. B2BEM Compliance document creaction\`).
- Stamp `NEXT-SESSION-PROMPT-fire-scaffold-balancing-hvyard-ITR.md` COMPLETE
  with the delivered counts (4 procedures + 50 ITRs, REP-017, 607 -> 662 rows).
