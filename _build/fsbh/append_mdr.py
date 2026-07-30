# =====================================================================
# append_mdr.py - append manifest.json rows to the Controlled Library
# sheet of B2BEM-COR-REG-003, copying the styling of the last data row.
# Reconstructed from the mecciv/piping pattern - VERIFY against
# _build\piping\append_mdr.py before first use and adjust the column
# mapping below to the live register's exact column order.
#
# SAFETY (run locally only, after backing up the register):
#   1. Copy the live register to
#      "B2BEM-COR-REG-003 - Master Document Register.pre-rep017-backup.xlsx".
#   2. Re-read the live register: confirm 607 Controlled Library rows and
#      highest REP = REP-016 (REP-013 reserved). Stop on any mismatch.
#   3. python append_mdr.py "<path to live register.xlsx>"
# =====================================================================
import json, sys, copy
import openpyxl

if len(sys.argv) != 2:
    sys.exit("usage: python append_mdr.py <path-to-live-B2BEM-COR-REG-003.xlsx>")

REG = sys.argv[1]
SHEET = "Controlled Library"   # confirm the live sheet name before running

rows = json.load(open("manifest.json", encoding="utf-8"))
wb = openpyxl.load_workbook(REG)
if SHEET not in wb.sheetnames:
    sys.exit(f"Sheet '{SHEET}' not found - sheets are {wb.sheetnames}. Fix SHEET and re-run.")
ws = wb[SHEET]

last = ws.max_row
# Confirm the expected register state before appending (padding rows guard).
print(f"Sheet '{SHEET}' last row: {last}")

# Column mapping - CONFIRM against the live register header row before running.
# Expected order per the piping batch: Document Number | Document Title | Area |
# Type | Tier | Entity | Filing Location | File Name | Notes
ORDER = ["docNo", "title", "area", "type", "tier", "entity", "filing", "file", "notes"]

for i, r in enumerate(rows):
    dst = last + 1 + i
    for c, key in enumerate(ORDER, start=1):
        src_cell = ws.cell(row=last, column=c)
        cell = ws.cell(row=dst, column=c, value=r[key])
        cell.font = copy.copy(src_cell.font)
        cell.border = copy.copy(src_cell.border)
        cell.fill = copy.copy(src_cell.fill)
        cell.alignment = copy.copy(src_cell.alignment)
        cell.number_format = src_cell.number_format

wb.save(REG)
print(f"Appended {len(rows)} rows to '{SHEET}' ({last} -> {last + len(rows)}).")
