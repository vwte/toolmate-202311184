# SonarQube configuration (Set-up A)

Server: SonarQube Community Build in Docker (`docker compose up -d`), http://localhost:9000.
Project key: `toolmate`. New-code definition: **Previous version** (`sonar.projectVersion`, bumped at each release tag).

## Quality profile "ToolMate JS" (JavaScript)

Created as a copy of the built-in "Sonar way core" profile, then the 225 remaining Sonar way rules were bulk-activated so it covers the full Sonar way set (427 active rules), and the changes below were made.

| Change | Rule | Setting | Why (objective / risk) |
| --- | --- | --- | --- |
| Activated | javascript:S1541 Cyclomatic complexity of functions | Threshold = 10 | QO-05: complexity <= 10 per function, same limit as ESLint |
| Activated | javascript:S138 Functions should not have too many lines | Maximum = 60 | QO-05: small, testable functions |
| Activated | javascript:S1067 Expressions should not be too complex | max = 3 | QO-05: readable conditions in validation rules |
| Deactivated | javascript:S1135 Track uses of "TODO" tags | - | Work is tracked as GitHub issues (change requests), not TODO comments; the rule only adds noise |

Set as default for JavaScript, or assign it to the `toolmate` project (Project Settings > Quality Profiles).
If a rule key is not found in your SonarQube version, search the rule by its title in Rules and note the actual key in the implementation note.

## Quality gate "ToolMate Gate" (conditions on new code)

| Metric | Operator | Value | Objective / risk it enforces |
| --- | --- | --- | --- |
| Reliability rating | worse than | A | QO-01, QO-05: 0 new bugs |
| Security rating | worse than | A | QO-02, QR-02: 0 new vulnerabilities |
| Security hotspots reviewed | is less than | 100% | QR-02, QR-03 (OWASP A01, A07) |
| Maintainability rating | worse than | A | QO-05 |
| Coverage | is less than | 80% | QO-05, QR-04 |
| Duplicated lines (%) | is greater than | 3% | QO-05 |

Assign it to the project (Project Settings > Quality Gate) and set it as default.
The pipeline fails when the gate fails because the scan runs with `-Dsonar.qualitygate.wait=true`.
