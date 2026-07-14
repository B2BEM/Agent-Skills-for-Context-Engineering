# =====================================================================
# render_samples.ps1 - render sample documents to PDF via Word COM for
# visual verification, then PyMuPDF to PNG (run render_png.py after).
# RULES (from the piping / mecciv batches):
#   * FOREGROUND PowerShell only - Word COM wedges in background jobs.
#   * ONE fresh Word instance per file - a persistent instance looping
#     over files wedges.
#   * For field-TOC documents (the four procedures + REP-017) render a
#     COPY with <w:updateFields/> stripped from word/settings.xml so Word
#     does not hang on the update-fields dialog.
#   * If Word wedges: Stop-Process -Name WINWORD -Force, then rerun.
#   * No headless docx->PDF (soffice hangs / mis-renders).
# =====================================================================
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$render = Join-Path $here "_render"
New-Item -ItemType Directory -Force -Path $render | Out-Null

# Sample set: all four procedures, REP-017, and one ITR per discipline.
$samples = @(
  "B2BEM-FIR-PRO-001 - Fire Protection Systems Inspection and Test Procedure.docx",
  "B2BEM-SCF-PRO-001 - Scaffolding and Temporary Works Inspection and Test Procedure.docx",
  "B2BEM-BAL-PRO-001 - Machine Balancing, Alignment and Condition Monitoring Procedure.docx",
  "B2BEM-HVY-PRO-001 - High Voltage Switchyard Inspection and Test Procedure.docx",
  "B2BEM-HS-REP-017 - Document Control Audit Note - Phase 14 FSBH ITP-ITR Authoring.docx",
  "B2BEM-FIR-ITR-009 - Fire Pump Set (Electric - Diesel) Installation and Performance Test.docx",
  "B2BEM-SCF-ITR-001 - Scaffold Erection and Handover (Scaftag) - Full Inspection.docx",
  "B2BEM-BAL-ITR-003 - Field Dynamic Balancing - Two Plane.docx",
  "B2BEM-HVY-ITR-011 - Electrical Clearance Verification.docx"
)

function Strip-UpdateFields([string]$src, [string]$dst) {
  Copy-Item $src $dst -Force
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip = [System.IO.Compression.ZipFile]::Open($dst, "Update")
  try {
    $entry = $zip.GetEntry("word/settings.xml")
    $reader = New-Object System.IO.StreamReader($entry.Open())
    $xmlText = $reader.ReadToEnd(); $reader.Close()
    $xmlText = $xmlText -replace "<w:updateFields[^>]*/>", ""
    $entry.Delete()
    $newEntry = $zip.CreateEntry("word/settings.xml")
    $writer = New-Object System.IO.StreamWriter($newEntry.Open())
    $writer.Write($xmlText); $writer.Close()
  } finally { $zip.Dispose() }
}

foreach ($f in $samples) {
  $src = Join-Path $here $f
  if (-not (Test-Path $src)) { Write-Warning "MISSING: $f"; continue }
  $isToc = ($f -match "-PRO-") -or ($f -match "-REP-")
  $work = $src
  if ($isToc) {
    $work = Join-Path $render ($f -replace "\.docx$", ".notoc.docx")
    Strip-UpdateFields $src $work
  }
  $pdf = Join-Path $render ($f -replace "\.docx$", ".pdf")
  Write-Host "Rendering: $f"
  $word = New-Object -ComObject Word.Application     # ONE fresh instance per file
  try {
    $word.Visible = $false
    $word.DisplayAlerts = 0
    $doc = $word.Documents.Open($work, $false, $true)  # read-only
    $doc.SaveAs2($pdf, 17)                             # wdFormatPDF
    $doc.Close($false)
  } finally {
    $word.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
  }
  if ($isToc -and (Test-Path $work)) { Remove-Item $work -Force }
}
Write-Host "Done. PDFs in _render\. Now run: python render_png.py"
