# Dual-interface architecture — owner requirement (2026-12-30)

**The AI interprets intent; the application executes intent.**

Humans and AI agents are equally legitimate users. Preserve the human GUI and user experience; provide a separate first-class, non-graphical interface that does not emulate clicks, menus, or screenshots. The following principles are requirements for new development beginning with Milestone 1.

- **Shared core:** both interfaces call the same domain operations, validation, authorization, and data model. No duplicate business rules.
- **Functional parity:** every meaningful human operation is available to authorized agents. Presentation-only behavior is not a domain operation.
- **Direct/headless execution:** agents launch and operate without a GUI or an embedded LLM.
- **Discovery:** machine-readable command catalog, arguments, result schemas, examples, version and capabilities; human-readable help.
- **Structured communication:** JSON requests/responses, stable operation and entity IDs, useful exit codes/errors, concise human-readable CLI output.
- **State awareness:** query state, retrieve records, inspect results; expose progress, exercise IDs, and revision identifiers. Mutations return verifiable results.
- **Efficiency:** filtered queries, bounded pagination and batch operations; minimize turnaround and tokens.
- **Reliability:** deterministic seeds where applicable, input validation, transactional mutations or documented partial results, safe dry-run and reversible operations where practical.
- **Authorization:** same permission boundaries as GUI, explicit profile selection, no bypass of learner-data protection. Do not expose private state through public static hosting; browser-local and headless data stores require an explicit authorized transfer or sync mechanism.
- **Model independence:** no particular provider, model, embedded LLM or paid request required.

## Initial interface proposal (not yet implemented; exact protocol subject to design)

A shared domain module with a small operation registry, browser GUI adapter, and local headless CLI adapter (JSON input/output). If remote agent access is later needed, add an authenticated API adapter rather than fork the logic. A protocol adapter such as MCP may be useful later, but is optional.

Example operations: capabilities.list, vocabulary.query, morphology.analyze, exercise.next, exercise.submit, curriculum.next, progress.get, progress.export/import, sentence.generate, batch.execute. Separate read-only operations from mutations. Explicit profile, seed and state revision where relevant; structured error codes; no hidden GUI state as a prerequisite.

## Acceptance policy

M1 includes the smallest end-to-end CLI learning loop. A feature is not complete until equivalent domain operations can be executed from both GUI and headless interface, with parity tests for output, validation, state transitions and permissions. Test help/discovery, JSON schema, deterministic seeds, query filtering and batch requests. Keep a versioned command inventory and mark any gaps explicitly. The v001 legacy preview is exempt from this new implementation gate; it is not M1.
