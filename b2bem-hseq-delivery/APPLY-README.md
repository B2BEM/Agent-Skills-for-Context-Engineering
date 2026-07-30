# Applying this delivery to SharePoint

This delivery was built in a cloud session that has **no write access** to the
"B2BEM - Internal" SharePoint library. `APPLY-TO-SHAREPOINT.ps1` is the delivery
mechanism: run it on the B2BEM machine where that library is synced via OneDrive,
and it copies the files in and appends the two registers for you.

## Prerequisites

- Windows, with the "B2BEM - Internal" SharePoint library synced via OneDrive
  (default expected location: `%USERPROFILE%\B2BEM\B2BEM - Internal`).
- Microsoft Excel installed (the script drives it via COM to edit the registers).
- The two live register files must be **available offline** (not OneDrive
  "cloud-only" placeholders) - right-click each in Explorer and choose
  "Always keep on this device" if they show the cloud icon.
- **Close Excel first.** If either register is already open in Excel, the script
  cannot get write access and will tell you so rather than guessing.
- Run from a PowerShell prompt (Windows PowerShell 5.1 or PowerShell 7+).

## Workflow: dry run first, always

1. Open PowerShell in this folder and run the script with no extra arguments:

   ```powershell
   .\APPLY-TO-SHAREPOINT.ps1
   ```

   This is a **dry run by default** - it prints exactly what it would do
   (every file it would copy or supersede, every register row it would append
   or skip, every amendment it would make) without changing anything on disk.
   It still opens the two live registers read-only to work out accurate
   append/skip/amend counts, but never writes or saves them.

2. Read the printed ledger carefully. In particular check:
   - Any `[WARNING]` lines (long paths, unmapped columns, cloud-only files).
   - Any `[MANUAL ACTION]` lines (documents not found in a register, ambiguous
     worksheets, amendments that don't match expected state).
   - The Step 4 summary counts.

3. Once you're happy with what it says it will do, re-run with:

   ```powershell
   .\APPLY-TO-SHAREPOINT.ps1 -DryRun:$false
   ```

   This performs the copy and the register updates for real.

4. Re-running the script again afterwards (dry run or apply) is safe - it is
   idempotent. Files that already match are superseded-then-copied again
   (see below), and register rows/amendments already applied are detected
   and skipped or reported as already-current.

## Parameters

| Parameter | Default | Purpose |
|---|---|---|
| `-DeliveryRoot` | the script's own folder | Where the delivered `02. HSEQ` tree lives |
| `-LibraryRoot` | `%USERPROFILE%\B2BEM\B2BEM - Internal` | The synced SharePoint library root. The script aborts with a clear message if this path does not exist |
| `-DryRun` | `$true` | Set to `$false` (as `-DryRun:$false`) to actually apply changes |

## What it does

**Step 1 - file copy.** Walks `02. HSEQ` in the delivery folder (skipping the
`_register-updates` folder - see below) and copies every file to the same
relative path under the library, creating any missing folders along the way.
If a target file already exists, the **existing** file is copied first into a
`_superseded\2026-07-30-pre-apply\` folder next to it (name preserved; a
numeric suffix is added if that would collide with an earlier backup from the
same run), then the new file overwrites it. Nothing is ever deleted. Paths
over 250 characters print a warning but are not skipped.

**Step 2 - QA-REG-002 (Continuous Improvement Register).** Backs up the live
register next to itself with a timestamp, then appends the new NCR/OBS/OFI
findings rows from the HS-REP-022 update pack. Columns are matched **by header
name**, not position. Rows whose REF NO already exists in the live register
are skipped (idempotent). The worksheet and header row are located
automatically by scanning for a row containing both "REF NO" and "FINDING".

**Step 3 - COR-REG-003 (Master Document Register).** Backs up the live
register, then:
- Appends the five/eight new document rows from the pack's "Rows to Add"
  sheet to the Controlled Library worksheet (again matched by header name,
  skipping document numbers already present).
- Applies the "Rows to Amend" sheet: for each listed document, updates only
  its Version and revision-date cells. If the live version doesn't match what
  the pack expected, or the document isn't found at all, the script does
  **not** guess - it prints a `MANUAL ACTION` warning instead and leaves that
  row untouched.
- If the Controlled Library worksheet/header row cannot be confidently
  identified, the whole register-3 step aborts with an instruction to apply
  the update pack by hand rather than risk writing to the wrong sheet.

**Step 4 - summary.** Prints totals (files copied, rows appended/skipped,
amendments made, warnings) plus the manual follow-ups below.

## What this script deliberately does NOT do

- **No deletions, ever.** Existing files and register rows are backed up or
  superseded, never removed.
- **No signatures.** The delivered documents issue "APPROVED PENDING
  SIGNATURE" - a human still signs them.
- **No SharePoint / Microsoft Graph API calls.** Everything goes through the
  OneDrive-synced folder on disk, using plain file copies and local Excel COM
  automation.
- **No copy of the `skill-updates\` or `_register-updates\` folders.**
  `skill-updates\` is for the local Claude skill store, not SharePoint, and is
  never touched. `_register-updates\` holds the two workbooks this script
  reads from - their *rows* are applied to the live registers, but the
  workbook files themselves are not copied into the library as-is.

## Manual follow-ups (every run)

- **Signatures.** K. Duffy and S. Claydon still need to sign the
  Author/Reviewer fields on every document this build touches.
- **`skill-updates\` folder.** Apply this separately to the local Claude
  skill store - it is out of scope for this script.
- **TOC field update.** Open each copied `.docx` once in Word, press `Ctrl+A`
  then `F9` (or right-click the Table of Contents and choose "Update Field"),
  and save. The script lists exactly which `.docx` files it copied each run
  so you know which ones need this.
- Anything printed under `[MANUAL ACTION]` in that run's output - review and
  apply those by hand.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Script aborts immediately with a LibraryRoot message | The synced library path doesn't exist or isn't synced on this machine | Confirm OneDrive has finished syncing "B2BEM - Internal", or pass the correct `-LibraryRoot` |
| Warning about a "cloud-only" register file | The `.xlsx` is a OneDrive placeholder, not downloaded | Right-click it → "Always keep on this device", wait for it to hydrate, re-run |
| Warning that a register "opened as READ-ONLY" or "could not open" | The file is already open in Excel (by you or someone else) | Close Excel entirely and re-run |
| `MANUAL ACTION: register 3 ABORTED` | The live COR-REG-003 workbook's Controlled Library sheet/header couldn't be confidently identified (structure changed) | Open `_register-updates\B2BEM-COR-REG-003 - update pack - 2026-07-30 build.xlsx` and paste the "Rows to Add"/"Rows to Amend" sheets in by hand |
| A path-length warning | Combined library path exceeds 250 characters | Shorten the folder depth if Windows rejects the file, or enable `LongPathsEnabled` |
