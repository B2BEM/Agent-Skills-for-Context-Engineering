# =====================================================================
# validate.py - structural validation of every built FSBH document.
# Checks (per references/build.md section 9 + the ITR standard):
#   opens | 3-cell running header | correct entity footer | no em/en dash |
#   no bracketed placeholders | banner + checklist tables (ITRs) |
#   field TOC + issue-clean (procedures and REP).
# Run after build_bulk.js / build_pro_fsbh.js / build_rep017.js:
#   python3 validate.py
# =====================================================================
import glob, os, re, sys
from docx import Document

SPEC_ACN = "ACN 698 971 550"
MGMT_ACN = "ACN 698 934 477"
ALLOWED_PH = {"[Name]", "[Position]"}

fails = []

def check(f):
    d = Document(f)
    is_itr = "-ITR-" in f
    is_rep = "-REP-" in f
    xml = d.element.body.xml

    sec = d.sections[0]
    hdr_tables = sec.header.tables
    assert len(hdr_tables) == 1 and len(hdr_tables[0].rows[0].cells) == 3, "header is not the 3-cell table"

    foot = " ".join(p.text for p in sec.footer.paragraphs)
    acn = MGMT_ACN if is_rep else SPEC_ACN
    assert "UNCONTROLLED DOCUMENT WHEN PRINTED" in foot and acn in foot, f"footer entity/statement wrong (expects {acn})"

    assert "—" not in xml and "–" not in xml, "em/en dash found"

    texts = [p.text for p in d.paragraphs] + [c.text for tb in d.tables for r in tb.rows for c in r.cells]
    ph = set(re.findall(r"\[[^\]\n]{1,40}\]", "\n".join(texts))) - ALLOWED_PH
    assert not ph, f"bracketed placeholders: {sorted(ph)}"

    joined = "\n".join(texts).upper()
    # DRAFT check per build.md section 9: header and Version cell only (body
    # prose may legitimately say "no draft markings", as REP notes do).
    hdr_txt = " ".join(p.text for p in sec.header.paragraphs)
    hdr_txt += " ".join(c.text for tb in sec.header.tables for r in tb.rows for c in r.cells)
    assert "DRAFT" not in hdr_txt.upper(), "DRAFT in header"
    for tbl in d.tables:
        for row in tbl.rows:
            if row.cells[0].text.strip() == "Version":
                assert "DRAFT" not in row.cells[1].text.upper(), "DRAFT in Version"
    assert "ISO REFERENCE" not in joined, "ISO Reference row found"

    if is_itr:
        assert "INSPECTION AND TEST RECORD" in joined, "ITR banner missing"
        assert "INSPECTION CHECKLIST" in joined, "checklist missing"
        assert "COMPLETION SIGN-OFF" in joined, "sign-off missing"
        assert len(d.tables) >= 5, f"too few tables ({len(d.tables)})"
    else:
        assert "TOC \\o" in xml or "Table of Contents" in xml, "no field TOC"
        assert "RELATED DOCUMENTS" in joined, "Related Documents missing"

for f in sorted(glob.glob("B2BEM-*.docx")):
    try:
        check(f)
        print("PASS", f)
    except AssertionError as e:
        fails.append((f, str(e)))
        print("FAIL", f, "-", e)
    except Exception as e:
        fails.append((f, repr(e)))
        print("ERROR", f, "-", repr(e))

n = len(glob.glob("B2BEM-*.docx"))
print(f"\n{n} documents checked, {len(fails)} failures.")
sys.exit(1 if fails else 0)
