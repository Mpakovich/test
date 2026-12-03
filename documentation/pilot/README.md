# Local catalog pilot

Scope approved by the owner in chat: create an isolated demo, install pinned Playwright/TypeScript/Allure dependencies and execute ten local cases plus independent verification. Synthetic contract: documentation/pilot/cases.md v1; not Bitcasino or Sportsbet requirements.

## Architecture and execution profile

`pilot/app/` is the real subject of these UI checks: a tiny local catalog, with no game engine, providers, accounts or money. It is not a mock of either real product. `pilot/src/pages/` owns locators/actions; `pilot/src/fixtures/` owns browser setup and network restrictions; `pilot/tests/ui/` owns scenarios and independently specified expectations. No speculative layers or framework unit tests.

Target: http://127.0.0.1:4179 only. Server binds loopback and serves only GET /. Browser HTTP requests outside that route are aborted; WebSockets are closed; service workers blocked; CSP disables connections, forms and framing. This constrains this inspected local page, not arbitrary Node code or all browser background traffic. No remote product calls are authorized.

One Chromium headless worker, zero retries, 15 seconds per case, 3 seconds per assertion, 120 seconds runner global timeout, 10 seconds server startup. The pilot exposed that the global timeout does not guarantee bounded process teardown in this Windows sandbox. Do not interpret it as a hard wall-clock or token limit. No performance/load tests are created; durations describe functional execution and agent work.

Per-test contexts reset UI state. The dataset is static and synthetic, so there is no account cleanup. Playwright owns browser/server teardown. If teardown hangs, preserve results and terminate only the positively identified pilot process; never kill all Node/browser processes. Report assisted completion separately.

## Dependencies

Pinned in pilot/package.json and npm-generated package-lock.json: @playwright/test 1.65.1, allure-playwright 3.15.0, typescript 7.0.2, @types/node 22.20.7. Runtime observed: Node 22.15.0. Playwright/Allure/TypeScript use Apache-2.0; Node types use MIT. Allure requires Playwright >=1.62.0. Node types match the runtime major. No other runner was available locally; Node alone cannot provide Playwright browser assertions or Allure reporting.

Install scripts were disabled. Browser binaries are separate official Playwright downloads, stored under pilot/.browsers. First attempted @types/node 22.15.30 failed TS2320 under TypeScript 7; updating only those types fixed the check. This failure is part of setup evidence, not a failed UI case.

## Reproduction

From repository root in PowerShell, after dependency/download authorization:

```powershell
Set-Location pilot
npm.cmd ci --ignore-scripts --no-fund --no-audit
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location).Path '.browsers'
node node_modules/@playwright/test/cli.js install chromium --only-shell
npm.cmd run typecheck
$env:PILOT_RUN_ID = 'discovery-' + [Guid]::NewGuid().ToString('N')
npm.cmd run discover
$env:PILOT_RUN_ID = 'run-' + [Guid]::NewGuid().ToString('N')
npm.cmd test
```

Use a new run ID for every command; reusing it may overwrite evidence. Node child-process/browser/server permissions must be available. Do not disable host security controls. Package installation and browser download are setup, not required on each run.

## Evidence and limitations

### Compact independent-review packet

Before implementation, from pilot/ run `npm.cmd run review:snapshot`. It prints a repository-relative snapshot.json path. Retain that path; capturing a snapshot after edits cannot reconstruct a missing before-version.

After authorized changes, inspect the candidate scripts/profile and run:

```powershell
npm.cmd run review:prepare -- pilot/artifacts/review-snapshot-<id>/snapshot.json
```

The baseline argument is relative to the repository root even when the command runs from pilot/. This command uses existing Node, Git, TypeScript and Playwright; no model, package installation or dependency update. It snapshots the current bounded pilot/control inventory, writes per-file diffs, typechecks, reconciles the ten source IDs with discovered instances, runs the suite once and checks result/Allure counts. Source/control drift during checks blocks the result. Full logs and copied public synthetic source stay under a unique pilot/artifacts/review-check-<id>/ directory.

The mechanical result is PASS/FAIL/BLOCKED, with independentReview=REQUIRED and acceptance=NOT_EVALUATED. Give the reviewer review-packet.md, the task objective and execution authorization; review-packet.json points to complete evidence. A missing baseline is reported and blocks full verified-change acceptance even if mechanical checks pass. Snapshot hashes are local integrity evidence, not immutable provenance or owner approval. Changes outside the declared inventory are not covered; the reviewer must establish the actual task scope separately.

The reviewer inspects code/packet authenticity and runs the same approved command for independently obtained evidence where required. It reads supervisor/runner.md and direct applicable CORE sections; loading every guard document is unnecessary. A packet does not certify business expectations, assertion meaning, security, architecture or coverage. It cannot authorize running modified code, and it does not replace host restrictions. Only use this profile for the inspected synthetic loopback pilot; other repositories need their own approved adapter.

Command limits: typecheck/discovery 60 seconds each; execution 150 seconds, including the previously observed teardown risk. On timeout the command attempts to stop its own process tree (up to five seconds for Windows taskkill), then allows one second for process settlement. Unconfirmed termination records the owned PID and cleanupError; later stages stop. A process that the OS refuses to terminate may remain and needs authorized cleanup. These are wrapper limits, not relaxed test limits or a token budget. Existing Playwright case/global limits remain unchanged. There are no retries. Log collection is suitable for this bounded synthetic profile, not arbitrary secret-bearing workloads. Safe raw evidence is retained alongside the failure bundle described below; the adapter remains limited to this synthetic local profile.

JSON and raw Allure results are in pilot/artifacts/<run-id>/; they are ignored by Git and remain on this computer. There is no Allure HTML CLI installation. Failure screenshots and bounded diagnostic attachments are configured; page-network policy evidence is attached for each test. No secrets/customer data are used. Retain artifacts locally for this evaluation; cleanup requires an explicit later instruction.

The pilot failure reporter now creates one failed_tests__<run-id>.zip automatically when a test instance has a recorded failure, including eventual retry passes. No failures means no ZIP. It checkpoints attempt evidence before finalization; a hard crash may still lose the active attempt. Recovery uses `npm.cmd run failures:finalize -- <run-id>` after the runner has terminated; incomplete evidence remains explicitly incomplete. The review wrapper attempts recovery after unsuccessful execution only when termination is confirmed. No new test cases or framework-unit tests are introduced by this adapter.

This is a bounded single-command, single-project, unsharded local adapter. Multiple projects/shards are rejected, not silently archived separately. Product/CI consolidation needs a separately approved adapter; do not copy this synthetic evidence policy to real accounts. Evidence limits: 200 console/network events per test, 4 MiB per copied attachment, 1000 archive entries / 32 MiB ZIP. Limits preserve safe originals and surface gaps/errors. Files remain local; deletion/retention cleanup requires an explicit instruction. ZIP uses native Node ZIP32 STORE without new dependencies.

The automatic fixture captures screenshots before context closure only on the approved local page; attachments reach Allure. Console event types and local method/status metadata are collected without console payloads, headers, bodies, query strings or outside-route URLs. Traces/video are excluded because this adapter cannot sanitize their binary contents. Capture omissions are recorded in gaps.json. The retained case source and app build hash identify independent expectations and the executed demo. Agent-written diagnoses must contain only reviewed synthetic facts; this is not a general secret-redaction pipeline.

### Diagnosis and final archive

Initial classification is UNKNOWN. Read failure-manifest.json, source-cases.md and the relevant attempt files only; failure-analyzer returns its proposed classification directly to the primary session. It does not repair files or run commands. The primary session fixes authorized test/framework problems, retaining the original run; verification after a fix uses a new run-id. Product bugs keep their correct failing tests. UNKNOWN remains an honest diagnostic draft.

The primary session may write pilot/artifacts/<run-id>/diagnoses.json using actual manifest values, then run `npm.cmd run failures:finalize -- <run-id>` under the approved command policy:

```json
{
  "runId": "COPY_FROM_MANIFEST",
  "sourceHash": "COPY_FROM_MANIFEST",
  "diagnoses": [{
    "instance": "COPY_INSTANCE_KEY",
    "classification": "UNKNOWN",
    "summary": "Short observed issue, not a guessed cause",
    "actual": "Observed result",
    "rationale": "Facts, competing hypotheses and missing evidence",
    "evidence": ["source-cases.md", "COPY_INSTANCE_KEY/attempt-0/errors.txt"],
    "reproducibility": "One observed attempt; not independently reproduced",
    "severity": "Not available"
  }]
}
```

Allowed classifications and ticket fields are owned by CORE/TEST_DESIGN.md §§10.2–10.3. Confirmed diagnoses require existing evidence and the source expectation; validation checks structure/references, not semantic truth. Independent review must validate the conclusion before acceptance. PRODUCT_BUG produces a Bug Report; all other classifications produce an explicit diagnostic draft. Both use bug-ticket.md per CORE. Nothing is published externally. Re-finalization refreshes the same run archive and derived tickets; source snapshot and attempt evidence are preserved. Do not edit raw evidence to make a diagnosis fit.

The primary session implements and a separate reviewer checks. This is not proof that all seven adapters load in a fresh client session. Claude hooks are registered for Claude only; their real target-machine verification remains outstanding (documentation/claude-setup.md §9.4). They do not execute in Codex.

References: [Playwright installation](https://playwright.dev/docs/intro), [Allure configuration](https://allurereport.org/docs/playwright-configuration/). See measurements.md for observed results and measurement limits.
