// =====================================================================
// build_bulk.js - build all 50 FIR + SCF + BAL + HVY ITRs.
// Single source of truth for the ITR libraries: the four spec files drive
// buildITR so every record is uniform and rebuilds identically.
// Run: node build_bulk.js   (cwd = this workspace, b2bem_logo.png beside it)
// =====================================================================
const fir = require("./specs_fir.js");
const scf = require("./specs_scf.js");
const bal = require("./specs_bal.js");
const hvy = require("./specs_hvy.js");
const { buildITR } = require("./b2bem_itr_builder.js");

const all = fir.concat(scf, bal, hvy);
console.log(`Building ${all.length} ITRs (FIR ${fir.length}, SCF ${scf.length}, BAL ${bal.length}, HVY ${hvy.length})`);

(async () => {
  let ok = 0, fail = 0;
  for (const spec of all) {
    try { await buildITR(spec); ok++; }
    catch (e) { console.error("BUILD ERROR", spec.docNo, e.message); fail++; }
  }
  console.log(`Done: ${ok} built, ${fail} failed.`);
  if (fail) process.exit(1);
})();
