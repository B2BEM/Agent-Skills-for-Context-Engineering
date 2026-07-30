// =====================================================================
// specs_scf.js - B2BEM-SCF-ITR-001..012 - Scaffolding & Temporary Works.
// Parent procedure: B2BEM-SCF-PRO-001. Entity: Enterprise Specialists.
// Standards: AS/NZS 1576 series, AS/NZS 4576, AS 1657, AS/NZS 1892,
// AS 3610 (formwork - cross-ref CIV), AS/NZS 4994 (edge protection).
// WHS Act 2020 (WA); WHS (General) Regulations 2022 (WA) - high-risk work
// (scaffolding) licensing and the 4 m / 30-day inspection duties.
// =====================================================================
const PARENT = "B2BEM-SCF-PRO-001";

const COMMON_DETAILS = [
  "Project / Site",
  "Area / Location",
  "Contractor / Scaffold company",
  "Work order / Task number",
  "ITP reference",
  "Inspection date",
];

const HRW_ITEM = "Confirm erection personnel hold the correct class of high-risk work (scaffolding) licence for the scaffold type and height per the WHS (General) Regulations 2022 (WA).";

module.exports = [
{
  docNo: "B2BEM-SCF-ITR-001",
  docTitle: "Scaffold Erection and Handover (Scaftag) - Full Inspection",
  intro: "This record captures the full inspection and handover of an erected scaffold - design compliance, foundations, structure, platforms, access and the handover certificate / scaftag - before first use.",
  warning: "A person must not use an incomplete scaffold. Keep the scaftag / handover status current, and remove or bar access to any scaffold that is incomplete, altered or damaged.",
  detailTitle: "SCAFFOLD DETAILS",
  details: [
    "Scaffold identification / tag number",
    "Scaffold type / system (modular, tube and coupler)",
    "Duty classification (light / medium / heavy / special)",
    "Height / bays / lifts",
    "Design / layout drawing reference (where required)",
    "Maximum platform load / bay",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "PRE-ERECTION", items: [
      HRW_ITEM,
      "Confirm a scaffold design or supplier layout exists where the configuration requires design (height, cantilever, tie pattern, sheeting, special duty) per AS/NZS 1576.1.",
      "Confirm ground conditions, sole boards and base plates suit the imposed loads, and services below are protected.",
    ]},
    { band: "STRUCTURE", items: [
      "Confirm standards, ledgers, transoms and braces are complete, plumb and level within tolerance, at the spacing per the system manual / design.",
      "Confirm ties are installed at the pattern and capacity per the design, and no tie is removed without an approved alteration.",
      "Confirm containment (mesh, shadecloth, sheeting) matches the design wind assessment.",
      "Confirm couplers / connections are correct type and tightened, and components are free of damage and excessive corrosion.",
    ]},
    { band: "PLATFORMS AND ACCESS", items: [
      "Confirm working platforms are fully decked, planks secured, with guardrails, midrails and toeboards per AS/NZS 1576.3.",
      "Confirm gaps between platform and structure meet the standard or edge protection is provided.",
      "Confirm access (stair, ladder access bay, gates) is complete and self-closing where fitted.",
      "Confirm clearances to overhead electrical services meet the WA requirements / permit conditions.",
    ]},
    { band: "HANDOVER", items: [
      "Complete the handover certificate, fit the scaftag (duty, load, date, inspector) and record the scaffold in the site register.",
      "Confirm the next inspection date is set - not exceeding 30 days where a person or object could fall more than 4 metres (WHS (General) Regulations 2022 (WA)).",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-002",
  docTitle: "Scaffold Periodic Re-Inspection",
  intro: "This record captures the periodic re-inspection of an in-service scaffold - at intervals not exceeding 30 days where a fall of more than 4 metres is possible, after any incident, repair or weather event that could affect stability, and per site rules where more frequent.",
  detailTitle: "SCAFFOLD DETAILS",
  details: [
    "Scaffold identification / tag number",
    "Handover certificate reference (B2BEM-SCF-ITR-001)",
    "Duty classification",
    "Reason for inspection (periodic / post-event)",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "RE-INSPECTION", items: [
      "Confirm the scaffold matches the handover configuration - no unauthorised alterations, removed ties, planks or guardrails.",
      "Confirm foundations, sole boards and base plates remain sound (no settlement, undermining or water damage).",
      "Confirm structure remains plumb, braced and tied; couplers tight; no damaged or corroded components.",
      "Confirm platforms remain fully decked and clear of excessive stored material (within the duty rating).",
      "Confirm access ways, gates and ladders remain compliant and unobstructed.",
      "Confirm containment / sheeting is secure and consistent with the wind design.",
    ]},
    { band: "OUTCOME", items: [
      "Update the scaftag with the inspection date and inspector, and update the scaffold register.",
      "Where defects are found, bar access (remove tag / fit DO NOT USE) until rectified under B2BEM-SCF-ITR-003.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-003",
  docTitle: "Scaffold Modification / Alteration",
  intro: "This record captures an authorised modification or alteration to an in-service scaffold - scope, authorisation, execution by licensed scaffolders and re-inspection / re-tag before return to use.",
  detailTitle: "MODIFICATION DETAILS",
  details: [
    "Scaffold identification / tag number",
    "Original handover reference (B2BEM-SCF-ITR-001)",
    "Description of modification",
    "Design / engineering approval reference (where required)",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "BEFORE MODIFICATION", items: [
      "Confirm the modification is authorised and, where it affects ties, load paths, cantilevers or sheeting, is approved against the scaffold design.",
      HRW_ITEM,
      "Bar access to affected bays / lifts and update the tag to DO NOT USE while the scaffold is incomplete.",
    ]},
    { band: "EXECUTION AND RETURN TO SERVICE", items: [
      "Execute the modification with components of the same system and capacity; do not mix incompatible systems without design approval.",
      "Re-inspect the affected areas to the B2BEM-SCF-ITR-001 criteria after modification.",
      "Reinstate the scaftag with the new inspection date, record the modification in the scaffold register, and restart the periodic inspection cycle.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-004",
  docTitle: "Mobile / Tower Scaffold",
  intro: "This record captures the assembly inspection and handover of a mobile or tower scaffold - configuration to the supplier manual, height-to-base ratio, castors, access and tag.",
  detailTitle: "TOWER DETAILS",
  details: [
    "Tower identification / tag number",
    "System / model",
    "Platform height / height-to-base ratio",
    "Duty rating",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "ASSEMBLY", items: [
      "Assemble the tower to the supplier manual with all braces, stabilisers / outriggers and platform components fitted.",
      "Confirm the height-to-least-base-width ratio does not exceed the manual limit for inside / outside use.",
      "Confirm castors are rated, locked, and legs / adjustable bases are within their adjustment limits on firm level ground.",
      "Confirm internal access (ladder / stair) and trapdoor platforms - no climbing of the outside frame.",
      "Confirm guardrails, midrails and toeboards at the working platform.",
    ]},
    { band: "USE AND HANDOVER", items: [
      "Confirm the tower is moved only from ground level, unoccupied, with materials removed and castors locked after each move.",
      "Confirm overhead clearances (services, structures) along the movement path.",
      "Fit the tag and record the tower in the register with its inspection cycle.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-005",
  docTitle: "Suspended / Hung Scaffold",
  intro: "This record captures the installation inspection and handover of a suspended or hung scaffold - rigging / suspension design, anchorages, hoists or fixed suspension, platform and fall arrest - per AS/NZS 1576 and the approved design.",
  warning: "Suspended scaffolding is high-risk work requiring the advanced scaffolding licence class and an engineered suspension design. Do not load the scaffold until the suspension system and anchorages are verified against the design.",
  detailTitle: "SUSPENDED SCAFFOLD DETAILS",
  details: [
    "Scaffold identification / tag number",
    "Type (swing stage / hung platform / needle)",
    "Suspension design reference",
    "Anchorage / counterweight schedule",
    "Rated load",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "SUSPENSION SYSTEM", items: [
      "Confirm the suspension design (needles, outriggers, counterweights, anchor points) is engineered and matches the field installation.",
      "Confirm anchorages / counterweights are installed per the design with the required factor and no unauthorised substitution.",
      "Confirm suspension ropes / chains / tubes, hoists and secondary (safety) ropes are rated, tagged and inspected.",
      HRW_ITEM,
    ]},
    { band: "PLATFORM AND CONTROLS", items: [
      "Confirm platform, guardrails, toeboards and end gates are complete and the platform hangs level.",
      "Function test hoists (powered or manual) through travel with limit and overspeed / secondary devices proven where fitted.",
      "Confirm independent fall-arrest anchorage and harness use arrangements for occupants per the design and site rules.",
    ]},
    { band: "HANDOVER", items: [
      "Load test / proof check per the design before first use and record the result.",
      "Fit the tag, record in the register, and set the inspection cycle (including rigging inspections each shift where required).",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-006",
  docTitle: "Birdcage / Access Scaffold",
  intro: "This record captures the erection inspection and handover of a birdcage or general access scaffold - grid configuration, bracing, decks and access - to the system manual or design.",
  detailTitle: "BIRDCAGE DETAILS",
  details: [
    "Scaffold identification / tag number",
    "Grid spacing / height",
    "Deck level(s) and duty",
    "Design reference (where required)",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "STRUCTURE", items: [
      "Confirm standard grid spacing, base support and levelling per the system manual / design for the deck duty.",
      "Confirm plan bracing and face bracing per the manual / design - a birdcage relies on its bracing pattern for stability.",
      "Confirm ties or buttresses where the height or use requires them.",
      HRW_ITEM,
    ]},
    { band: "DECK AND ACCESS", items: [
      "Confirm the deck is fully planked, secured, with edge protection at all open edges and penetrations protected.",
      "Confirm access bays / stairs and their gates are complete.",
      "Confirm lighting / services penetrations through the deck are trimmed and protected where present.",
    ]},
    { band: "HANDOVER", items: [
      "Complete handover, fit the scaftag and register the scaffold with its inspection cycle.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-007",
  docTitle: "Formwork and Falsework - Temporary Support",
  intro: "This record captures the inspection of formwork and falsework temporary support systems against AS 3610 and the formwork design - foundations, props / frames, bracing and release authorisation. Concrete placement and formwork surface finish acceptance are recorded on the B2BEM-CIV series; use this record for the temporary support structure.",
  caution: "Falsework must not be stripped or backpropping removed without the release authority based on concrete strength results per AS 3610 and the design.",
  detailTitle: "FALSEWORK DETAILS",
  details: [
    "Structure / pour identification",
    "Formwork design reference / certifier",
    "System (frames / props / soldiers)",
    "Design load case",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "BEFORE LOADING", items: [
      "Confirm the falsework matches the certified formwork design - member sizes, spacing, bracing and connections.",
      "Confirm foundations / sole plates and screw jack extensions are within design limits.",
      "Confirm lacing and bracing are complete and connections tight; no mixed or damaged components.",
      "Confirm the pre-pour inspection certificate is signed by the nominated inspector per AS 3610.",
    ]},
    { band: "DURING AND AFTER LOADING", items: [
      "Monitor the falsework during placement for settlement or movement and stop work at the design trigger.",
      "Confirm stripping and backpropping sequence follows the design release based on verified concrete strength (cross-ref B2BEM-CIV series records).",
      "Record release authorisation and any re-shoring left in place.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-008",
  docTitle: "Temporary Propping / Shoring",
  intro: "This record captures the installation inspection of temporary propping or shoring to an engineered design - props, needles, dead shores and trench / structural shoring - including preload where specified and removal authorisation.",
  detailTitle: "PROPPING DETAILS",
  details: [
    "Structure / element supported",
    "Propping design reference / engineer",
    "Prop / shore type and capacity",
    "Preload requirement",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "INSTALLATION", items: [
      "Confirm the propping design is issued for construction and matches the field condition being supported.",
      "Install props / shores at the design positions, plumb, with top and bottom bearing per the design.",
      "Confirm foundations / spreaders distribute load per the design and props are within extension limits.",
      "Apply preload where the design requires and record the method and value.",
      "Confirm bracing / restraint of props against lateral load per the design.",
    ]},
    { band: "MONITORING AND REMOVAL", items: [
      "Monitor movement (survey points / tell-tales) at the design frequency and act on triggers.",
      "Remove propping only under the engineer's release and in the specified sequence.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-009",
  docTitle: "Temporary Edge Protection / Guardrail",
  intro: "This record captures the installation inspection of temporary edge protection and guardrail systems per AS/NZS 4994 - posts, rails, toeboards, and fixing to the structure - at roof edges, slabs, penetrations and voids.",
  detailTitle: "EDGE PROTECTION DETAILS",
  details: [
    "Area / edge protected",
    "System / manufacturer",
    "Classification / load rating",
    "Fixing type",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "INSTALLATION", items: [
      "Confirm the system is rated for the application per AS/NZS 4994 and installed per the manufacturer manual.",
      "Confirm post spacing, rail heights, midrail and toeboard per the standard and manual.",
      "Confirm fixings to the structure (clamps, anchors, counterweights) match the manual and substrate.",
      "Confirm penetrations and voids within the area are covered (secured, load-rated, signed) or barricaded.",
      "Confirm gates / removable sections self-close or are reinstated after access.",
    ]},
    { band: "IN SERVICE", items: [
      "Inspect after any impact, alteration or severe weather and before reuse on the next work front.",
      "Record the edge protection in the register with its inspection cycle.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-010",
  docTitle: "Temporary Access - Stairs, Ramps and Ladders",
  intro: "This record captures the inspection of temporary access ways - stair towers and stair units, ramps, walkways and ladders - against AS 1657, AS/NZS 1892 and the supplier manuals.",
  detailTitle: "ACCESS DETAILS",
  details: [
    "Access identification / location",
    "Type (stair tower / stair unit / ramp / ladder)",
    "System / manufacturer",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "INSTALLATION", items: [
      "Confirm stair units / towers are assembled per the manual with handrails both sides and landings at the manual intervals.",
      "Confirm ramps and walkways meet slope, width, cleating and edge protection requirements (AS 1657 principles for temporary use).",
      "Confirm ladders are industrial rated (AS/NZS 1892), secured top and bottom, extend one metre past the landing and are set at 4:1.",
      "Confirm ladder access openings are protected (gates / covers) and landings are clear.",
      "Confirm lighting of access ways where used outside daylight.",
    ]},
    { band: "IN SERVICE", items: [
      "Inspect access ways on the scaffold / area inspection cycle and after weather events.",
      "Confirm access ways remain clear of materials, leads and hoses at each inspection.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-011",
  docTitle: "Loading Platform / Material Hoist Landing",
  intro: "This record captures the installation inspection of cantilevered loading platforms and material hoist landings - engineered design, structure fixing, gates and load signage. Hoist erection and testing are recorded under the lifting series (B2BEM-LFT); this record covers the platform / landing.",
  caution: "Do not exceed the rated platform load and never load the outer edge first - place loads against the building line per the design loading diagram.",
  detailTitle: "PLATFORM DETAILS",
  details: [
    "Platform identification / level",
    "Design reference / engineer",
    "Rated load (UDL / point)",
    "Fixing / back-propping schedule",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "INSTALLATION", items: [
      "Confirm the platform design and certification match the installed configuration and building structure capacity.",
      "Confirm fixings, needles, counterweights and back-propping per the design.",
      "Confirm gates / drop bars, edge protection and the loading diagram / rated load signage are fitted.",
      "Confirm the hoist landing interface (gates interlocked where required, gaps within limits) with the B2BEM-LFT series record.",
    ]},
    { band: "IN SERVICE", items: [
      "Inspect fixings and structure at the design frequency and after any impact.",
      "Confirm loads are stored per the loading diagram and the platform is not used for unintended purposes.",
    ]},
  ],
  parent: PARENT,
},
{
  docNo: "B2BEM-SCF-ITR-012",
  docTitle: "Temporary Works Dismantle and Sign-Off",
  intro: "This record captures the controlled dismantling of a scaffold or temporary works structure and the final area sign-off - authorisation, sequence, component recovery and permanent works reinstatement.",
  detailTitle: "DISMANTLE DETAILS",
  details: [
    "Structure identification / tag number",
    "Original handover / design reference",
    "Dismantle method / sequence reference",
    ...COMMON_DETAILS,
  ],
  checklist: [
    { band: "BEFORE DISMANTLE", items: [
      "Confirm dismantle authorisation - the structure is no longer required and dependent works (services, ties into structure) are cleared.",
      HRW_ITEM,
      "Bar access below and update tags to DO NOT USE for the duration of dismantling.",
    ]},
    { band: "DISMANTLE", items: [
      "Dismantle in the reverse of erection or per the specific sequence - ties and braces removed progressively, never in advance of the lift being removed.",
      "Lower components under control (no dropping / bombing) with exclusion zones maintained.",
      "Quarantine damaged components and return sound components to stock with counts reconciled.",
    ]},
    { band: "SIGN-OFF", items: [
      "Confirm tie / anchor points in the permanent structure are made good per the specification.",
      "Confirm the area is clear, penetrations and edges left protected, and the structure is closed out in the register.",
    ]},
  ],
  parent: PARENT,
},
];
