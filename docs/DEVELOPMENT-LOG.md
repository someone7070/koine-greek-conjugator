# Development log

## 2026-12-24 — Initial audit and baseline
- Owner requested holistic project development, with recovered experiments as references only. Reviewed project handoff/index, original source, prototype, research excerpts, data structure and previous user preferences.
- Original source archive matched 12/12, reference SHA256SUMS passed, JavaScript syntax and local temporary static build passed.
- Reproduced legacy membership/order grading defects, counted 45 expanded deck targets (at least 11 explicit distractor records), 50 bilingual pairs and 55 match pairs (duplicate “child”).
- Wrote initial audit, proposed roadmap and open decisions. No implementation changes, no public deployment, no agent dispatch or corpus import.
- Baseline source retained in local Git; historical reference-material remains on disk excluded from tracked files to avoid accidental publication of recovered conversations. No remote configured or pushed by this work. Original ZIP remains alongside project.
- Next: owner review M1 scope, run a focused data/linguistic verification and frontend/toolchain spike before dispatching implementation.

## 2026-12-30 — Installable preview (v001)
Owner requested publication of the existing Greek Conjugator and a phone-installable browser interface like the Hanzi app. Added a standalone web app manifest, scoped service worker, offline shell, app icons, update check and version bar. Retained the original learning screens and exercise logic; relative file URLs allow project-subpath hosting. The known baseline grading/data issues are intentionally not addressed by this release. Pages publishing mirrors only public/ on gh-pages; historical references remain local.
- Owner approved dual-interface architecture as mandatory for future development (K-08); documented in DUAL-INTERFACE.md and added to M1 acceptance. Existing v001 is a preview only, no headless interface yet.


## 2026-12-30 — v002 experimental sentence generator

Added a fourth, separate mode by owner request. Preserved existing translation exercises and reference materials. Shared deterministic browser/headless generation and grading core; seeded batches, operation discovery, structured errors, two directions, present/aorist options, word-level feedback and retry. The initial curated grammar enumerates 1,810 distinct constructions; 300 seed tests exercise both directions, agreement, semantic restrictions and frame distribution. This is an experimental preview, not a completed curriculum milestone. The morphology and linguistic naturalness have not received independent expert review.

## v003
Added grammatical variation with preserved vocabulary, future tense, and headless sentence.vary operation. Variation resets the tense filter to Mixed. All 2872 constructions tested for variation; independent linguistic review remains pending.

## v004
Added same-vocabulary case, number, article and tense distractors in both directions; two secondary vocabulary distractors. No change to accepted constructions.

Publication attempt #2111 passed all five tests but failed at commit due to missing Git author identity. Retrying with explicit per-command identity.

## v005
Optional Modern Greek device speech in experimental mode; polytonic normalization for speech only, Greek voice selection, no English-to-Greek answer audio before submission. Browser/voice availability and actual pronunciation require device testing. No paid service or new dependency.

## v006
Request el-GR directly when browser voice enumeration lacks Greek. Explicit Greek voice still preferred. Device may ignore language or fail; actual pronunciation requires testing.

## v007
Adjustable speech rate and optional English-oriented ecclesiastical pronunciation guide, enabled by default with saved preferences. Answers hidden until submission in English-to-Greek. Shared pronunciation.respell operation. Approximate syllabification and consonants; linguistic review pending. Initial test run stopped on stale command count and delta respelling expectations; corrected before publication.
