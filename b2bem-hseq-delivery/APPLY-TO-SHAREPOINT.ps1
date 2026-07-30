<#
.SYNOPSIS
    Applies the 30/07/2026 B2BEM HSEQ delivery into the synced "B2BEM - Internal"
    SharePoint library and appends the corresponding rows to the two live Excel
    registers (QA-REG-002 Continuous Improvement Register, COR-REG-003 Master
    Document Register).

.DESCRIPTION
    This script is the delivery mechanism for a build that was prepared in a cloud
    session with no write access to SharePoint. It must be run on the B2BEM machine
    where the "B2BEM - Internal" library is synced via OneDrive.

    It performs three things, in order:
      1. Copies every file under "02. HSEQ" in the delivery folder to the same
         relative path under the live library (never deletes; supersedes existing
         files into a dated backup folder first).
      2. Appends new NCR/OBS/OFI rows from the HS-REP-022 findings update pack to
         the live B2BEM-QA-REG-002 register (skipping rows already present).
      3. Appends new document rows and applies version amendments from the
         COR-REG-003 update pack to the live B2BEM-COR-REG-003 register.

    The script defaults to -DryRun (nothing is written anywhere). Review the
    printed ledger, then re-run with -DryRun:$false to apply for real.

    Nothing is ever deleted. Existing files/rows are superseded/backed up, never
    removed. No SharePoint / Graph API calls are made - everything goes through
    the OneDrive-synced folder on disk.

.PARAMETER DeliveryRoot
    Folder containing the delivered "02. HSEQ" tree. Defaults to this script's
    own folder.

.PARAMETER LibraryRoot
    Root of the locally synced "B2BEM - Internal" SharePoint library. Defaults to
    "$env:USERPROFILE\B2BEM\B2BEM - Internal". Must already exist - the script
    aborts with a clear message if it does not.

.PARAMETER DryRun
    Defaults to $true. In dry-run mode every action is evaluated and printed but
    nothing is copied, written, or saved. Pass -DryRun:$false to actually apply.

.EXAMPLE
    .\APPLY-TO-SHAREPOINT.ps1
    Dry run using default paths. Prints the full ledger, nothing is changed.

.EXAMPLE
    .\APPLY-TO-SHAREPOINT.ps1 -DryRun:$false
    Applies the build for real using default paths.

.EXAMPLE
    .\APPLY-TO-SHAREPOINT.ps1 -LibraryRoot "D:\OneDrive\B2BEM - Internal" -DryRun:$false
    Applies the build for real against a non-default library sync location.
#>

[CmdletBinding()]
param(
    [string]$DeliveryRoot = $PSScriptRoot,
    [string]$LibraryRoot = (Join-Path $env:USERPROFILE "B2BEM\B2BEM - Internal"),
    [bool]$DryRun = $true
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

# ---------------------------------------------------------------------------
# Fixed build constants (do not change these per run - they identify THIS build)
# ---------------------------------------------------------------------------
$BuildDateStamp        = "2026-07-30"
$SupersededFolderName  = "_superseded\$BuildDateStamp-pre-apply"
$RegisterUpdatesFolder = "_register-updates"

$QaReg002LiveName   = "B2BEM-QA-REG-002 - Continuous Improvement Register.xlsx"
$QaReg002PackName   = "B2BEM-QA-REG-002 - rows to add - HS-REP-022 findings.xlsx"
$CorReg003LiveName  = "B2BEM-COR-REG-003 - Master Document Register.xlsx"
$CorReg003PackName  = "B2BEM-COR-REG-003 - update pack - 2026-07-30 build.xlsx"

$RegistersRelPath = "02. HSEQ\08. Registers"

# xlUp constant (avoids a dependency on the Excel PIA / type library being registered)
$XL_UP = -4162

# ---------------------------------------------------------------------------
# Run-wide counters / ledgers
# ---------------------------------------------------------------------------
$script:FilesCopied      = 0
$script:FilesSuperseded  = 0
$script:RowsAppended     = 0
$script:RowsSkipped      = 0
$script:AmendmentsMade   = 0
$script:WarningMessages  = New-Object System.Collections.Generic.List[string]
$script:ManualActions    = New-Object System.Collections.Generic.List[string]
$script:CopiedDocxFiles  = New-Object System.Collections.Generic.List[string]

$ModePrefix = { if ($DryRun) { "[DRYRUN]" } else { "[APPLY] " } }

function Write-Action {
    param([string]$Message)
    Write-Host "$(& $ModePrefix) $Message"
}

function Write-Info {
    param([string]$Message)
    Write-Host "         $Message" -ForegroundColor Gray
}

function Add-Warning {
    param([string]$Message)
    $script:WarningMessages.Add($Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Add-ManualAction {
    param([string]$Message)
    $script:ManualActions.Add($Message)
    Write-Host "[MANUAL ACTION] $Message" -ForegroundColor Magenta
}

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "==== $Title ====" -ForegroundColor Cyan
}

# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------

function Test-CloudOnlyFile {
    <#
        OneDrive "Files On-Demand" placeholder files are not physically present on
        disk yet - Excel COM cannot open them until they are hydrated. The relevant
        attribute bits are FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS (0x400000) and,
        on some builds, FILE_ATTRIBUTE_RECALL_ON_OPEN (0x40000). Cast to int64 so
        this works even if the local FileAttributes enum does not name these bits.
    #>
    param([Parameter(Mandatory)][string]$Path)
    $item = Get-Item -LiteralPath $Path -Force
    $attr = [int64]$item.Attributes
    return (($attr -band 0x400000) -ne 0) -or (($attr -band 0x40000) -ne 0)
}

function Get-RelativePath {
    param([string]$Root, [string]$FullPath)
    $rootFull = (Resolve-Path -LiteralPath $Root).ProviderPath.TrimEnd('\')
    if (-not $FullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Path '$FullPath' is not under root '$rootFull'."
    }
    return $FullPath.Substring($rootFull.Length).TrimStart('\')
}

function Get-UniqueDestinationPath {
    <# If $Path already exists, append " (n)" before the extension until it does not. #>
    param([string]$Path)
    if (-not (Test-Path -LiteralPath $Path)) { return $Path }
    $dir  = Split-Path $Path -Parent
    $name = [System.IO.Path]::GetFileNameWithoutExtension($Path)
    $ext  = [System.IO.Path]::GetExtension($Path)
    $n = 1
    do {
        $candidate = Join-Path $dir "$name ($n)$ext"
        $n++
    } while (Test-Path -LiteralPath $candidate)
    return $candidate
}

function Invoke-BackupRegister {
    param([Parameter(Mandatory)][string]$LivePath)
    $ts = Get-Date -Format "yyyyMMdd-HHmmss"
    $dir  = Split-Path $LivePath -Parent
    $name = [System.IO.Path]::GetFileNameWithoutExtension($LivePath)
    $ext  = [System.IO.Path]::GetExtension($LivePath)
    $backupPath = Join-Path $dir "$name - backup-$ts$ext"
    Write-Action "Backing up '$LivePath' -> '$backupPath'"
    if (-not $DryRun) {
        Copy-Item -LiteralPath $LivePath -Destination $backupPath -Force
    }
    return $backupPath
}

# ---------------------------------------------------------------------------
# Excel COM helpers
# ---------------------------------------------------------------------------

function New-ExcelApplication {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    $excel.AskToUpdateLinks = $false
    $excel.EnableEvents = $false
    return $excel
}

function Close-ExcelApplication {
    param($Excel)
    if ($null -ne $Excel) {
        try { $Excel.Quit() } catch { }
        try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($Excel) } catch { }
    }
    [System.GC]::Collect()
    [System.GC]::WaitForPendingFinalizers()
}

function Close-Workbook {
    param($Workbook, [bool]$Save = $false)
    if ($null -ne $Workbook) {
        try {
            if ($Save) { $Workbook.Save() }
            $Workbook.Close($false)
        } catch { }
        try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($Workbook) } catch { }
    }
}

function Open-WorkbookSafely {
    <#
        Opens a workbook and returns it, or $null on failure (with a clear message
        printed). Used for both the update-pack files (always opened read-only)
        and the live registers (opened read-only in dry-run, read-write in apply
        mode). Catches the "file already open elsewhere / locked" case explicitly.
    #>
    param(
        [Parameter(Mandatory)] $Excel,
        [Parameter(Mandatory)][string]$Path,
        [bool]$ReadOnly = $true,
        [bool]$RequireWriteAccess = $false
    )
    if (-not (Test-Path -LiteralPath $Path)) {
        Add-Warning "File not found, cannot open: $Path"
        return $null
    }
    try {
        $wb = $Excel.Workbooks.Open($Path, 0, $ReadOnly)
    } catch {
        Add-Warning "Could not open '$Path' via Excel COM. It is most likely already open in Excel on this machine - close it and re-run. Underlying error: $($_.Exception.Message)"
        return $null
    }
    if ($RequireWriteAccess -and $wb.ReadOnly) {
        Add-Warning "'$Path' opened as READ-ONLY even though write access was requested - it is probably already open (by you or someone else) in Excel. Close it and re-run."
        Close-Workbook -Workbook $wb -Save $false
        return $null
    }
    return $wb
}

function Find-HeaderRow {
    <#
        Scans the first $MaxRows rows (and first $MaxCols columns) of a worksheet
        for a row whose cell text satisfies $RequiredTokens under $MatchMode
        ('All' = every token must appear somewhere in that row, 'Any' = at least
        one token must appear). Returns the 1-based row number, or -1 if not found.
    #>
    param(
        [Parameter(Mandatory)] $Worksheet,
        [Parameter(Mandatory)][string[]]$RequiredTokens,
        [ValidateSet('All', 'Any')][string]$MatchMode = 'All',
        [int]$MaxRows = 10,
        [int]$MaxCols = 40
    )
    for ($r = 1; $r -le $MaxRows; $r++) {
        $seen = New-Object System.Collections.Generic.HashSet[string]
        for ($c = 1; $c -le $MaxCols; $c++) {
            $v = $Worksheet.Cells.Item($r, $c).Value2
            if ($null -eq $v) { continue }
            $text = ([string]$v).Trim().ToUpperInvariant()
            if ($text -eq '') { continue }
            foreach ($tok in $RequiredTokens) {
                if ($text.Contains($tok.ToUpperInvariant())) { [void]$seen.Add($tok) }
            }
        }
        if ($MatchMode -eq 'All') {
            $ok = $true
            foreach ($tok in $RequiredTokens) { if (-not $seen.Contains($tok)) { $ok = $false } }
            if ($ok) { return $r }
        } else {
            if ($seen.Count -gt 0) { return $r }
        }
    }
    return -1
}

function Get-ColumnMap {
    <# Ordered map of TRIMMED-UPPERCASE header text -> 1-based column index. #>
    param([Parameter(Mandatory)] $Worksheet, [Parameter(Mandatory)][int]$HeaderRow, [int]$MaxCols = 40)
    $map = [ordered]@{}
    for ($c = 1; $c -le $MaxCols; $c++) {
        $v = $Worksheet.Cells.Item($HeaderRow, $c).Value2
        if ($null -eq $v) { continue }
        $key = ([string]$v).Trim().ToUpperInvariant()
        if ($key -eq '') { continue }
        if (-not $map.Contains($key)) { $map[$key] = $c }
    }
    return $map
}

function Get-CellString {
    param($Worksheet, [int]$Row, [int]$Col)
    if ($Col -le 0) { return $null }
    $v = $Worksheet.Cells.Item($Row, $Col).Value2
    if ($null -eq $v) { return $null }
    return [string]$v
}

function Build-KeyRowMap {
    <#
        Walks a worksheet's data (from $HeaderRow + 1 down to the last used row,
        found via End(xlUp) on the key column - the standard fast way to find
        "the last used row" without scanning every row one at a time) and returns
        the last used row plus a map of TRIMMED-UPPERCASE key value -> row number
        (first occurrence wins).
    #>
    param([Parameter(Mandatory)] $Worksheet, [Parameter(Mandatory)][int]$HeaderRow, [Parameter(Mandatory)][int]$KeyCol)
    $bigRow = $Worksheet.Rows.Count
    $lastRow = $Worksheet.Cells.Item($bigRow, $KeyCol).End($XL_UP).Row
    if ($lastRow -lt $HeaderRow) { $lastRow = $HeaderRow }
    $map = @{}
    for ($r = $HeaderRow + 1; $r -le $lastRow; $r++) {
        $v = Get-CellString -Worksheet $Worksheet -Row $r -Col $KeyCol
        if ($null -ne $v -and $v.Trim() -ne '') {
            $k = $v.Trim().ToUpperInvariant()
            if (-not $map.ContainsKey($k)) { $map[$k] = $r }
        }
    }
    return @{ LastRow = $lastRow; KeyRowMap = $map }
}

function Get-PackDataRows {
    <#
        Reads every non-blank data row below a pack sheet's header row into an
        ordered hashtable per row, keyed by TRIMMED-UPPERCASE header text.
    #>
    param([Parameter(Mandatory)] $Worksheet, [Parameter(Mandatory)][int]$HeaderRow, [Parameter(Mandatory)][hashtable]$ColumnMap)
    $bigRow = $Worksheet.Rows.Count

    # Find the true bottom of the data by checking End(xlUp) on EVERY mapped
    # column and taking the largest row found - not just one arbitrarily-picked
    # column. Some sheets have a leading column (e.g. a "REF" sequence column)
    # that is blank on every data row while other columns further right are
    # populated all the way down; anchoring on the wrong single column would
    # silently miss every data row.
    $lastRow = $HeaderRow
    foreach ($col in $ColumnMap.Values) {
        $r = $Worksheet.Cells.Item($bigRow, $col).End($XL_UP).Row
        if ($r -gt $lastRow) { $lastRow = $r }
    }
    if ($lastRow -lt ($HeaderRow + 1)) { return , @() }

    $rows = @()
    for ($r = $HeaderRow + 1; $r -le $lastRow; $r++) {
        $rowData = [ordered]@{}
        $any = $false
        foreach ($h in $ColumnMap.Keys) {
            $val = Get-CellString -Worksheet $Worksheet -Row $r -Col $ColumnMap[$h]
            if ($null -ne $val -and $val.Trim() -ne '') { $any = $true }
            $rowData[$h] = $val
        }
        if ($any) { $rows += , $rowData }
    }
    return , $rows
}

# ---------------------------------------------------------------------------
# STEP 1 - File copy
# ---------------------------------------------------------------------------

function Invoke-FileCopyStep {
    Write-Section "STEP 1: Copy delivered files into the library"

    $sourceRoot = Join-Path $DeliveryRoot "02. HSEQ"
    if (-not (Test-Path -LiteralPath $sourceRoot -PathType Container)) {
        Add-Warning "Delivery source folder not found: $sourceRoot - skipping file copy step entirely."
        return
    }

    $allFiles = Get-ChildItem -LiteralPath $sourceRoot -File -Recurse
    foreach ($file in $allFiles) {
        $relative = Get-RelativePath -Root $DeliveryRoot -FullPath $file.FullName

        # Skip anything under a "_register-updates" folder at any depth - those
        # workbooks are applied programmatically in Steps 2/3, never copied as-is.
        if ($relative -match "(^|\\)$([regex]::Escape($RegisterUpdatesFolder))(\\|$)") {
            continue
        }

        $target = Join-Path $LibraryRoot $relative

        if ($target.Length -gt 250) {
            Add-Warning "Target path exceeds 250 characters ($($target.Length) chars) - Windows may reject it: $target"
        }

        try {
            $targetDir = Split-Path $target -Parent
            if (-not (Test-Path -LiteralPath $targetDir)) {
                Write-Action "Creating folder (did not exist in library): $targetDir"
                if (-not $DryRun) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }
            }

            if (Test-Path -LiteralPath $target) {
                $supersededDir = Join-Path $targetDir $SupersededFolderName
                $supersededTarget = Get-UniqueDestinationPath (Join-Path $supersededDir $file.Name)
                Write-Action "SUPERSEDED+COPIED: '$relative'"
                Write-Info   "existing file -> '$supersededTarget'"
                Write-Info   "new file       <- '$($file.FullName)'"
                if (-not $DryRun) {
                    if (-not (Test-Path -LiteralPath $supersededDir)) {
                        New-Item -ItemType Directory -Path $supersededDir -Force | Out-Null
                    }
                    Copy-Item -LiteralPath $target -Destination $supersededTarget -Force
                    Copy-Item -LiteralPath $file.FullName -Destination $target -Force
                }
                $script:FilesSuperseded++
                $script:FilesCopied++
            } else {
                Write-Action "COPIED: '$relative'"
                if (-not $DryRun) {
                    Copy-Item -LiteralPath $file.FullName -Destination $target -Force
                }
                $script:FilesCopied++
            }

            if ($target.ToLowerInvariant().EndsWith(".docx")) {
                $script:CopiedDocxFiles.Add($relative)
            }
        } catch {
            Add-Warning "Failed to copy '$relative': $($_.Exception.Message)"
        }
    }

    Write-Info "Files copied this run: $script:FilesCopied (of which superseded-then-copied: $script:FilesSuperseded)"
}

# ---------------------------------------------------------------------------
# STEP 2 - QA-REG-002 Continuous Improvement Register
# ---------------------------------------------------------------------------

function Invoke-QaReg002Step {
    param($Excel)

    Write-Section "STEP 2: Append HS-REP-022 findings to QA-REG-002"

    $livePath = Join-Path $LibraryRoot (Join-Path $RegistersRelPath $QaReg002LiveName)
    $packPath = Join-Path $DeliveryRoot (Join-Path $RegistersRelPath (Join-Path $RegisterUpdatesFolder $QaReg002PackName))

    if (-not (Test-Path -LiteralPath $livePath)) {
        Add-Warning "Live register not found, skipping QA-REG-002 step: $livePath"
        Add-ManualAction "QA-REG-002 not found at expected path - locate it and apply '$QaReg002PackName' manually."
        return
    }
    if (-not (Test-Path -LiteralPath $packPath)) {
        Add-Warning "Update pack not found, skipping QA-REG-002 step: $packPath"
        return
    }
    if (Test-CloudOnlyFile -Path $livePath) {
        Add-Warning "QA-REG-002 is a cloud-only (not available offline) OneDrive placeholder: $livePath"
        Add-ManualAction "Right-click '$QaReg002LiveName' in OneDrive/Explorer and choose 'Always keep on this device', then re-run this script."
        return
    }

    $liveWb = $null
    $packWb = $null
    try {
        $liveWb = Open-WorkbookSafely -Excel $Excel -Path $livePath -ReadOnly:$DryRun -RequireWriteAccess:(-not $DryRun)
        if ($null -eq $liveWb) { return }
        $packWb = Open-WorkbookSafely -Excel $Excel -Path $packPath -ReadOnly:$true -RequireWriteAccess:$false
        if ($null -eq $packWb) { return }

        # --- locate the pack's data sheet ---
        $packWs = $null
        foreach ($ws in $packWb.Worksheets) {
            if ($ws.Name.ToUpperInvariant().Contains("NCR") -and $ws.Name.ToUpperInvariant().Contains("ADD")) { $packWs = $ws; break }
        }
        if ($null -eq $packWs) { $packWs = $packWb.Worksheets.Item(1) }
        $packHeaderRow = Find-HeaderRow -Worksheet $packWs -RequiredTokens @("REF NO", "FINDING") -MatchMode All
        if ($packHeaderRow -lt 0) {
            Add-Warning "Could not find the header row (REF NO + FINDING) in the update pack sheet '$($packWs.Name)'. Skipping QA-REG-002 step."
            Add-ManualAction "Manually review and paste rows from '$QaReg002PackName' into QA-REG-002."
            return
        }
        $packColumns = Get-ColumnMap -Worksheet $packWs -HeaderRow $packHeaderRow
        $packRows = Get-PackDataRows -Worksheet $packWs -HeaderRow $packHeaderRow -ColumnMap $packColumns

        # --- locate the live "NCR & Action Register" sheet by its header row ---
        $liveWs = $null
        $liveHeaderRow = -1
        $matchCount = 0
        foreach ($ws in $liveWb.Worksheets) {
            $hr = Find-HeaderRow -Worksheet $ws -RequiredTokens @("REF NO", "FINDING") -MatchMode All
            if ($hr -gt 0) {
                $matchCount++
                $liveWs = $ws
                $liveHeaderRow = $hr
            }
        }
        if ($matchCount -ne 1) {
            Add-Warning "Could not confidently locate the NCR & Action Register worksheet in the live QA-REG-002 workbook (matches found: $matchCount). Skipping QA-REG-002 step."
            Add-ManualAction "Manually review and paste rows from '$QaReg002PackName' into the live QA-REG-002 NCR & Action Register sheet."
            return
        }
        $liveColumns = Get-ColumnMap -Worksheet $liveWs -HeaderRow $liveHeaderRow

        if (-not $liveColumns.Contains("REF NO")) {
            Add-Warning "Live NCR & Action Register sheet has no 'REF NO' column - skipping QA-REG-002 step."
            Add-ManualAction "Manually review and paste rows from '$QaReg002PackName' into the live QA-REG-002 NCR & Action Register sheet."
            return
        }
        $keyInfo = Build-KeyRowMap -Worksheet $liveWs -HeaderRow $liveHeaderRow -KeyCol $liveColumns["REF NO"]
        $insertRow = $keyInfo.LastRow + 1

        $unmappedHeaders = New-Object System.Collections.Generic.HashSet[string]
        $appended = 0
        $skipped = 0

        foreach ($row in $packRows) {
            $refNo = $row["REF NO"]
            if ($null -eq $refNo -or $refNo.Trim() -eq '') {
                Add-Warning "QA-REG-002 pack row with no REF NO value - skipped."
                continue
            }
            $key = $refNo.Trim().ToUpperInvariant()
            if ($keyInfo.KeyRowMap.ContainsKey($key)) {
                Write-Info "SKIPPED (already present): $refNo"
                $skipped++
                continue
            }

            Write-Action "APPEND row $insertRow : REF NO $refNo"
            foreach ($h in $row.Keys) {
                if (-not $liveColumns.Contains($h)) {
                    [void]$unmappedHeaders.Add($h)
                    continue
                }
                if (-not $DryRun) {
                    $liveWs.Cells.Item($insertRow, $liveColumns[$h]).Value2 = $row[$h]
                }
            }
            $keyInfo.KeyRowMap[$key] = $insertRow
            $insertRow++
            $appended++
        }

        foreach ($h in $unmappedHeaders) {
            Add-Warning "QA-REG-002 update pack column '$h' has no matching column in the live register - that field was left blank on appended rows."
        }

        Write-Info "QA-REG-002: appended $appended row(s), skipped $skipped already-present row(s)."
        $script:RowsAppended += $appended
        $script:RowsSkipped += $skipped

        if (-not $DryRun -and $appended -gt 0) {
            $liveWb.Save()
            Write-Action "Saved QA-REG-002."
        }
    } finally {
        Close-Workbook -Workbook $packWb -Save $false
        Close-Workbook -Workbook $liveWb -Save $false
    }
}

# ---------------------------------------------------------------------------
# STEP 3 - COR-REG-003 Master Document Register
# ---------------------------------------------------------------------------

function Invoke-CorReg003Step {
    param($Excel)

    Write-Section "STEP 3: Update COR-REG-003 Master Document Register"

    $livePath = Join-Path $LibraryRoot (Join-Path $RegistersRelPath $CorReg003LiveName)
    $packPath = Join-Path $DeliveryRoot (Join-Path $RegistersRelPath (Join-Path $RegisterUpdatesFolder $CorReg003PackName))

    if (-not (Test-Path -LiteralPath $livePath)) {
        Add-Warning "Live register not found, skipping COR-REG-003 step: $livePath"
        Add-ManualAction "COR-REG-003 not found at expected path - locate it and apply '$CorReg003PackName' manually."
        return
    }
    if (-not (Test-Path -LiteralPath $packPath)) {
        Add-Warning "Update pack not found, skipping COR-REG-003 step: $packPath"
        return
    }
    if (Test-CloudOnlyFile -Path $livePath) {
        Add-Warning "COR-REG-003 is a cloud-only (not available offline) OneDrive placeholder: $livePath"
        Add-ManualAction "Right-click '$CorReg003LiveName' in OneDrive/Explorer and choose 'Always keep on this device', then re-run this script."
        return
    }

    $liveWb = $null
    $packWb = $null
    try {
        $liveWb = Open-WorkbookSafely -Excel $Excel -Path $livePath -ReadOnly:$DryRun -RequireWriteAccess:(-not $DryRun)
        if ($null -eq $liveWb) { return }
        $packWb = Open-WorkbookSafely -Excel $Excel -Path $packPath -ReadOnly:$true -RequireWriteAccess:$false
        if ($null -eq $packWb) { return }

        # --- locate the live "Controlled Library" worksheet, confidently ---
        $liveWs = $null
        $liveHeaderRow = -1
        $namedCandidates = @()
        foreach ($ws in $liveWb.Worksheets) {
            if ($ws.Name.ToUpperInvariant().Contains("CONTROLLED LIBRARY")) { $namedCandidates += $ws }
        }
        if ($namedCandidates.Count -eq 1) {
            $hr = Find-HeaderRow -Worksheet $namedCandidates[0] -RequiredTokens @("DOC NUMBER", "DOCUMENT NUMBER") -MatchMode Any
            if ($hr -gt 0) { $liveWs = $namedCandidates[0]; $liveHeaderRow = $hr }
        }
        if ($null -eq $liveWs) {
            $headerMatches = @()
            foreach ($ws in $liveWb.Worksheets) {
                $hr = Find-HeaderRow -Worksheet $ws -RequiredTokens @("DOC NUMBER", "DOCUMENT NUMBER") -MatchMode Any
                if ($hr -gt 0) { $headerMatches += @{ Sheet = $ws; Row = $hr } }
            }
            if ($headerMatches.Count -eq 1) {
                $liveWs = $headerMatches[0].Sheet
                $liveHeaderRow = $headerMatches[0].Row
            } else {
                Add-Warning "Could not confidently locate the Controlled Library worksheet/header row in COR-REG-003 (name matches: $($namedCandidates.Count), header matches: $($headerMatches.Count))."
                Add-ManualAction "ABORTED register 3: paste rows from '$CorReg003PackName' (sheets 'Rows to Add' and 'Rows to Amend') into the live COR-REG-003 Controlled Library sheet by hand - do not guess the sheet/columns."
                return
            }
        }

        $liveColumns = Get-ColumnMap -Worksheet $liveWs -HeaderRow $liveHeaderRow
        $keyHeader = if ($liveColumns.Contains("DOC NUMBER")) { "DOC NUMBER" } elseif ($liveColumns.Contains("DOCUMENT NUMBER")) { "DOCUMENT NUMBER" } else { $null }
        if ($null -eq $keyHeader) {
            Add-Warning "Located a candidate Controlled Library sheet ('$($liveWs.Name)') but could not resolve its document-number column."
            Add-ManualAction "ABORTED register 3: paste rows from '$CorReg003PackName' into the live COR-REG-003 Controlled Library sheet by hand - do not guess the sheet/columns."
            return
        }

        $keyInfo = Build-KeyRowMap -Worksheet $liveWs -HeaderRow $liveHeaderRow -KeyCol $liveColumns[$keyHeader]

        # --- 3a. Rows to Add ---
        $addWs = $packWb.Worksheets | Where-Object { $_.Name -eq "Rows to Add" } | Select-Object -First 1
        if ($null -eq $addWs) {
            Add-Warning "Update pack has no 'Rows to Add' sheet - skipping the add half of register 3."
        } else {
            $addHeaderRow = Find-HeaderRow -Worksheet $addWs -RequiredTokens @("DOC NUMBER", "DOCUMENT NUMBER") -MatchMode Any
            if ($addHeaderRow -lt 0) {
                Add-Warning "Could not find the header row in the pack's 'Rows to Add' sheet."
            } else {
                $addColumns = Get-ColumnMap -Worksheet $addWs -HeaderRow $addHeaderRow
                $addRows = Get-PackDataRows -Worksheet $addWs -HeaderRow $addHeaderRow -ColumnMap $addColumns
                $insertRow = $keyInfo.LastRow + 1
                $appended = 0
                $skipped = 0
                $unmappedHeaders = New-Object System.Collections.Generic.HashSet[string]

                foreach ($row in $addRows) {
                    $docNo = $row["DOC NUMBER"]
                    if ($null -eq $docNo -or $docNo.Trim() -eq '') { continue }
                    $key = $docNo.Trim().ToUpperInvariant()
                    if ($keyInfo.KeyRowMap.ContainsKey($key)) {
                        Write-Info "SKIPPED (already present): $docNo"
                        $skipped++
                        continue
                    }
                    Write-Action "APPEND row $insertRow : $docNo"
                    foreach ($h in $row.Keys) {
                        $targetHeader = $h
                        if (-not $liveColumns.Contains($targetHeader)) {
                            if ($h -eq "DOC NUMBER" -and $liveColumns.Contains("DOCUMENT NUMBER")) { $targetHeader = "DOCUMENT NUMBER" }
                            elseif ($h -eq "DOCUMENT NUMBER" -and $liveColumns.Contains("DOC NUMBER")) { $targetHeader = "DOC NUMBER" }
                        }
                        if (-not $liveColumns.Contains($targetHeader)) {
                            [void]$unmappedHeaders.Add($h)
                            continue
                        }
                        if (-not $DryRun) {
                            $liveWs.Cells.Item($insertRow, $liveColumns[$targetHeader]).Value2 = $row[$h]
                        }
                    }
                    $keyInfo.KeyRowMap[$key] = $insertRow
                    $insertRow++
                    $appended++
                }
                foreach ($h in $unmappedHeaders) {
                    Add-Warning "COR-REG-003 'Rows to Add' column '$h' has no matching column in the live Controlled Library sheet - left blank on appended rows."
                }
                Write-Info "COR-REG-003 Rows to Add: appended $appended, skipped $skipped already-present."
                $script:RowsAppended += $appended
                $script:RowsSkipped += $skipped
            }
        }

        # --- 3b. Rows to Amend ---
        $amendWs = $packWb.Worksheets | Where-Object { $_.Name -eq "Rows to Amend" } | Select-Object -First 1
        if ($null -eq $amendWs) {
            Add-Warning "Update pack has no 'Rows to Amend' sheet - skipping the amend half of register 3."
        } else {
            $amendHeaderRow = Find-HeaderRow -Worksheet $amendWs -RequiredTokens @("DOC NUMBER", "DOCUMENT NUMBER") -MatchMode Any
            if ($amendHeaderRow -lt 0) {
                Add-Warning "Could not find the header row in the pack's 'Rows to Amend' sheet."
            } else {
                $amendColumns = Get-ColumnMap -Worksheet $amendWs -HeaderRow $amendHeaderRow
                $amendRows = Get-PackDataRows -Worksheet $amendWs -HeaderRow $amendHeaderRow -ColumnMap $amendColumns

                # Resolve the live "Version" column and a revision-date column, by header name.
                $liveVersionHeader = $null
                foreach ($cand in @("VERSION")) { if ($liveColumns.Contains($cand)) { $liveVersionHeader = $cand; break } }
                $liveDateHeader = $null
                foreach ($cand in @("REVISION DATE", "REVIEW DATE", "ISSUE DATE")) {
                    if ($liveColumns.Contains($cand)) { $liveDateHeader = $cand; break }
                }
                if ($null -eq $liveVersionHeader) {
                    Add-Warning "Live Controlled Library sheet has no 'Version' column - cannot apply any amendments."
                    Add-ManualAction "Manually apply the 'Rows to Amend' sheet from '$CorReg003PackName' - no Version column was found to update."
                } else {
                    if ($null -eq $liveDateHeader) {
                        Add-Warning "Live Controlled Library sheet has no Revision/Review/Issue Date column - version amendments will be applied without a date update."
                    }

                    foreach ($row in $amendRows) {
                        $docNo = $row["DOC NUMBER"]
                        if ($null -eq $docNo -or $docNo.Trim() -eq '') { continue }
                        $key = $docNo.Trim().ToUpperInvariant()
                        if (-not $keyInfo.KeyRowMap.ContainsKey($key)) {
                            Add-ManualAction "COR-REG-003: '$docNo' not found in the Controlled Library sheet - apply its amendment from '$CorReg003PackName' by hand."
                            continue
                        }
                        $targetRow = $keyInfo.KeyRowMap[$key]
                        $expectedCurrent = $row["CURRENT VERSION"]
                        $newVersion = $row["NEW VERSION"]
                        $revisionDate = $row["REVISION DATE"]
                        $liveCurrent = Get-CellString -Worksheet $liveWs -Row $targetRow -Col $liveColumns[$liveVersionHeader]

                        $liveCurrentNorm = if ($null -ne $liveCurrent) { $liveCurrent.Trim().ToUpperInvariant() } else { '' }
                        $newVersionNorm = if ($null -ne $newVersion) { $newVersion.Trim().ToUpperInvariant() } else { '' }
                        $expectedCurrentNorm = if ($null -ne $expectedCurrent) { $expectedCurrent.Trim().ToUpperInvariant() } else { '' }

                        if ($liveCurrentNorm -ne '' -and $liveCurrentNorm -eq $newVersionNorm) {
                            Write-Info "SKIPPED (already at version '$liveCurrent'): $docNo"
                            continue
                        }

                        if ($expectedCurrentNorm -eq 'CURRENT') {
                            # Pack literal "current" means "leave the version alone, just log the note" -
                            # do NOT overwrite the live Version cell with the literal word "current".
                            Write-Action "$docNo : version left unchanged ('$liveCurrent') - pack marks Current/New Version as 'current' (no real version change intended)"
                            if ($null -ne $liveDateHeader -and $null -ne $revisionDate) {
                                if (-not $DryRun) {
                                    $liveWs.Cells.Item($targetRow, $liveColumns[$liveDateHeader]).Value2 = $revisionDate
                                }
                                Write-Info "$liveDateHeader updated -> $revisionDate"
                            }
                            $script:AmendmentsMade++
                            continue
                        }

                        if ($liveCurrentNorm -ne $expectedCurrentNorm) {
                            Add-ManualAction "COR-REG-003: '$docNo' live Version is '$liveCurrent' but the update pack expected current version '$expectedCurrent' - skipped automatic amendment, apply by hand (intended new version: '$newVersion')."
                            continue
                        }

                        Write-Action "$docNo : Version $liveCurrent -> $newVersion"
                        if (-not $DryRun) {
                            $liveWs.Cells.Item($targetRow, $liveColumns[$liveVersionHeader]).Value2 = $newVersion
                        }
                        if ($null -ne $liveDateHeader -and $null -ne $revisionDate) {
                            if (-not $DryRun) {
                                $liveWs.Cells.Item($targetRow, $liveColumns[$liveDateHeader]).Value2 = $revisionDate
                            }
                            Write-Info "$liveDateHeader updated -> $revisionDate"
                        }
                        $script:AmendmentsMade++
                    }
                }
            }
        }

        if (-not $DryRun) {
            $liveWb.Save()
            Write-Action "Saved COR-REG-003."
        }
    } finally {
        Close-Workbook -Workbook $packWb -Save $false
        Close-Workbook -Workbook $liveWb -Save $false
    }
}

# ---------------------------------------------------------------------------
# MAIN
# ---------------------------------------------------------------------------

Write-Host ""
Write-Host "B2BEM HSEQ delivery - apply to SharePoint (synced library)" -ForegroundColor Cyan
Write-Host "Build date  : $BuildDateStamp"
Write-Host "Delivery    : $DeliveryRoot"
Write-Host "Library     : $LibraryRoot"
Write-Host "Mode        : $(if ($DryRun) { 'DRY RUN - no files or cells will be changed' } else { 'APPLY - changes will be made' })"
Write-Host ""

if (-not (Test-Path -LiteralPath $LibraryRoot -PathType Container)) {
    Write-Host "ABORTED: LibraryRoot does not exist or is not a folder:" -ForegroundColor Red
    Write-Host "    $LibraryRoot" -ForegroundColor Red
    Write-Host "Check that the 'B2BEM - Internal' SharePoint library is synced via OneDrive on this" -ForegroundColor Red
    Write-Host "machine, and pass -LibraryRoot if it is synced to a non-default location." -ForegroundColor Red
    exit 1
}

if ($DryRun) {
    Write-Host "Running in DRY RUN mode (default). Nothing will be written." -ForegroundColor Yellow
    Write-Host "Re-run with -DryRun:`$false once you have reviewed the ledger below." -ForegroundColor Yellow
}

Invoke-FileCopyStep

$excel = $null
try {
    $excel = New-ExcelApplication
    Invoke-QaReg002Step -Excel $excel
    Invoke-CorReg003Step -Excel $excel
} catch {
    Add-Warning "Unexpected error during the register steps: $($_.Exception.Message)"
} finally {
    Close-ExcelApplication -Excel $excel
}

# ---------------------------------------------------------------------------
# STEP 4 - Summary
# ---------------------------------------------------------------------------

Write-Section "STEP 4: Summary"
Write-Host "Files copied            : $script:FilesCopied  (superseded-then-copied: $script:FilesSuperseded)"
Write-Host "Register rows appended  : $script:RowsAppended"
Write-Host "Register rows skipped   : $script:RowsSkipped (already present - idempotent no-op)"
Write-Host "Amendments applied      : $script:AmendmentsMade"
Write-Host "Warnings                : $($script:WarningMessages.Count)"
if ($script:WarningMessages.Count -gt 0) {
    foreach ($w in $script:WarningMessages) { Write-Host "  - $w" -ForegroundColor Yellow }
}
Write-Host "Manual action items     : $($script:ManualActions.Count)"
foreach ($m in $script:ManualActions) { Write-Host "  - $m" -ForegroundColor Magenta }

Write-Host ""
Write-Host "Always remaining, every run:" -ForegroundColor Magenta
Write-Host "  - Signatures: the documents in this build issue APPROVED PENDING SIGNATURE." -ForegroundColor Magenta
Write-Host "    K. Duffy and S. Claydon still need to sign the Author/Reviewer fields on each." -ForegroundColor Magenta
Write-Host "  - The 'skill-updates' folder in the delivery is NOT copied by this script - it is" -ForegroundColor Magenta
Write-Host "    for the local Claude skill store, not the SharePoint library." -ForegroundColor Magenta
if ($script:CopiedDocxFiles.Count -gt 0) {
    Write-Host "  - Verify the Table of Contents field in each .docx copied this run by opening it in" -ForegroundColor Magenta
    Write-Host "    Word, pressing Ctrl+A then F9 (or right-click the TOC > Update Field), and saving:" -ForegroundColor Magenta
    foreach ($d in $script:CopiedDocxFiles) { Write-Host "      * $d" -ForegroundColor Magenta }
} else {
    Write-Host "  - No .docx files were copied this run - nothing to F9/update." -ForegroundColor Magenta
}

if ($DryRun) {
    Write-Host ""
    Write-Host "This was a DRY RUN. Nothing was changed. Review the ledger above, then re-run with:" -ForegroundColor Yellow
    Write-Host "    .\APPLY-TO-SHAREPOINT.ps1 -DryRun:`$false" -ForegroundColor Yellow
}
