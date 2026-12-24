# Initial audit — 2026-12-24

## Scope and evidence
Read PROJECT-HANDOFF.md and REFERENCE-INDEX.md first; inspected the original application markup, main.js data and exercise logic, CSS, package/build/Worker files, the recovered ChatGPT generator prototype, user discussion excerpts, and Muse's README, template design, examples, lexicon/morphology structures and research overview. This is a source audit and targeted executable check, not a comprehensive linguistic review or live Android/browser test.

## Verified baseline
- Original CamelAI source: 12/12 archived files byte-identical; reference-material/SHA256SUMS verification passed for every listed file. No source or reference changes.
- Node v20.19.2: main.js syntax check passed. Static build (node scripts/build.mjs) in a temporary copy passed. No installation or deployment.
- Plain HTML/CSS/JS; Cloudflare asset Worker; no dependency on a runtime language model. The UI has a useful compact mobile-friendly design with flashcards, grammar tables, matching and bilingual word-bank exercises, but no beginner course, word-by-word parsing, adaptive practice or saved progress.
- 45 expanded deck items, 50 fixed translation pairs, 55 matching pairs. At least 11 preposition distractors (explicit “not …” labels) become question targets. Distinct Greek words παιδίον and τέκνον both match “child”, but the app judges by pair ID.
- Reproduced translation bug from the actual grading expression: selecting reversed English order passed, and repeating “the” while omitting “bread” also passed. The code checks membership and length, not multiplicity, syntax or meaning. The labels around the variable parserGreek also merit checking. There are contextual form ambiguities (e.g. ἔλυον) that the single-answer records cannot faithfully capture. Incorrect feedback identifies the wrong selection but not why the intended analysis is correct.
- ChatGPT generator: 11 nouns, 11 verbs, 3 adjectives, four difficulty settings. Good interaction sketches and a functioning tiny generated word-bank exercise. Only 3sg present verbs, fixed phrase strings, rudimentary semantic filtering, no independent reusable token-level parsing and only exact-order grading. Level 4 appends a fixed ἐν phrase rather than modeling general preposition government.
- Muse: 6 nouns, 4 verbs, 2 adjectives; separate 98-record verb data for 5 verbs. Useful starting semantics, templates, proposed feature unification, and positive/negative fixture examples; no generator implementation. Historical 324→78 and alternative 42 counts test frame rules only, not linguistic correctness. Data lacks complete noun/adj/article paradigms. Forms, source claims and English glosses require independent review. T2 conflates edible/liquid; T3 does not tie subject number explicitly to verb in its sample template. Distinguish sense from lemma, and do not claim naturalness is guaranteed. Read old material as brainstorming, not an authoritative grammar.
- Git was absent before this audit.

## Reuse assessment
Reuse ideas and (after checking licenses and accuracy) content and interaction patterns. Do not extend the monolithic main.js as the permanent architecture; move to modular domain logic independent of UI, with a versioned data format and tests. Preserve all original source and reference materials. Review old sentences individually before including any in lessons, especially apparent Biblical quotations that have no recorded edition/verse.

## Corpus candidates (not adoption decisions)
- Official SBLGNT site now declares CC BY 4.0; promising base NT edition: https://sblgnt.com/ and https://www.sblgnt.com/license/
- MorphGNT/SBLGNT morphological analyses and lemmatization: CC BY-SA 3.0 according to its repository: https://github.com/morphgnt/sblgnt ; https://github.com/morphgnt/morphological-lexicon
- STEPBible-Data repository advertises CC BY 4.0 and is a valuable separate candidate; verify individual file rights and coverage: https://github.com/STEPBible/STEPBible-Data
- OpenGNT advertises CC BY-SA 4.0: https://github.com/eliranwong/OpenGNT
These are preliminary source-license checks, not legal clearance. Record pinned revisions, exact edition, license and required attribution; separate imported data from original code and pedagogical content. Do not ingest an entire corpus or protected translation until review. Later investigate Septuagint editions and other Koine corpora separately.
