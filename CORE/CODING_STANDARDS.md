# CODING STANDARDS — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. TypeScript
Use strict compiler checking and the approved repository toolchain. External data enters as unknown and is narrowed or runtime-validated before use.
MUST NOT use any, unsafe casts, non-null assertions, ts-ignore or disabled checks merely to hide an unresolved type/contract problem.
Declare meaningful DTOs and public method signatures. Prefer readonly data and small cohesive modules. Avoid global mutable Page, request context, account or run state.
Handle optional, missing, null and empty values according to contract; do not collapse distinct meanings with broad defaulting.

## 2. Async operations and failures
Await promises, assertions and cleanup. Any intentionally concurrent work must be joined, bounded, authorized and isolated.
Catch errors only for defined recovery, cleanup or useful diagnostic enrichment. Preserve original error/cause; cleanup failure is additional evidence.
No detached promises, empty catches, silent default responses, blind retries or failure converted into success.
Timeouts, retry counts and workers come from approved configuration; do not tune them locally to get PASS.

## 3. Playwright implementation
Prefer semantic role/label/accessibility locators and approved test IDs. Scope widgets to their root; identify repeated items by stable business identity.
Use Locator-based actions and web-first expectations. Do not depend on cached ElementHandles, index-only selectors, coordinate clicks or brittle DOM chains for critical checks.
Use native actionability and explicit observable readiness. Fixed sleeps, force clicks and arbitrary network-idle assumptions do not establish business readiness.
Synchronize event waits before the action that triggers them; respect approved bounds.
Pages expose meaningful actions/observations. Specs use project fixtures and read as business scenarios. Use test.step for meaningful stages, not every elementary action.
Response parsing and request construction belong in clients. Do not bypass the interface under test.

## 4. Naming and layout
Files: kebab-case.ts; behavior.spec.ts; feature.page.ts; widget.component.ts; resource.client.ts; test.fixture.ts; action.request.ts / action.response.ts.
Types/classes: PascalCase; functions/variables: camelCase. Names describe business meaning and distinguish units/representation when ambiguous.
Test titles are informative English outcomes with distinct parameterized identities. Preserve existing case/requirement IDs. Local task IDs are not external requirement IDs.
Use approved tags; avoid title decoration that hides intent or duplicates metadata already supplied by configuration.

## 5. Precision, time and data
Follow CORE/TEST_DESIGN.md §2.4.25 for exact arithmetic. DTO parsing, builders and comparisons must preserve contractual scale/rounding; decimal strings are not arithmetic.
Use number only where its precision is demonstrably sufficient, including safe integer counters.
Time-sensitive scenarios use approved clocks, zones and precision; record controlled initial conditions. Do not invent tolerances, rounding or temporal rules.
CORE/TEST_DATA_RULES.md owns generation, lifecycle and isolation.

## 6. Maintainability
Prefer composition and direct readable code. Extract stable repeated behavior only when it has a clear owner.
Keep functions cohesive and avoid boolean switches that combine unrelated workflows.
Explain non-obvious decisions and contract constraints, not line-by-line syntax. Remove unused code within authorized scope.
Formatting, typechecking and linting use existing approved commands; missing tooling is a recorded gap, not permission to install it.
