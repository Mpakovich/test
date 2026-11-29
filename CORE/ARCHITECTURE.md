# ARCHITECTURE — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Purpose
Separate scenarios, business interactions, transport, data and infrastructure. Add a layer only for a concrete responsibility; a directory catalog is not a requirement to build unused abstractions. Reuse approved components before adding new ones.

## 2. Responsibilities
| Location | Owns | Must not own |
| --- | --- | --- |
| tests/ui, api, integration, e2e | Business objective, actions, explicit outcome | Raw selectors, HTTP plumbing, auth implementation |
| src/pages | Screen actions and observable locators | Cross-test state, API substitution of tested UI |
| src/components | Reusable widget rooted in a Locator | Page orchestration or global page singleton |
| src/locators | Justified shared/variant locator construction | Actions, assertions or unrelated selectors |
| src/dto | Request/response/error transport shapes | UI, business operations or assumed runtime validation |
| src/models, enums, constants, contracts | Domain types and declared contracts | Execution/configuration side effects |
| src/schemas, validators | Runtime validation and pure validation | Setup, retries or state mutation |
| src/clients/http | Transport, approved timeouts, safe diagnostics | Business PASS criteria or hidden retries |
| src/clients/api | Typed endpoints and transport contract handling | UI navigation |
| src/services | Approved domain operations through clients | Test-runner lifecycle |
| src/flows | Reused multi-component business sequences | Duplicate specs or hidden primary oracle |
| src/assertions | Meaningful reusable outcome checks | Data setup, mutation or cleanup |
| src/mappers | Explicit shape/precision conversions | Network I/O or invented business rules |
| src/builders, factories, generators | Controlled typed data | Unbounded randomness or shared mutable data |
| src/fixtures | Dependency composition and resource lifecycle | Business scenario duplication |
| src/configuration, providers | Validated configuration/resource resolution | Guessed targets or exposed secret values |
| src/logging | Sanitized diagnostics | Unfiltered payloads or auth state |

Shared widgets have one canonical home: src/components. Do not mirror them in src/pages/components.
Co-locate selectors in their Page/Component unless extraction has a demonstrated reuse/variant benefit.
Database/messaging clients, interceptors, middleware, drivers, context, waits, steps and base classes are optional approved extensions, not baseline requirements.
Prefer native Playwright waiting and composition. A BasePage must solve shared lifecycle behavior, not wrap every Playwright call.

## 3. Composition and boundaries
Specs receive dependencies through project fixtures. Fixtures construct resources with explicit lifetimes.
Pages compose Components; Flows compose Pages and Services; Services use Clients. Pure domain/data layers remain independent of execution.
CORE/DEPENDENCY_RULES.md owns allowed imports and cycles.
Keep primary outcome readable at scenario level; technical readiness checks inside components do not replace it.
Mock/Stub may replace an approved dependency, never the subject under test. Record which boundaries are real and which are simulated.

## 4. Configuration, suites and evidence
Use validated configuration and Playwright Projects for applicable environment/browser/device/brand variants. Keep test logic shared where behavior is identical; model confirmed differences explicitly.
Suites select tests through approved tags/configuration, never copied specs.
Store synthetic datasets separately from implementation and expected results with provenance.
Fixtures/reporters/artifact management own screenshots, sanitized diagnostics and Allure attachments. CORE/TEST_DESIGN.md §10.3 owns archive format, lifecycle and ticket fields.
Do not create excluded test directories/jobs; specialized types follow CORE/TEST_DESIGN.md §2.4.25.

## 5. Architecture change contract
Before changing a boundary, document responsibility, existing alternative, dependency direction, lifecycle, affected scenarios and verification. Owner approval is required for new boundaries.
MUST NOT introduce speculative services, deep inheritance, service locators, god objects or generic action interpreters that conceal test behavior.
