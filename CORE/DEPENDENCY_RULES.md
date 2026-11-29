# DEPENDENCY RULES — QA Automation Standard

Status: Compact English draft; Project Owner approval required.
Priority: CORE/CORE.md. Paths are relative to the repository root.
Stack: TypeScript, Playwright, Allure.
Norms: Unqualified requirements = MUST; MUST NOT = prohibited; SHOULD = preferred, deviation requires justified approval; MAY = permitted; WHEN = applicability. Run approval cannot override prohibitions.

## 1. Internal direction
Imports must respect CORE/ARCHITECTURE.md; type-only imports also count toward architectural coupling.

| Consumer | Permitted project dependencies |
| --- | --- |
| Tests | Fixtures, Flows, Assertions, typed scenario data and domain types |
| Fixtures | Resources they compose, configuration/providers, data factories |
| Flows | Pages/Components, Services, domain/data types |
| Pages | Components, Locators, Models, approved configuration |
| Components | Locators, Models, declared component dependencies |
| Services | API Clients, DTOs, Schemas, Mappers, Models |
| API Clients | HTTP transport, DTOs, Schemas, configuration |
| HTTP transport | Approved transport package, configuration, safe logging |
| Assertions | Typed observations/domain data, pure validators, Playwright expect |
| Builders/Factories/Generators | DTOs, Models, pure generators and declared data |
| Schemas/Validators/Mappers | Domain/transport types and approved pure libraries |
| DTOs/Models/Enums/Constants/Contracts | Other compatible pure definitions |

Infrastructure adapters may use approved Node/platform APIs for their responsibility. This does not permit domain layers to import infrastructure.
No upward imports, dependency cycles, test imports into src, or imports from src into agent/supervisor controls.
UI components do not depend on API clients; API clients do not depend on UI. Assertions cannot import mutation services.
Test runner imports belong to fixtures/specs/assertions and approved reporting adapters. Pages/Components may use Playwright Page/Locator types; DTOs remain runner-independent.
Resolve aliases, re-exports, dynamic imports and type-only imports when reviewing boundaries. Text matching alone is insufficient.

## 2. External packages
Before adding/upgrading a dependency, record purpose, native alternative, compatibility with TypeScript/Playwright/Node, license, maintenance/security implications, reproducibility and affected verification.
Owner approval is required. Use the repository's package manager and lockfile; do not mix managers or hand-edit resolved lock entries.
Versions and Node/toolchain requirements must be reproducible. Never use opportunistic latest versions during hooks or runs.
No transient remote execution, dynamic npx downloads or remote scripts in ordinary test tasks.
Scope vulnerability findings to the installed version and actual use; report unresolved risk without silently replacing dependencies.

## 3. Changes and exceptions
A dependency exception identifies importer, dependency, reason, owner, scope and review condition; it cannot override a prohibition.
Package installation, compiler configuration, lockfile changes and import-boundary changes are separate authorized work.
Missing tooling blocks its required gate. Do not simulate a successful check.
Excluded tool categories follow CORE/TEST_DESIGN.md §2.4.25.
