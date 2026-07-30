# Skill patches - add FIR / SCF / BAL / HVY to the b2bem-documents skill

Apply to BOTH copies before filing the batch (exactly as MEC/CIV and the
piping batch were added):

1. **Canonical source:** `01. Business Management\06. Claude Ref\01.Claude\02. skills-main\b2bem-documents\`
2. **Live plugin copy:** the installed `skills\b2bem-documents\`

Patch both `SKILL.md` and `references\naming.md` in each copy.

---

## 1. references/naming.md

### 1a. Area Codes (full list) - add these four rows after the `TNK` row

```markdown
| FIR | Fire Protection | Fire water mains, hydrants, sprinkler / deluge / foam / gaseous suppression, fire pumps, dampers, passive fire and detection-interface inspection and test |
| SCF | Scaffolding & Temporary Works | Scaffolding erection, inspection and dismantle, formwork support, propping, edge protection and temporary access inspection |
| BAL | Machine Balancing & Condition Monitoring | Rotating-machinery balancing, precision alignment, vibration, thermography and oil-analysis inspection and records |
| HVY | High Voltage Switchyard | Outdoor HV switchyard / substation construction, primary plant installation, testing, clearances and pre-energisation inspection and test |
```

### 1b. Document Number Register snapshot

- Refresh the heading date: `## Document Number Register (snapshot as at DD/MM/YYYY)`
  (use the batch issue date from `config.js`).
- Update the REP row: `| B2BEM-HS-REP | 017 | 018 (013 reserved) |`
- Add these rows (keep the table grouped with the other discipline codes):

```markdown
| B2BEM-FIR-PRO | 001 | 002 |
| B2BEM-FIR-ITR | 014 | 015 |
| B2BEM-SCF-PRO | 001 | 002 |
| B2BEM-SCF-ITR | 012 | 013 |
| B2BEM-BAL-PRO | 001 | 002 |
| B2BEM-BAL-ITR | 010 | 011 |
| B2BEM-HVY-PRO | 001 | 002 |
| B2BEM-HVY-ITR | 014 | 015 |
```

### 1c. Add the batch note after the existing "PIP, INS, HVC, LFT and TNK ..." paragraph

```markdown
**FIR, SCF, BAL and HVY are new discipline area codes (added DD/MM/YYYY):** Fire
Protection Systems, Scaffolding and Temporary Works, Machine Balancing /
Alignment / Condition Monitoring (rotating-machinery reliability), and High
Voltage Switchyard (outdoor). Each has its own `-PRO-001` inspection-and-test
procedure and its own `-ITR-001..` record library, mirroring the MEC/CIV and
piping-batch pattern. HVY records cross-reference the COM electrical test sets
rather than duplicating them.
```

---

## 2. SKILL.md

### 2a. Section 3 "Area Codes" summary table

The summary table is two-column pairs. Extend it so the four new codes appear
(current last row is `| TNK | Tanks & Vessels | | | |`). Replace that row with:

```markdown
| TNK | Tanks & Vessels | | FIR | Fire Protection |
| SCF | Scaffolding & Temp Works | | BAL | Balancing & Cond. Monitoring |
| HVY | HV Switchyard | | | |
```

No other SKILL.md change is required (type code ITR already exists).

---

## 3. After patching

- Confirm the live plugin copy and canonical copy are byte-identical for both
  files.
- The `metadata.last_updated` field in SKILL.md frontmatter: refresh to the
  batch issue date.
