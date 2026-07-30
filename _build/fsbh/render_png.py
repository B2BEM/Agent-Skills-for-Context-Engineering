# render_png.py - convert the _render PDFs to page-1 (and page-2 for ITRs)
# PNGs via PyMuPDF for the eyeball check. Run after render_samples.ps1.
import glob, os
import fitz  # PyMuPDF

os.makedirs("_render", exist_ok=True)
for pdf in sorted(glob.glob("_render/*.pdf")):
    doc = fitz.open(pdf)
    pages = range(min(2, doc.page_count))
    for p in pages:
        pix = doc[p].get_pixmap(dpi=110)
        out = pdf[:-4] + f".p{p + 1}.png"
        pix.save(out)
        print("PNG", out)
    doc.close()
print("Done - eyeball the PNGs: banner, tables one width, logo crisp, no overflow.")
