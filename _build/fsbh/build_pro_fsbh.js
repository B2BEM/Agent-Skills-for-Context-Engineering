// =====================================================================
// build_pro_fsbh.js - builds the four FSBH discipline procedures:
//   B2BEM-FIR-PRO-001  Fire Protection Systems Inspection and Test Procedure
//   B2BEM-SCF-PRO-001  Scaffolding and Temporary Works Inspection and Test Procedure
//   B2BEM-BAL-PRO-001  Machine Balancing, Alignment and Condition Monitoring Procedure
//   B2BEM-HVY-PRO-001  High Voltage Switchyard Inspection and Test Procedure
// Mirrors the PIP/INS/HVC/LFT/TNK procedure structure (REP-016 batch).
// Run: node build_pro_fsbh.js
// =====================================================================
const b = require("./b2bem_docx_builder.js");
const { ISSUE_DATE, REVIEW_DATE_PRO } = require("./config.js");
const { t, tb, body, h1, h2, bul, num, dataTable, noteBox, cautionBox, warningBox, CONTENT_W } = b;

const FILING = "02. HSEQ / 02.Procedures / 04.Maintenance procedures / 04. commissioning procedures";

const REF_W = [2200, CONTENT_W - 2200 - 1500, 1500];
const DEF_W = [2400, CONTENT_W - 2400];
const STG_W = [900, 3000, CONTENT_W - 3900];
const RSP_W = [2800, CONTENT_W - 2800];

const refTable = (rows) => dataTable("References", ["Document / Standard", "Title", "Source"], rows, REF_W);
const defTable = (rows) => dataTable("Definitions & Abbreviations", ["Term", "Definition"], rows, DEF_W);
const stageTable = (rows) => dataTable("Inspection and Test Stages", ["Stage", "Activity", "Description"], rows, STG_W);
const respTable = (rows) => dataTable("Responsibilities", ["Role", "Responsibility"], rows, RSP_W);
const refNote = body(t("Standards are cited by number and title and apply in their current published edition. Confirm the edition and any client or project specification that takes precedence before use."));

function control(docNo, docTitle) {
  return [
    ["Document Number", docNo],
    ["Document Title", docTitle],
    ["Document Type", "Procedure (Tier 3)"],
    ["Version", "1.0"],
    ["Issue Date", ISSUE_DATE],
    ["Review Date", REVIEW_DATE_PRO],
    ["Document Owner", `${b.ENTITIES.specialists.name} ${b.ENTITIES.specialists.acn}`],
    ["Classification", "CONTROLLED"],
    ["Filing Location", FILING],
  ];
}

const itrClose = (series, parent) => [
  h1("Test Equipment Management"),
  bul("All measuring and test instruments used under this procedure are recorded with their calibration certificate and due date."),
  bul("Confirm each instrument is within calibration before use and record the instrument against each test so results are traceable."),
  h1("Inspection and Test Records"),
  bul(`Each activity, item or test is recorded on its own controlled Inspection Test Record (${series} series) capturing identity, checklist, results and completion sign-off.`),
  bul("ITRs are completed against this procedure and the client-approved ITP; acceptance criteria and tolerances are taken from the manufacturer data, the applicable standard and the project specification."),
  bul("Completed ITRs are signed by the contractor, reviewed by the supervisor and accepted by the client, and filed against the project."),
  noteBox(`Each activity in this discipline has its own ITR in the ${series} series. This procedure defines the method; the ITRs capture the results.`),
];

// =====================================================================
// FIR - Fire Protection Systems
// =====================================================================
const firContent = [
  h1("1. Purpose"),
  body(t("This procedure defines how B2BEM installs, inspects and tests fixed and portable fire protection systems - fire water mains and hydrants, sprinkler and deluge systems, foam and gaseous suppression, fire pumps and tanks, dampers, passive fire protection and portable equipment - through installation, commissioning and handover. It sets the method, hold points and acceptance basis so each system is installed to its design standard and every test is captured on a controlled inspection and test record.")),
  h1("2. Scope"),
  body(t("This procedure applies to the fire protection work that B2BEM performs on B2BEM and client sites. It covers fire water ring mains and hydrants, hose reels and cabinets, automatic sprinkler pipework and heads, deluge and pre-action valve sets, foam and gaseous suppression systems, fire pump sets and fire water storage, fire and smoke dampers, passive fire penetration seals, portable fire equipment placement and the mechanical interfaces to the fire detection and alarm system.")),
  body(t("It does not cover the electrical installation, loop wiring and commissioning of the fire detection and alarm system, which are addressed under B2BEM-COM-PRO-001 and the B2BEM-COM series (AS 1670.1), and it does not cover piping fabrication and hydrostatic test method detail, which follow B2BEM-PIP-PRO-001. Building fire safety assessments and evacuation planning are outside this procedure.")),
  h1("3. References"),
  refTable([
    ["AS 2419.1", "Fire hydrant installations - system design, installation and commissioning", "External"],
    ["AS 2118.1", "Automatic fire sprinkler systems - general systems", "External"],
    ["AS 2441", "Installation of fire hose reels", "External"],
    ["AS 2941", "Fixed fire protection installations - pumpset systems", "External"],
    ["AS 2304", "Water storage tanks for fire protection systems", "External"],
    ["AS 1682.1 / 1682.2", "Fire, smoke and air dampers - specification and installation", "External"],
    ["AS 4072.1", "Components for the protection of openings in fire-resistant separating elements - service penetrations and control joints", "External"],
    ["AS 2444", "Portable fire extinguishers and fire blankets - selection and location", "External"],
    ["AS 1851", "Routine service of fire protection systems and equipment", "External"],
    ["AS 1670.1", "Fire detection, warning, control and intercom systems - fire", "External"],
    ["Work Health and Safety Act 2020 (WA)", "Primary WHS duties - Western Australia", "External"],
    ["WHS (General) Regulations 2022 (WA)", "General work health and safety regulations", "External"],
    ["B2BEM-PIP-PRO-001", "Piping Installation, Welding and Pressure Testing Procedure", "Internal"],
    ["B2BEM-COM-PRO-001", "Electrical Construction, Inspection and Test Procedure", "Internal"],
    ["B2BEM-HS-FRM-006", "Work Permit", "Internal"],
    ["B2BEM-FIR-ITR (series)", "Fire protection inspection and test records", "Internal"],
  ]),
  refNote,
  h1("4. Definitions & Abbreviations"),
  defTable([
    ["FRL", "Fire Resistance Level - the fire rating of a barrier expressed as structural adequacy / integrity / insulation minutes."],
    ["Booster", "The brigade connection assembly that allows the attending fire service to boost the fire main pressure."],
    ["Deluge system", "An open-head suppression system where a deluge valve releases water to all heads in the protected area at once."],
    ["Pre-action system", "A sprinkler system where water is held back by a valve that requires detection operation (and head operation for double interlock) before water enters the pipework."],
    ["Clean agent", "A gaseous suppression agent that extinguishes without residue and is safe for energised equipment at design concentration."],
    ["Room integrity test", "A door-fan test that predicts the agent hold time of a protected enclosure."],
    ["Cause-and-effect matrix", "The approved schedule mapping each fire initiating device to the required alarm, control and shutdown actions."],
    ["ITR", "Inspection Test Record - the controlled record that captures the inspection and test results for one activity or system."],
  ]),
  h1("5. Inspection and Test Stages"),
  body(t("Fire protection inspection and testing progresses through the stages below. Each stage is completed and signed off before the next begins.")),
  stageTable([
    ["1", "Design and material verification", "Verify systems, equipment and materials against the approved fire design and standards, with certificates retained."],
    ["2", "Installation", "Install mains, systems, equipment and passive protection to the approved design and manufacturer data."],
    ["3", "Pressure and integrity testing", "Hydrostatically test mains and pipework and integrity-test protected enclosures."],
    ["4", "Function and performance testing", "Flow tests, pump performance, valve set function tests and damper drop tests with recorded results."],
    ["5", "Interface verification", "Prove every mechanical interface to the fire detection and alarm system against the cause-and-effect matrix."],
    ["6", "Reinstatement and handover", "Return all systems to automatic, complete registers and baseline service records, and hand over."],
  ]),
  h1("6. Fire Water Supply and Hydrants"),
  num("Install and test fire water ring mains and underground mains with thrust restraint, flushing, hydrostatic testing and disinfection recorded on B2BEM-FIR-ITR-001 (test conduct per B2BEM-PIP-ITR-018)."),
  num("Install pillar hydrants and boosters per AS 2419.1 and flow test at the design flow with residual pressure verified at the most disadvantaged hydrant (B2BEM-FIR-ITR-002)."),
  num("Install hose reels and hydrant cabinets with discharge checks per AS 2441 (B2BEM-FIR-ITR-003)."),
  num("Confirm fire water storage capacity, suction arrangement and refill per AS 2304 and the system design (B2BEM-FIR-ITR-010, erection and testing per the B2BEM-TNK series)."),
  h1("7. Sprinkler, Deluge and Suppression Systems"),
  num("Install sprinkler pipework, control valve sets and heads to the approved AS 2118.1 design, with hydrostatic test, drain and alarm tests recorded (B2BEM-FIR-ITR-004 and B2BEM-FIR-ITR-005)."),
  num("Install and function test deluge / pre-action valve sets from every release path, with water delivery tested to the extent the design permits (B2BEM-FIR-ITR-006)."),
  num("Install foam systems and verify proportioning at design flow; contain and dispose of foam solution per the environmental approval (B2BEM-FIR-ITR-007)."),
  num("Install gaseous / clean-agent systems with pipework pressure tested, the room integrity test passed and the release sequence proven without discharge (B2BEM-FIR-ITR-008)."),
  warningBox("Gaseous suppression discharge and occupancy controls are life-safety critical. Lock off cylinders and control entry to the protected space until the warning, delay and entry controls are proven."),
  h1("8. Fire Pumps"),
  num("Install fire pump sets per AS 2941 - pump room, suction, drivers, controllers and alarms - with mechanical detail per the B2BEM-MEC series where used (B2BEM-FIR-ITR-009)."),
  num("Performance test at churn, rated and 150 percent flow against the pump curve, prove automatic starting and record driver parameters (B2BEM-FIR-ITR-009)."),
  h1("9. Dampers, Passive Protection and Portable Equipment"),
  num("Install and drop-test fire and smoke dampers per AS 1682 at fire barriers, with ductwork under the B2BEM-HVC series (B2BEM-FIR-ITR-011)."),
  num("Inspect penetration seals and fire-rated barrier reinstatement against the tested systems per AS 4072.1 and complete the penetration register (B2BEM-FIR-ITR-012, aligned with B2BEM-INS-ITR-011)."),
  num("Select and place portable fire equipment per AS 2444 with baseline tags per AS 1851 (B2BEM-FIR-ITR-013)."),
  h1("10. Detection and Alarm Interfaces"),
  num("Operate every mechanical initiating device and monitored valve and prove the signal at the fire panel, and prove fire trip outputs to plant against the cause-and-effect matrix (B2BEM-FIR-ITR-014, electrical counterpart on the B2BEM-COM series)."),
  cautionBox("Isolations applied to fire systems for testing must be controlled, logged and removed the same shift. Confirm every system is returned to automatic before the area is left."),
].concat(itrClose("B2BEM-FIR-ITR", "B2BEM-FIR-PRO-001"), [
  h1("Hold Points and Acceptance"),
  bul("Hold points and witness points are set in the project ITP; work does not proceed past a hold point until the nominated party releases it."),
  bul("Typical fire protection hold points are underground main test and disinfection before backfill / connection, pump performance test witness, gaseous system integrity test, and interface testing before handover."),
  bul("Outstanding punch-list items are recorded, risk-assessed and closed or carried with client agreement before handover."),
  h1("Health, Safety and Environment"),
  bul("Work is carried out under a Work Permit (B2BEM-HS-FRM-006) with isolations verified before work starts; fire system impairments follow the site impairment process with the client and insurer notified where required."),
  bul("Pressure testing is a controlled activity with exclusion zones enforced (per B2BEM-PIP-PRO-001)."),
  bul("Test water, foam solution and disinfection chemicals are contained and disposed of per the environmental approval."),
  h1("Responsibilities"),
  respTable([
    ["Fire Systems Supervisor", "Plan and supervise installation and testing; confirm system completion and impairment controls."],
    ["Installing Technician", "Install and test to the design standards and manufacturer data; record results accurately."],
    ["Test Coordinator", "Coordinate flow, performance and interface tests with the client and attending stakeholders."],
    ["QA/QC", "Verify ITRs, registers and certificates are complete and punch items are managed to closure."],
    ["Client Representative", "Attend hold and witness points; accept completed records."],
  ]),
]);

// =====================================================================
// SCF - Scaffolding & Temporary Works
// =====================================================================
const scfContent = [
  h1("1. Purpose"),
  body(t("This procedure defines how B2BEM erects, inspects, maintains and dismantles scaffolding and temporary works - access scaffolds, towers, suspended scaffolds, formwork support, propping, edge protection, temporary access and loading platforms. It sets the inspection regime, hold points and records so every temporary structure is fit for its duty from handover to dismantle.")),
  h1("2. Scope"),
  body(t("This procedure applies to scaffolding and temporary works that B2BEM erects, uses or controls on B2BEM and client sites. It covers erection and handover inspection, periodic re-inspection, modification control, mobile and suspended scaffolds, birdcages, formwork and falsework support, temporary propping and shoring, temporary edge protection, temporary access ways, loading platforms and controlled dismantling.")),
  body(t("It does not cover permanent structural works and concrete quality, which are addressed in B2BEM-CIV-PRO-001, and it does not cover the erection and testing of material hoists and cranes, which are addressed in B2BEM-LFT-PRO-001 and the B2BEM-LFT series.")),
  h1("3. References"),
  refTable([
    ["AS/NZS 1576 (series)", "Scaffolding - general requirements, couplers, prefabricated and suspended scaffolding", "External"],
    ["AS/NZS 4576", "Guidelines for scaffolding", "External"],
    ["AS 1657", "Fixed platforms, walkways, stairways and ladders - design, construction and installation", "External"],
    ["AS/NZS 1892 (series)", "Portable ladders", "External"],
    ["AS 3610", "Formwork for concrete", "External"],
    ["AS/NZS 4994 (series)", "Temporary edge protection", "External"],
    ["Work Health and Safety Act 2020 (WA)", "Primary WHS duties - Western Australia", "External"],
    ["WHS (General) Regulations 2022 (WA)", "General regulations - high-risk work licensing and scaffold inspection duties", "External"],
    ["B2BEM-CIV-PRO-001", "Civil, Structural, Earthworks and Roadways Inspection and Test Procedure", "Internal"],
    ["B2BEM-LFT-PRO-001", "Lifting Equipment and Rigging Inspection and Test Procedure", "Internal"],
    ["B2BEM-HS-FRM-006", "Work Permit", "Internal"],
    ["B2BEM-SCF-ITR (series)", "Scaffolding and temporary works inspection and test records", "Internal"],
  ]),
  refNote,
  h1("4. Definitions & Abbreviations"),
  defTable([
    ["Scaftag", "The tag system at scaffold access points showing status, duty, load and last inspection."],
    ["Duty classification", "The platform load class (light / medium / heavy / special) per AS/NZS 1576.1."],
    ["HRW licence", "High-risk work licence - scaffolding classes SB (basic), SI (intermediate), SA (advanced) per the WHS (General) Regulations 2022 (WA)."],
    ["Falsework", "The temporary structure that supports formwork and concrete until the permanent structure is self-supporting."],
    ["Temporary works", "Engineered temporary structures - propping, shoring, platforms, edge protection - required to execute the permanent works."],
    ["Handover certificate", "The record by which the scaffolder hands a completed scaffold to the user."],
    ["ITR", "Inspection Test Record - the controlled record that captures the inspection results for one structure or activity."],
  ]),
  h1("5. Inspection and Test Stages"),
  body(t("Scaffolding and temporary works progress through the stages below. Each stage is completed and signed off before the next begins.")),
  stageTable([
    ["1", "Design and planning", "Confirm the design or supplier configuration, ground conditions and licensing before erection."],
    ["2", "Erection", "Erect by licensed personnel to the design / system manual with progressive inspection."],
    ["3", "Handover", "Full inspection, handover certificate and scaftag before first use."],
    ["4", "In-service inspection", "Periodic re-inspection (30-day maximum where a fall over 4 m is possible), post-event inspection and modification control."],
    ["5", "Dismantle", "Controlled dismantle, component recovery and area sign-off."],
  ]),
  h1("6. Design, Licensing and Erection"),
  num("Confirm a scaffold design or supplier layout exists where the configuration requires one, and the ground / supporting structure suits the imposed loads (B2BEM-SCF-ITR-001)."),
  num("Confirm erection personnel hold the correct HRW scaffolding licence class for the work per the WHS (General) Regulations 2022 (WA)."),
  num("Erect scaffolds to AS/NZS 1576 and the system manual with ties, bracing and containment per the design; keep incomplete scaffolds tagged DO NOT USE."),
  warningBox("A person must not use an incomplete or unhandedover scaffold. Access is barred until the handover inspection is complete and the scaftag is current."),
  h1("7. Handover and In-Service Control"),
  num("Complete the full handover inspection and certificate, fit the scaftag and register the scaffold (B2BEM-SCF-ITR-001; towers B2BEM-SCF-ITR-004; suspended B2BEM-SCF-ITR-005; birdcages B2BEM-SCF-ITR-006)."),
  num("Re-inspect at intervals not exceeding 30 days where a person or object could fall more than 4 metres, after any incident, repair or severe weather, and per site rules where more frequent (B2BEM-SCF-ITR-002)."),
  num("Control every modification - authorisation, licensed execution, re-inspection and re-tag (B2BEM-SCF-ITR-003)."),
  h1("8. Temporary Works"),
  num("Inspect formwork and falsework temporary support against the certified design per AS 3610, with pre-pour certification and strength-based release (B2BEM-SCF-ITR-007, concrete records per the B2BEM-CIV series)."),
  num("Install and monitor temporary propping and shoring to the engineered design with preload and removal authorisation recorded (B2BEM-SCF-ITR-008)."),
  num("Install temporary edge protection per AS/NZS 4994 and the manufacturer manual (B2BEM-SCF-ITR-009)."),
  num("Provide compliant temporary access - stairs, ramps, walkways and ladders (B2BEM-SCF-ITR-010)."),
  num("Install loading platforms and hoist landings to the engineered design with load signage and interface checks (B2BEM-SCF-ITR-011, hoist per the B2BEM-LFT series)."),
  cautionBox("Falsework, propping and loading platforms are engineered structures. No component is removed, repositioned or overloaded outside the design without the engineer's approval."),
  h1("9. Dismantle"),
  num("Dismantle under authorisation in the reverse or specified sequence with exclusion zones, component recovery and area sign-off (B2BEM-SCF-ITR-012)."),
].concat(itrClose("B2BEM-SCF-ITR", "B2BEM-SCF-PRO-001"), [
  h1("Hold Points and Acceptance"),
  bul("Hold points and witness points are set in the project ITP; work does not proceed past a hold point until the nominated party releases it."),
  bul("Typical hold points are scaffold handover before first use, formwork pre-pour certification, propping preload verification, and engineer release before stripping or prop removal."),
  bul("Outstanding punch-list items are recorded, risk-assessed and closed or carried with client agreement before handover."),
  h1("Health, Safety and Environment"),
  bul("Work is carried out under a Work Permit (B2BEM-HS-FRM-006) where the site requires; work at height controls and exclusion zones apply during erection, alteration and dismantle."),
  bul("Clearances to overhead electrical services are maintained per WA requirements and site permits."),
  bul("Components are lowered under control - nothing is dropped or thrown from height."),
  h1("Responsibilities"),
  respTable([
    ["Scaffold Supervisor", "Plan and supervise erection, alteration and dismantle; control handover and tagging."],
    ["Licensed Scaffolder", "Erect, alter and dismantle within licence class; report defects immediately."],
    ["Temporary Works Engineer", "Design, certify, and release temporary works; disposition non-conformances."],
    ["Competent Inspector", "Perform handover and periodic inspections and keep the register current."],
    ["QA/QC", "Verify ITRs and registers are complete and punch items are managed to closure."],
    ["Client Representative", "Attend hold and witness points; accept completed records."],
  ]),
]);

// =====================================================================
// BAL - Machine Balancing, Alignment & Condition Monitoring
// =====================================================================
const balContent = [
  h1("1. Purpose"),
  body(t("This procedure defines how B2BEM performs rotating-machinery reliability work - precision shaft alignment, field and workshop dynamic balancing, vibration baselines and surveys, thermographic surveys, oil sampling and drive alignment. It sets the method, acceptance basis and records so machine condition work is repeatable, trended and traceable to the standards and OEM data.")),
  h1("2. Scope"),
  body(t("This procedure applies to balancing, alignment and condition monitoring that B2BEM performs on B2BEM and client sites - as-found / as-left precision alignment, single-plane and two-plane field balancing, workshop rotor balancing, commissioning vibration baselines, routine vibration surveys, thermography, oil sampling and analysis, belt drive verification, and soft-foot / pipe-strain checks.")),
  body(t("It does not cover the mechanical installation of equipment, which is addressed in B2BEM-MEC-PRO-001 and its ITRs (which carry their own installation-level alignment and run checks), and it does not cover the reliability program definition, which follows B2BEM-MT-PRO-004 (FMECA Reliability). This procedure provides the records those programs consume.")),
  h1("3. References"),
  refTable([
    ["ISO 21940-11", "Mechanical vibration - rotor balancing - procedures and tolerances for rotors with rigid behaviour", "External"],
    ["ISO 20816 (series)", "Mechanical vibration - measurement and evaluation of machine vibration", "External"],
    ["ISO 18436 (series)", "Condition monitoring and diagnostics of machines - qualification of personnel", "External"],
    ["ISO 4406", "Hydraulic fluid power - fluids - method for coding the level of contamination by solid particles", "External"],
    ["Work Health and Safety Act 2020 (WA)", "Primary WHS duties - Western Australia", "External"],
    ["WHS (General) Regulations 2022 (WA)", "General work health and safety regulations", "External"],
    ["B2BEM-MEC-PRO-001", "Mechanical Fixed Plant, Mining and Conveyor Equipment Inspection and Test Procedure", "Internal"],
    ["B2BEM-MT-PRO-004", "FMECA Reliability Procedure", "Internal"],
    ["B2BEM-HS-FRM-006", "Work Permit", "Internal"],
    ["B2BEM-BAL-ITR (series)", "Balancing, alignment and condition monitoring records", "Internal"],
  ]),
  refNote,
  h1("4. Definitions & Abbreviations"),
  defTable([
    ["Soft foot", "A machine foot that does not sit flat on its base, distorting the frame when tightened."],
    ["Pipe strain", "External force from connected pipework that moves or distorts a machine, defeating alignment."],
    ["G-grade", "The ISO 21940-11 balance quality grade (for example G 6.3) defining permissible residual unbalance for a rotor class and speed."],
    ["1X", "Vibration at shaft rotational frequency - the dominant component of unbalance."],
    ["Baseline", "The commissioning vibration reference set against which in-service surveys are trended."],
    ["ISO 20816 zones", "Evaluation zones A to D for machine vibration severity by machine group and support type."],
    ["Cleanliness code", "The ISO 4406 three-number code for solid particle contamination of a lubricant."],
    ["CM", "Condition monitoring."],
    ["ITR", "Inspection Test Record - the controlled record that captures the results for one activity or survey."],
  ]),
  h1("5. Inspection and Test Stages"),
  body(t("Rotating-machinery reliability work progresses through the stages below for each machine.")),
  stageTable([
    ["1", "Pre-alignment verification", "Soft-foot and pipe-strain checks before any precision alignment."],
    ["2", "Precision alignment", "Laser alignment with as-found and as-left records to tolerance."],
    ["3", "Balancing", "Field (single / two plane) or workshop balancing to the ISO 21940-11 grade."],
    ["4", "Baseline", "Commissioning vibration baseline loaded to the CM database."],
    ["5", "Condition monitoring", "Routine vibration, thermography and oil analysis with trend-based actions."],
  ]),
  h1("6. Alignment"),
  num("Verify and correct soft foot and pipe strain before precision alignment (B2BEM-BAL-ITR-010)."),
  num("Perform precision laser alignment with as-found and as-left readings to the tolerance for the machine speed, applying thermal growth offsets per the OEM (B2BEM-BAL-ITR-001)."),
  num("Verify belt / sheave and chain drive alignment and tension to the OEM data (B2BEM-BAL-ITR-009)."),
  cautionBox("Alignment work is performed under isolation with zero energy verified. Guards are removed and reinstated under the permit, and shafts are rotated by hand only under control."),
  h1("7. Balancing"),
  num("Confirm by spectrum analysis that the condition is unbalance before balancing - do not balance out misalignment, looseness or resonance."),
  num("Perform single-plane field balancing for narrow rotors (B2BEM-BAL-ITR-002) and two-plane balancing where rotor geometry or cross-effect requires (B2BEM-BAL-ITR-003), to the ISO 21940-11 grade and the ISO 20816 acceptance zone."),
  num("Balance removed rotors in the workshop on a verified balancing machine and issue the balance certificate with the rotor (B2BEM-BAL-ITR-004)."),
  warningBox("Field balancing involves running machinery with temporary trial masses. Verify mass attachment, guard integrity and personnel exclusion from the rotor plane before every run."),
  h1("8. Condition Monitoring"),
  num("Capture the commissioning vibration baseline at stable operating condition and load it to the CM database with alert / alarm bands set (B2BEM-BAL-ITR-005)."),
  num("Perform routine vibration surveys against the baseline, assign condition status and raise actions at trigger levels (B2BEM-BAL-ITR-006)."),
  num("Perform thermographic surveys under representative load with anomalies classified by temperature rise (B2BEM-BAL-ITR-007)."),
  num("Sample and analyse lubricants against the ISO 4406 target codes and program limits (B2BEM-BAL-ITR-008)."),
  num("Confirm survey and analysis personnel hold the ISO 18436 category the program nominates for the technology."),
  noteBox("Condition monitoring value comes from consistency - same points, same mounting, same settings, comparable operating condition. Deviations from the program method are recorded on the ITR."),
].concat(itrClose("B2BEM-BAL-ITR", "B2BEM-BAL-PRO-001"), [
  h1("Hold Points and Acceptance"),
  bul("Hold points and witness points are set in the project ITP or maintenance program; work does not proceed past a hold point until the nominated party releases it."),
  bul("Typical hold points are pre-alignment release (soft foot / pipe strain), balance acceptance before return to service, and baseline acceptance before handover to the CM program."),
  bul("Machines exceeding action levels are dispositioned through the maintenance system with this procedure's records as evidence."),
  h1("Health, Safety and Environment"),
  bul("Work is carried out under a Work Permit (B2BEM-HS-FRM-006) with isolation and zero-energy verification for intrusive work."),
  bul("Running measurements near rotating plant maintain guards in place and use permanent measurement points wherever provided."),
  bul("Oil samples and waste lubricants are handled and disposed of per the site environmental requirements."),
  h1("Responsibilities"),
  respTable([
    ["Reliability / CM Technician", "Perform alignment, balancing and surveys to this procedure; maintain the CM database and trends."],
    ["Maintenance Supervisor", "Schedule the work, control isolations and act on condition reports."],
    ["Reliability Engineer", "Set acceptance levels, review trends and disposition exceedances (per B2BEM-MT-PRO-004)."],
    ["QA/QC", "Verify records are complete and actions are tracked to closure."],
    ["Client Representative", "Attend witness points where nominated; accept completed records."],
  ]),
]);

// =====================================================================
// HVY - High Voltage Switchyard / Substation (outdoor)
// =====================================================================
const hvyContent = [
  h1("1. Purpose"),
  body(t("This procedure defines how B2BEM installs, inspects and tests outdoor high voltage switchyard and substation infrastructure - earthing grids, structures, primary plant (circuit breakers, disconnectors, instrument transformers, surge arresters, power transformers), busbars and conductors, insulators, GIS where used, HV cable sealing ends, clearance verification and pre-energisation readiness. It sets the method, hold points and acceptance basis so the yard is constructed to AS 2067 and energised only when every record is complete.")),
  h1("2. Scope"),
  body(t("This procedure applies to outdoor high voltage switchyard and substation work above 1 kV a.c. that B2BEM performs on B2BEM and client sites - the yard-specific installation and testing scope listed above, through to pre-energisation readiness.")),
  body(t("It does not duplicate the electrical equipment test sets already defined in the B2BEM-COM series - transformer, protection relay, CT, VT, earthing system, HV cable and substation pre-energisation electrical records are completed under B2BEM-COM-PRO-001/002 and cross-referenced from the HVY records. HV switching, access and permits follow B2BEM-MT-PRO-009, B2BEM-MT-PRO-010 and B2BEM-MT-PRO-012 with B2BEM-HS-FRM-019/020. Civil works follow B2BEM-CIV-PRO-001.")),
  h1("3. References"),
  refTable([
    ["AS 2067", "Substations and high voltage installations exceeding 1 kV a.c.", "External"],
    ["AS 62271 (series)", "High-voltage switchgear and controlgear", "External"],
    ["AS 60076 (series)", "Power transformers", "External"],
    ["AS/NZS 3000", "Electrical installations (Wiring Rules) - LV interfaces", "External"],
    ["Work Health and Safety Act 2020 (WA)", "Primary WHS duties - Western Australia", "External"],
    ["WHS (General) Regulations 2022 (WA)", "General work health and safety regulations", "External"],
    ["B2BEM-COM-PRO-001", "Electrical Construction, Inspection and Test Procedure", "Internal"],
    ["B2BEM-COM-PRO-002", "Electrical Commissioning Procedure", "Internal"],
    ["B2BEM-MT-PRO-009 / 010 / 012", "HV operating, switching and access procedures", "Internal"],
    ["B2BEM-HS-FRM-019 / 020", "HV permits and access certificates", "Internal"],
    ["B2BEM-CIV-PRO-001", "Civil, Structural, Earthworks and Roadways Inspection and Test Procedure", "Internal"],
    ["B2BEM-HVY-ITR (series)", "High voltage switchyard inspection and test records", "Internal"],
  ]),
  refNote,
  h1("4. Definitions & Abbreviations"),
  defTable([
    ["Switchyard", "The outdoor high voltage enclosure containing primary plant, busbars and supporting infrastructure."],
    ["Primary plant", "The high voltage power equipment - breakers, disconnectors, instrument transformers, arresters, transformers."],
    ["GIS", "Gas-insulated switchgear - metal-enclosed switchgear insulated by SF6 (or alternative gas)."],
    ["Sealing end", "The outdoor termination of a high voltage cable onto open-air conductors."],
    ["Section clearance", "The AS 2067 clearance above areas where people or vehicles pass or work."],
    ["Safe working clearance", "The clearance maintained around equipment operated or read from ground level."],
    ["Uper", "Permissible residual unbalance (transformer context excluded) - not used in this procedure."],
    ["SVL", "Sheath voltage limiter - protects cable sheath insulation in specially bonded systems."],
    ["ITR", "Inspection Test Record - the controlled record that captures the results for one item or activity."],
  ]),
  h1("5. Inspection and Test Stages"),
  body(t("Switchyard construction progresses through the stages below. Each stage is completed and signed off before the next begins.")),
  stageTable([
    ["1", "Earthing and civil acceptance", "Buried grid installed, tested and recorded; foundations and structures accepted for fit-out."],
    ["2", "Primary plant installation", "Erect and connect primary plant to vendor procedures with site tests."],
    ["3", "Busbars and conductors", "Rigid and strung bus installed to design sag / tension with joint verification."],
    ["4", "Verification", "Clearance verification, cross-discipline record checks and protection completion."],
    ["5", "Pre-energisation readiness", "Yard walkdown, temporary earth reconciliation and energisation authorisation."],
  ]),
  h1("6. Earthing and Structures"),
  num("Install and test the yard earthing grid to the earthing design with buried joints inspected before backfill - a hold point - and grid resistance verified (B2BEM-HVY-ITR-001, site-wide earthing records per the B2BEM-COM series)."),
  num("Accept structures, gantries and foundations for electrical fit-out against the civil records, vendor bolt patterns and earthing bonds (B2BEM-HVY-ITR-002, civil quality per the B2BEM-CIV series)."),
  h1("7. Primary Plant"),
  num("Install and site test outdoor circuit breakers - erection, gas / medium, contact resistance, timing and functional tests per AS 62271.100 and the vendor schedule (B2BEM-HVY-ITR-003)."),
  num("Install and adjust disconnectors and earth switches with contact engagement, drive adjustment and interlock proving per AS 62271.102 (B2BEM-HVY-ITR-004)."),
  num("Install outdoor CTs and VTs with orientation, secondary terminations and earthing verified; electrical test sets per the B2BEM-COM series (B2BEM-HVY-ITR-005 and B2BEM-HVY-ITR-006)."),
  num("Install and baseline-test surge arresters per the insulation coordination design (B2BEM-HVY-ITR-007)."),
  num("Install power transformers - positioning, assembly, oil processing and yard checks per AS 60076 and the vendor schedule, with the electrical test set per the B2BEM-COM series (B2BEM-HVY-ITR-008)."),
  num("Install GIS where the design uses it, under vendor cleanliness and gas control (B2BEM-HVY-ITR-012)."),
  num("Install HV cable sealing ends with bonding per the design; cable tests per the B2BEM-COM series (B2BEM-HVY-ITR-013)."),
  warningBox("All work in or near the switchyard proceeds under the site HV access and permit system with proven de-energisation, earthing and safe approach distances (B2BEM-MT-PRO-009/010/012, B2BEM-HS-FRM-019/020). Treat all conductors as live until proven de-energised and earthed."),
  h1("8. Busbars, Insulators and Clearances"),
  num("Install rigid and strung busbars to design tension / sag with fittings, dampers and joint resistance verified (B2BEM-HVY-ITR-009)."),
  num("Install insulator strings and post insulators with condition, hardware security and creepage verified (B2BEM-HVY-ITR-010)."),
  num("Verify phase-to-earth, phase-to-phase, section and safe working clearances against AS 2067 and the design schedule - no non-conformance remains open at energisation (B2BEM-HVY-ITR-011)."),
  h1("9. Pre-Energisation"),
  num("Complete the yard readiness verification - records, walkdown, temporary earth reconciliation, signage and authorisation - together with the B2BEM-COM series substation pre-energisation record (B2BEM-HVY-ITR-014)."),
  cautionBox("SF6 is handled only by certified personnel with approved transfer equipment, all movements recorded by mass, and losses reported per site environmental requirements."),
].concat(itrClose("B2BEM-HVY-ITR", "B2BEM-HVY-PRO-001"), [
  h1("Hold Points and Acceptance"),
  bul("Hold points and witness points are set in the project ITP; work does not proceed past a hold point until the nominated party releases it."),
  bul("Typical switchyard hold points are buried earth grid inspection before backfill, transformer oil filling, clearance verification, and the pre-energisation walkdown and authorisation."),
  bul("Outstanding punch-list items are recorded, risk-assessed and closed (category A) or carried with client agreement before energisation."),
  h1("Health, Safety and Environment"),
  bul("All yard work proceeds under the HV access and permit system with switching by authorised personnel only (B2BEM-MT-PRO-009/010/012)."),
  bul("Mobile plant in the yard operates under spotter and clearance controls; no crane or elevated work proceeds inside energised sections without a specific permit and clearance assessment."),
  bul("Oil and SF6 handling are controlled activities with containment, recovery and reporting per site environmental requirements."),
  h1("Responsibilities"),
  respTable([
    ["HV Construction Supervisor", "Plan and supervise yard construction; control access and work fronts."],
    ["Installing Technician / Fitter", "Install plant to vendor procedures; record results accurately."],
    ["Test Technician", "Perform site tests within authorisation; record against vendor acceptance values."],
    ["Commissioning Coordinator", "Coordinate cross-discipline completion, clearances and energisation readiness."],
    ["QA/QC", "Verify ITRs, vendor records and punch lists are complete to energisation."],
    ["Client / Network Representative", "Attend hold and witness points; authorise energisation."],
  ]),
]);

// =====================================================================
const PROCS = [
  { docNo: "B2BEM-FIR-PRO-001", docTitle: "Fire Protection Systems Inspection and Test Procedure",
    bannerType: "Fire Protection Inspection & Test Procedure", content: firContent,
    related: [
      ["B2BEM-PIP-PRO-001", "Piping Installation, Welding and Pressure Testing Procedure"],
      ["B2BEM-COM-PRO-001", "Electrical Construction, Inspection and Test Procedure"],
      ["B2BEM-TNK-PRO-001", "Tanks and Vessels Inspection and Test Procedure"],
      ["B2BEM-HS-FRM-006", "Work Permit"],
      ["B2BEM-FIR-ITR-001", "Fire Protection Inspection and Test Records (series)"],
    ],
    versionDescription: "Initial issue - fire protection systems inspection and test procedure" },
  { docNo: "B2BEM-SCF-PRO-001", docTitle: "Scaffolding and Temporary Works Inspection and Test Procedure",
    bannerType: "Scaffolding & Temporary Works Procedure", content: scfContent,
    related: [
      ["B2BEM-CIV-PRO-001", "Civil, Structural, Earthworks and Roadways Inspection and Test Procedure"],
      ["B2BEM-LFT-PRO-001", "Lifting Equipment and Rigging Inspection and Test Procedure"],
      ["B2BEM-HS-FRM-006", "Work Permit"],
      ["B2BEM-SCF-ITR-001", "Scaffolding and Temporary Works Inspection and Test Records (series)"],
    ],
    versionDescription: "Initial issue - scaffolding and temporary works inspection and test procedure" },
  { docNo: "B2BEM-BAL-PRO-001", docTitle: "Machine Balancing, Alignment and Condition Monitoring Procedure",
    bannerType: "Balancing & Condition Monitoring Procedure", content: balContent,
    related: [
      ["B2BEM-MEC-PRO-001", "Mechanical Fixed Plant, Mining and Conveyor Equipment Inspection and Test Procedure"],
      ["B2BEM-MT-PRO-004", "FMECA Reliability Procedure"],
      ["B2BEM-HS-FRM-006", "Work Permit"],
      ["B2BEM-BAL-ITR-001", "Balancing, Alignment and Condition Monitoring Records (series)"],
    ],
    versionDescription: "Initial issue - machine balancing, alignment and condition monitoring procedure" },
  { docNo: "B2BEM-HVY-PRO-001", docTitle: "High Voltage Switchyard Inspection and Test Procedure",
    bannerType: "HV Switchyard Inspection & Test Procedure", content: hvyContent,
    related: [
      ["B2BEM-COM-PRO-001", "Electrical Construction, Inspection and Test Procedure"],
      ["B2BEM-COM-PRO-002", "Electrical Commissioning Procedure"],
      ["B2BEM-CIV-PRO-001", "Civil, Structural, Earthworks and Roadways Inspection and Test Procedure"],
      ["B2BEM-MT-PRO-009", "HV Operating and Switching Procedure"],
      ["B2BEM-HS-FRM-019", "HV Access / Permit Form"],
      ["B2BEM-HVY-ITR-001", "High Voltage Switchyard Inspection and Test Records (series)"],
    ],
    versionDescription: "Initial issue - high voltage switchyard inspection and test procedure" },
];

(async () => {
  for (const p of PROCS) {
    await b.buildDoc({
      docNo: p.docNo, docTitle: p.docTitle, bannerType: p.bannerType,
      issueDate: ISSUE_DATE, versionDescription: p.versionDescription,
      control: control(p.docNo, p.docTitle),
      related: p.related,
      content: p.content,
      file: `${p.docNo} - ${p.docTitle}.docx`,
    });
  }
  console.log("All 4 procedures built.");
})();
