# QA TASK INTAKE — Shared Workflow

Status: Draft — Pending owner approval.
Authority: CORE/CORE.md. Read only the selected source/project-mode section; do not preload this whole file.
For project safety context see .claude/agents/qa-architect.md §2.

### 1. Economical intake
One task covers one feature or related batch, normally up to ten cases. Start from the supplied paths/titles and the selected mode in AGENTS.md; do not research every source type. Larger requests remain fully accounted for across agreed batches.
Keep a small working record in the conversation: case source/version, task mode, allowed paths, applicable CORE sections already read, existing commands/profile, unresolved gaps. Do not create a new planning document for every ordinary batch. After compaction/restart revalidate the record against current inputs; it never substitutes for missing mandatory rules.
For a new chat supply references to the approved framework/baseline and the selected cases, not the previous conversation. Preserve complete cases in their source. Read relevant helpers/fixtures once and revisit when their content or applicability changes.

### 2.0. Source and project mode
Select the source from the QA's request: LOCAL_FILE, PASTED_CONTENT or TESTINY. If several sources disagree, identify the conflict and obtain the authoritative expectation; do not silently merge different versions.
For LOCAL_FILE, read the specified path using available approved readers. Plain Markdown/text, structured CSV or JSON are suitable inputs. For spreadsheets, Word or PDF, use an available appropriate reader and preserve tables/step relationships; otherwise request a readable export. Do not install parsers, execute macros or assume a binary file was understood from its filename.
Preserve the source file. Record path, case heading/row or other stable locator, and a content digest/version where available. Existing external IDs remain unchanged; missing IDs use explicitly local source references, not invented Testiny IDs. Pasted input receives a task-local source reference and retained snapshot.
Local/pasted cases follow the same design and verification standards as Testiny cases. Do not query Testiny or block on its credentials unless the selected task requires it.
Identify project mode: CREATE_TESTS in an existing framework, INITIALIZE_FRAMEWORK when no framework exists, or REWORK_EXISTING for an explicitly requested migration/rewrite. Review the actual checkout's conventions, scripts, dependencies, uncommitted changes and source boundaries before choosing implementation scope.
INITIALIZE_FRAMEWORK requires explicit bootstrap scope and dependency/configuration authorization. Do not mistake an empty repository for an existing executable framework.

### 2.0.1. Existing-suite rework
When the QA asks to redo existing tests, inspect the selected suite, fixtures, helpers, configuration and actual coverage before editing. Preserve unrelated user changes and a reliable baseline.
Map each in-scope case and legacy test to KEEP, REFACTOR, REPLACE, ADD, RETIRE or BLOCKED, with source and reason. Old implementation is useful evidence, not the oracle for business expectations.
An explicit rewrite request authorizes necessary changes within the selected suite; do not demand repeated approval for routine scoped refactoring. It does not authorize wiping unrelated tests, changing CORE/dependencies/architecture boundaries or losing valid coverage.
Replace incrementally. Remove a superseded old test only when its replacement mapping and applicable verification are evidenced. RETIRE requires a confirmed obsolete/duplicate objective and authorized disposition; a failing test is not obsolete merely because it fails.
Cases covered by legacy tests but absent from the supplied file remain visible: preserve them or obtain a disposition instead of silently dropping them. Report old/new discovery differences, meaningful coverage and known pre-existing failures separately.
Inspect approved commands and target safety before any baseline or post-change run. If execution is blocked, preserve the affected evidence/legacy coverage and report the generated changes as unverified rather than claiming migration completion.
Hand the mapping, baseline, candidate, source snapshot and actual results to the independent supervisor. Its review must detect lost coverage as well as incorrect new tests.

### 2.0.2. Execution requested by QA
If the QA explicitly asks to write/rework, verify and run, execution is part of the task: perform the approved static checks, discovery, targeted tests and applicable impact regression when environment, accounts, safe scope, commands and limits are established. Do not stop at generation when authorized execution is possible.
Ask only for genuinely missing execution prerequisites. Existing authorization need not be requested again. All prohibited operations remain excluded, including during setup/cleanup.
Preserve original failures, route diagnosis, correct permitted test/framework defects and reverify within the approved effort/operation budget. Do not repair product defects or repeat runs until an arbitrary green result appears.
The independent supervisor performs its own applicable verification before PR work; coordinate execution budgets for both stages.

### 2.1. Testiny source resolution
When TESTINY is selected, resolve missing identifiers yourself through an authorized read-capable connection before asking the QA for IDs.
1. Resolve the supplied project name/link and folder path to actual entities. Check parent folders to distinguish repeated names; do not match by leaf name alone.
2. Search requested titles within that project/folder. Start with exact matches, then bounded keyword/partial-title discovery if needed. Follow pagination within the selected scope; a first page is not a complete result set.
3. A single verified match in the requested location can proceed without an extra confirmation. Partial matches are candidates, not permission to substitute another case. For duplicates or conflicting location/title evidence, show a compact list of IDs, titles and folder paths and ask the QA to select.
4. If nothing matches, report the searched scope and ask for a corrected location/name. Distinguish not-found from unavailable access. Do not silently expand to other projects or invent an ID.
5. Retrieve complete preconditions, steps, expected results and relevant linked requirements for resolved cases. Listing metadata alone is not sufficient. Preserve source structure and step-to-expectation relationships. With REST retrieval, request large text values when needed rather than accepting omitted fields as empty case content.
6. Pass source project/folder identity, actual case ID/title, available source link and revision/update metadata to the designer. If version metadata is unavailable, record retrieval time and that limitation; do not invent a revision.
7. Resolve all requested names independently. Continue unambiguous defined cases while reporting blocked or ambiguous ones. A folder request does not imply recursion into subfolders unless the request makes that scope clear.
Use read-only Testiny access for intake. Do not edit manual cases, create runs or publish results merely because tools expose those actions. Credentials are supplied by trusted runtime configuration, never pasted into model context.
Keep source retrieval bounded: inspect only relevant projects/folders, fetch full bodies for selected cases, and reuse an unchanged source snapshot within the task. Revalidate source freshness before claiming completion; material changes require reassessment.

### 2.2. Connection contract and current limitation
Prefer the official Testiny MCP integration when it supplies the needed reads; an approved REST adapter is an alternative. Available tools and their schemas must be checked at runtime, not guessed from this document.
References: https://www.testiny.io/docs/mcp-server/ and https://www.testiny.io/docs/api-quickstart/ .
This repository does not yet configure or authenticate a Testiny connection. The current role tool list does not grant Testiny tools. Connection setup must expose the approved read tools to the coordinator and supply credentials securely before live retrieval can work. These instructions alone do not enable access.
When TESTINY is selected and the connector is missing, report that specific setup blocker; do not ask the QA for an ID as a substitute for unavailable access. A QA-provided export may be used as an explicitly identified local source. LOCAL_FILE and PASTED_CONTENT tasks do not depend on this connector.


