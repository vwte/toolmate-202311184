# Traceability matrix - actual settings (Phase 2)

Objective / risk -> metric -> tool setting that enforces it -> test -> evidence.
Replace each `<link>` with the URL of the run, PR or screenshot in this repository.

| Objective / risk | Metric and target | Tool setting (actual) | Test | Evidence |
| --- | --- | --- | --- | --- |
| QO-01 / QR-01 Booking 1-7 days, no double booking (F4) | 100% of BVA and conflict tests pass; 0 double bookings | `build-and-test` job, required check; Jest fails the job on any failing test | TC-01 to TC-05, concurrent-request test | <link to green run> |
| QO-02 / QR-02 House number never in public search (F3) | 0 exposed PII fields | `build-and-test` (TC-06); gate: Security rating A, Hotspots reviewed 100% | TC-06 | <link> |
| QO-03 / QR-05 Lock handover on 3rd wrong PIN (F5) | Lock on attempt 3 (HTTP 423) | `build-and-test` required check | TC-07 | <link> |
| QO-04 Search P95 <= 500 ms (F3) | P95 latency <= 500 ms, 200 listings | `build-and-test` required check | TC-09 | <link> |
| QR-03 Unverified residents blocked (F1) | 0 unverified listings/bookings | `requireVerified` middleware; `build-and-test` | TC-08 | <link> |
| QO-06 Valid listings only (F2) | 100% of invalid listings rejected (400) | `build-and-test` | TC-10 | <link> |
| QO-07 Return inspection recorded (F6) | 100% of returns have condition + rating | `build-and-test` | TC-11 | <link> |
| QO-05 / QR-04 Maintainable, tested code | Coverage >= 80% new code; duplication <= 3%; maintainability A; complexity <= 10 | Gate "ToolMate Gate"; profile "ToolMate JS" (S1541 = 10); ESLint `complexity: 10`; Jest `coverageThreshold` 80% | SonarQube analysis | <link to gate-blocked PR> and <link to fixed PR> |
| QR-06 Vulnerable dependencies | 0 new high/critical dependencies | `dependency-review` (fail-on-severity: high); Dependabot weekly | - | <link> |
| QR-07 Vulnerable container image | 0 fixable critical CVEs | `docker-build-and-scan`: Trivy gate CRITICAL, ignore-unfixed | - | <link to Trivy output> |
| QR-08 Unreviewed change reaches main | 0 direct pushes; 1 approval per PR | Branch protection: PR + 1 approval + code-owner review + required checks, no bypass | - | <screenshot of rules> |
| QR-09 Secret committed to the repo | 0 secrets in git | SONAR_TOKEN as GitHub secret; `.env` git-ignored; GitHub secret scanning + push protection | - | <screenshot> |
