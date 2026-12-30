# Owner decisions / open questions

All items below are proposed, not binding until approved.

| ID | Proposed direction | Status |
|---|---|---|
| K-01 | Responsive website first; separate guided Learn, unrestricted Practice, and eventual Read experiences. Beginners get recommendations, advanced users can bypass course. | Proposed |
| K-02 | Build a thin vertical slice combining beginner progression, limited deterministic generation, morphology and exercises, authentic excerpts, local progress instead of building a full generator or full curriculum first. | Proposed |
| K-03 | Implement pure, testable domain modules separate from presentation; compare modular JS and TypeScript, then choose responsive frontend tooling. Keep Python available for offline tooling. | Proposed |
| K-04 | Lexeme/sense/analysis data with provenance; verified tables first, later morphology rules/overrides; shared generator representation, sense-level constraints and explicit metaphor policy. | Proposed |
| K-05 | Investigate SBLGNT and STEP/MorphGNT as separate candidates, pin editions and licenses; no corpus adoption yet. | Proposed |
| K-06 | Begin with curated alternatives and ambiguous-analysis handling, not arbitrary-order acceptance or ambitious automatic free translation grading. | Proposed |
| K-07 | Name Logos is provisional; no branding or commercialization decision. | Open |

Questions to return to owner before irreversible commitments: approve or adjust M1; whether beginner path should use explicit grammar-first or phrase-first emphasis (recommended hybrid); select initial text edition after comparative content/license audit; pronunciation policy (not required for M1); preferred data editing workflow once schema demonstrated.

## Approved owner requirement, 2026-12-30
K-08 — Dual-interface architecture is mandatory from Milestone 1 onward. See DUAL-INTERFACE.md. All meaningful operations must have equivalent authorized human and AI access using one application core; the CLI/protocol is not a GUI automation layer. Exact technological choices remain open.
