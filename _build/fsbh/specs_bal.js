// =====================================================================
// specs_bal.js - B2BEM-BAL-ITR-001..010 - Machine Balancing, Alignment
// & Condition Monitoring (rotating-machinery reliability pack - intent
// confirmed with the owner 13/07/2026).
// Parent procedure: B2BEM-BAL-PRO-001. Entity: Enterprise Specialists.
// Standards: ISO 21940-11 (rotor balancing), ISO 20816 series (vibration
// evaluation), ISO 18436 (CM personnel), ISO 4406 (oil cleanliness).
// Cross-references: B2BEM-MEC series (equipment installation ITRs carry
// their own alignment / run checks), B2BEM-MT-PRO-004 (FMECA Reliability).
// =====================================================================
const PARENT = "B2BEM-BAL-PRO-001";

const COMMON_DETAILS = [
  "Project / Site",
  "Area / Location",
  "Contractor / Technician",
  "Technician CM certification (ISO 18436 category, where applicable)",
  "Work order / Task number",
  "ITP reference",
  "Inspection date",
];

module.exports = [
{
  docNo: "B2BEM-BAL-ITR-001",
  docTitle: "Precision Shaft / Coupling Alignment (Laser) - As-Found / As-Left",
  intro: "This record captures a precision shaft alignment using a laser (or verified dial) system - as-found readings, corrections, and as-left results against the alignment tolerance for the machine speed and coupling type. It supplements the equipment installation ITRs in the B2BEM-MEC series where a dedicated alignment record is required.",
  caution: "Complete soft-foot and pipe-strain checks (B2BEM-BAL-ITR-010) before final alignment - alignment readings taken over uncorrected soft foot or pipe strain do not hold in service.",
  detailTitle: "MACHINE AND ALIGNMENT DETAILS",
  details: [
    "Machine train identification (driver / driven)",
    "Coupling type / spacer length",
    "Operating speed",
    "Alignment tolerance basis (OEM / specification)",
    "Thermal growth offsets applied",
    "Alignment system / model",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PREPARATION", items: [
      "Isolate the machine train under the site permit and verify zero energy before removing guards or rotating shafts by hand.",
      "Confirm soft-foot is within tolerance at each foot and pipe strain is verified (B2BEM-BAL-ITR-010) before alignment readings.",
      "Confirm coupling condition, shaft runout and bracket / fixture sag value where applicable.",
    ]},
    { band: "ALIGNMENT", items: [
      "Record as-found vertical and horizontal offset and angularity at the coupling.",
      "Apply corrections with calibrated shims (no stacked or corroded shims, maximum count per OEM) and controlled horizontal moves.",
      "Apply thermal growth / dynamic offsets per the OEM data where the running condition differs from ambient.",
      "Record as-left offset and angularity and confirm within the tolerance for the machine speed.",
      "Torque hold-down bolts to specification and re-verify the as-left readings after final torque.",
    ]},
    { band: "REINSTATEMENT", items: [
      "Refit guards, remove tools, reinstate the machine under the permit and confirm ready for run verification.",
    ]},
  ],
  test: { title: "ALIGNMENT RESULTS", equipLine: true, rows: [
    ["As-found offset - vertical / horizontal", "Recorded"],
    ["As-found angularity - vertical / horizontal", "Recorded"],
    ["As-left offset - vertical / horizontal", "Within tolerance for speed"],
    ["As-left angularity - vertical / horizontal", "Within tolerance for speed"],
    ["Soft-foot residual (max at any foot)", "Per B2BEM-BAL-ITR-010"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-002",
  docTitle: "Field Dynamic Balancing - Single Plane",
  intro: "This record captures an in-situ single-plane dynamic balance of a rotor (fan, blower, simple disc rotor) - initial vibration, trial and correction masses, and the residual unbalance / vibration result against ISO 21940-11 and the acceptance zone of ISO 20816.",
  warning: "Field balancing runs the machine with temporary trial masses attached. Verify mass attachment integrity, guard integrity and exclusion of personnel from the rotor plane before every run.",
  detailTitle: "ROTOR AND BALANCE DETAILS",
  details: [
    "Machine / rotor identification",
    "Rotor mass / diameter",
    "Service speed / balance speed",
    "Balance quality grade required (ISO 21940-11 G-grade)",
    "Measurement plane / bearing location",
    "Instrument / analyser model",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PREPARATION", items: [
      "Confirm the vibration is unbalance-dominated (1X radial signature) and not misalignment, looseness, resonance or process-related before balancing.",
      "Confirm the rotor is clean (no product build-up) and blades / components are secure - remove build-up before adding correction mass.",
      "Fit the tachometer reference and vibration transducer at the measurement plane and record the initial (as-found) vibration amplitude and phase.",
    ]},
    { band: "BALANCING", items: [
      "Attach the trial mass at a recorded radius and angle, run, and record the trial response.",
      "Calculate and fit the correction mass (weld, bolt or clamp per the rotor construction and OEM limits) at the calculated position.",
      "Trim-balance until the residual unbalance or vibration meets the required grade / acceptance level.",
    ]},
    { band: "COMPLETION", items: [
      "Remove trial masses, confirm permanent masses are secured by an approved method, and record final mass, radius and angle.",
      "Record the as-left vibration at the bearing and compare with the ISO 20816 acceptance zone for the machine class.",
      "Update the machine history / CM database with the balance record.",
    ]},
  ],
  test: { title: "BALANCE RESULTS", equipLine: true, rows: [
    ["Initial vibration (amplitude / phase)", "Recorded"],
    ["Trial mass / radius / angle", "Recorded"],
    ["Correction mass / radius / angle", "Recorded"],
    ["Final vibration at bearing", "Per ISO 20816 zone / specification"],
    ["Residual unbalance", "Per ISO 21940-11 G-grade"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-003",
  docTitle: "Field Dynamic Balancing - Two Plane",
  intro: "This record captures an in-situ two-plane dynamic balance of a rotor (long rotors, multi-stage fans, rolls) - initial vibration in both planes, trial and correction masses per plane with cross-effect solution, and the residual result against ISO 21940-11 and ISO 20816.",
  warning: "Field balancing runs the machine with temporary trial masses attached. Verify mass attachment integrity, guard integrity and exclusion of personnel from the rotor planes before every run.",
  detailTitle: "ROTOR AND BALANCE DETAILS",
  details: [
    "Machine / rotor identification",
    "Rotor mass / length between planes",
    "Service speed / balance speed",
    "Balance quality grade required (ISO 21940-11 G-grade)",
    "Correction planes / bearing locations",
    "Instrument / analyser model",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PREPARATION", items: [
      "Confirm the vibration is unbalance-dominated in both planes and not misalignment, looseness, resonance or a bent shaft.",
      "Confirm rotor cleanliness and component security in both planes before correction.",
      "Fit the tachometer reference and transducers at both measurement planes and record initial amplitude and phase in each plane.",
    ]},
    { band: "BALANCING", items: [
      "Run trial masses in each plane separately and record the response matrix (including cross-effects).",
      "Calculate and fit correction masses in both planes using the two-plane solution.",
      "Trim-balance until both planes meet the required grade / acceptance level, watching for plane-to-plane interaction.",
    ]},
    { band: "COMPLETION", items: [
      "Remove trial masses, secure permanent masses by an approved method, and record final masses, radii and angles per plane.",
      "Record the as-left vibration at both bearings against the ISO 20816 acceptance zone.",
      "Update the machine history / CM database with the balance record.",
    ]},
  ],
  test: { title: "BALANCE RESULTS", equipLine: true, rows: [
    ["Initial vibration plane 1 / plane 2", "Recorded"],
    ["Trial responses (incl. cross-effect)", "Recorded"],
    ["Correction masses plane 1 / plane 2", "Recorded"],
    ["Final vibration bearing 1 / bearing 2", "Per ISO 20816 zone / specification"],
    ["Residual unbalance per plane", "Per ISO 21940-11 G-grade"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-004",
  docTitle: "Workshop Rotor Balancing Certificate",
  intro: "This record captures a workshop balance of a removed rotor on a balancing machine - rotor condition, balancing machine verification, correction method and the certified residual unbalance against the ISO 21940-11 grade.",
  detailTitle: "ROTOR AND MACHINE DETAILS",
  details: [
    "Rotor identification / serial",
    "Parent machine identification",
    "Rotor mass / service speed",
    "Balance quality grade required (ISO 21940-11 G-grade)",
    "Balancing machine / last calibration",
    "Correction method (add / remove material)",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PREPARATION", items: [
      "Inspect the rotor for damage, cracks, corrosion and loose components; record repairs completed before balancing.",
      "Confirm journal condition and mounting (rolling on journals / arbor) suits the rotor and machine.",
      "Confirm keys / half-keys convention matches the assembly (per ISO 21940 and the OEM).",
      "Verify the balancing machine against its calibration / proving rotor schedule.",
    ]},
    { band: "BALANCING", items: [
      "Record initial unbalance per plane.",
      "Apply corrections by the approved method within OEM material removal / addition limits.",
      "Confirm final residual unbalance per plane meets the required G-grade at service speed.",
    ]},
    { band: "CERTIFICATION", items: [
      "Mark correction positions where the OEM requires and record all masses / material removed.",
      "Issue this record as the balance certificate with the rotor for reassembly, and file against the machine history.",
    ]},
  ],
  test: { title: "BALANCE CERTIFICATE RESULTS", equipLine: true, rows: [
    ["Initial unbalance plane 1 / plane 2", "Recorded"],
    ["Permissible residual unbalance (Uper)", "Per ISO 21940-11 for G-grade and speed"],
    ["Final residual unbalance plane 1 / plane 2", "Not exceeding Uper"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-005",
  docTitle: "Vibration Baseline / Signature (Commissioning)",
  intro: "This record captures the commissioning vibration baseline of a machine train - overall levels and spectral signatures at defined points and conditions - as the reference for the condition monitoring program, evaluated against ISO 20816 and the OEM limits.",
  detailTitle: "MACHINE AND SURVEY DETAILS",
  details: [
    "Machine train identification",
    "Machine class / support type (ISO 20816 group)",
    "Operating condition during baseline (load / speed)",
    "Measurement point schedule reference",
    "Analyser / transducer model",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PREPARATION", items: [
      "Confirm the machine has completed run-in and is at stable normal operating condition (load, speed, temperature) for the baseline.",
      "Confirm measurement points (bearing locations, directions H / V / A) are defined, marked or pad-mounted for repeatability.",
      "Confirm instrument calibration and transducer mounting method consistent with the CM program.",
    ]},
    { band: "MEASUREMENT", items: [
      "Record overall vibration at every point / direction on the schedule.",
      "Capture spectra (and time waveforms where the program requires) at each point with the program's Fmax and resolution settings.",
      "Record process conditions (speed, load, pressures / temperatures) with the readings.",
      "Compare overall levels with the ISO 20816 zone boundaries for the machine group and any OEM acceptance limits.",
    ]},
    { band: "BASELINE ACCEPTANCE", items: [
      "Investigate any point in zone C / D or exceeding OEM limits before accepting the baseline (cross-ref alignment and balance records).",
      "Load the baseline into the CM database as the reference set and set alert / alarm bands per the program.",
    ]},
  ],
  test: { title: "BASELINE RESULTS", equipLine: true, rows: [
    ["Overall levels - all points", "Zone A / B (ISO 20816) or OEM limit"],
    ["Dominant frequencies identified", "Consistent with machine design"],
    ["Process condition during baseline", "Recorded"],
    ["Baseline loaded to CM database", "Completed"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-006",
  docTitle: "Vibration Condition Survey (Routine)",
  intro: "This record captures a routine vibration condition survey against the commissioning baseline (B2BEM-BAL-ITR-005) - overall trends, spectral comparison and condition assessment with recommended actions.",
  detailTitle: "SURVEY DETAILS",
  details: [
    "Machine train identification",
    "Baseline reference (B2BEM-BAL-ITR-005 record)",
    "Survey route / schedule reference",
    "Operating condition during survey",
    "Analyser / transducer model",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "SURVEY", items: [
      "Confirm the machine is at a comparable operating condition to the baseline before measuring.",
      "Measure all scheduled points / directions using the same mounting and settings as the baseline.",
      "Compare overall levels against alert / alarm bands and the ISO 20816 zones.",
      "Compare spectra with the baseline and identify developing components (1X, 2X, bearing tones, gear mesh, vane / blade pass).",
    ]},
    { band: "ASSESSMENT AND ACTIONS", items: [
      "Assign a machine condition status (acceptable / monitor / plan corrective / immediate) with justification.",
      "Raise notifications / work orders for machines exceeding action levels and reference this record.",
      "Update the CM database trends and set the next survey interval per the program (shortened where condition warrants).",
    ]},
  ],
  test: { title: "SURVEY RESULTS", equipLine: true, rows: [
    ["Points exceeding alert band", "Listed / none"],
    ["Points exceeding alarm band", "Listed / none"],
    ["Change vs baseline (worst point)", "Recorded"],
    ["Condition status assigned", "Recorded"],
    ["Result", "Accepted / actions raised"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-007",
  docTitle: "Thermographic (Infrared) Survey",
  intro: "This record captures a thermographic survey of mechanical and electrical equipment - imaging conditions, anomalies by temperature rise classification and recommended actions. Electrical switchboard thermography under load is coordinated with the electrical scope (B2BEM-COM series) and site permits.",
  caution: "Thermography of energised electrical equipment is performed only with the required access authorisation, arc-flash PPE and panel access controls per site electrical safety rules.",
  detailTitle: "SURVEY DETAILS",
  details: [
    "Survey scope (route / equipment list)",
    "Camera model / last calibration",
    "Load condition during survey (percent of rated)",
    "Ambient temperature / wind",
    "Emissivity convention",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "SURVEY", items: [
      "Confirm equipment is under representative load (record percent load) - low load masks developing defects.",
      "Image each scheduled item with consistent emissivity / distance settings and record reference images.",
      "Record anomalies with the measured temperature rise above reference (similar phase / component) and ambient.",
      "Classify each anomaly per the program's delta-T severity bands and photograph the visual counterpart.",
    ]},
    { band: "ASSESSMENT AND ACTIONS", items: [
      "Raise notifications / work orders per the severity classification, with re-survey required after rectification.",
      "Update the thermography register and trend repeat anomalies.",
    ]},
  ],
  test: { title: "SURVEY RESULTS", equipLine: true, rows: [
    ["Items surveyed / route completion", "Per schedule"],
    ["Anomalies - priority (immediate)", "Listed / none"],
    ["Anomalies - planned action", "Listed / none"],
    ["Load condition during survey", "Recorded"],
    ["Result", "Accepted / actions raised"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-008",
  docTitle: "Oil Sampling and Analysis (As-Found)",
  intro: "This record captures lubricant sampling and the as-found analysis result - sampling point and method, cleanliness code against the ISO 4406 target, and wear / contamination indicators with recommended actions.",
  detailTitle: "SAMPLE DETAILS",
  details: [
    "Machine / compartment identification",
    "Lubricant type / grade",
    "Sampling point / method (live line / drop tube)",
    "Machine state when sampled (running / hours since shutdown)",
    "ISO 4406 target cleanliness code",
    "Laboratory / analysis suite",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "SAMPLING", items: [
      "Sample from the designated point using clean, dedicated hardware and the flush volume per the program - a poor sample invalidates the analysis.",
      "Sample with the machine running at operating temperature where the design permits, or within the program's shutdown window.",
      "Label the sample (machine, point, date, hours, lubricant) and dispatch within the program timeframe.",
    ]},
    { band: "ANALYSIS AND ASSESSMENT", items: [
      "Record the ISO 4406 cleanliness code and compare with the target for the component type.",
      "Review wear metals, additives and contamination (water, coolant, dirt) against baseline and alarm limits.",
      "Assign the condition status and raise actions (filter, flush, change-out, further inspection) as warranted.",
      "Update the oil analysis trend for the compartment.",
    ]},
  ],
  test: { title: "ANALYSIS RESULTS", equipLine: false, rows: [
    ["ISO 4406 cleanliness code", "Not exceeding target code"],
    ["Water content", "Within limit for lubricant / component"],
    ["Wear metals vs baseline", "No abnormal trend"],
    ["Condition status assigned", "Recorded"],
    ["Result", "Accepted / actions raised"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-009",
  docTitle: "Belt / Sheave / Drive Alignment Verification",
  intro: "This record captures the alignment and tensioning verification of belt and sheave (or chain and sprocket) drives - sheave condition and alignment method, belt tension against the OEM value, and run verification.",
  detailTitle: "DRIVE DETAILS",
  details: [
    "Machine / drive identification",
    "Drive type (V-belt / wedge / synchronous / chain)",
    "Belt section and length / quantity",
    "Sheave sizes / centre distance",
    "OEM tension specification",
    "Alignment tool (laser / straightedge)",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PREPARATION", items: [
      "Isolate the drive under the site permit and verify zero energy before guard removal.",
      "Inspect sheaves / sprockets for wear (groove gauge), damage and cleanliness; replace worn sheaves rather than fitting new belts to worn grooves.",
      "Confirm matched belt sets from one manufacturer batch where multiple belts are fitted.",
    ]},
    { band: "ALIGNMENT AND TENSION", items: [
      "Align sheaves (offset, angular, twist) with the laser tool or straightedge to the OEM tolerance.",
      "Tension belts to the OEM force / deflection or frequency value and record the method and value.",
      "Rotate by hand, confirm tracking, then re-tension after the run-in period per the OEM data.",
    ]},
    { band: "REINSTATEMENT", items: [
      "Refit guards, reinstate under the permit, and run-verify - record any belt noise, flutter or tracking issues.",
    ]},
  ],
  test: { title: "ALIGNMENT AND TENSION RESULTS", equipLine: true, rows: [
    ["Sheave alignment (offset / angular)", "Per OEM tolerance"],
    ["Belt tension as-left (per belt)", "Per OEM specification"],
    ["Re-tension after run-in", "Completed / due date recorded"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
{
  docNo: "B2BEM-BAL-ITR-010",
  docTitle: "Soft-Foot and Pipe-Strain Check",
  intro: "This record captures the soft-foot and pipe-strain verification of a machine before precision alignment (B2BEM-BAL-ITR-001) - foot-by-foot soft-foot measurement and correction, and coupling movement checks while connecting piping is secured and released.",
  detailTitle: "MACHINE DETAILS",
  details: [
    "Machine identification",
    "Foot configuration (number of feet)",
    "Shim material / sizes available",
    "Dial / laser system used",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "SOFT-FOOT", items: [
      "Clean foot, shim and base contact faces - rust, paint and burrs create false readings.",
      "Measure lift at each foot in turn (loosen one, measure, retighten) and record each value.",
      "Correct soft foot with full-face shims (step or bent-foot correction per the condition found) and re-measure until each foot is within tolerance (typically 0.05 mm or the OEM value).",
    ]},
    { band: "PIPE STRAIN", items: [
      "With alignment fixtures on the coupling, slacken and re-secure the connecting pipework flanges and record shaft movement - movement beyond tolerance indicates pipe strain.",
      "Correct pipe strain at the pipework (supports, flange fit-up - cross-ref B2BEM-PIP-ITR-013 / -015), not by forcing the machine.",
      "Record final coupling movement during pipe connection within tolerance.",
    ]},
    { band: "COMPLETION", items: [
      "Record shim packs installed at each foot and confirm hold-down torque to specification.",
      "Release the machine for precision alignment (B2BEM-BAL-ITR-001).",
    ]},
  ],
  test: { title: "CHECK RESULTS", equipLine: true, rows: [
    ["Soft-foot as-found (worst foot)", "Recorded"],
    ["Soft-foot as-left (each foot)", "Within 0.05 mm / OEM value"],
    ["Shaft movement on pipe connection", "Within OEM / specification value"],
    ["Result", "Accepted"],
  ]},
  parent: PARENT,
},
];
