## What and why

Closes #<!-- issue number: every PR implements a change request or fixes a defect -->

## Type

- [ ] feat  - [ ] fix  - [ ] test  - [ ] docs  - [ ] ci / build  - [ ] refactor

## Traceability

- Objective / risk: <!-- e.g. QO-01, QR-01 -->
- Tests added or changed: <!-- e.g. TC-05 -->

## Reviewer checklist (SQA plan v1.1, section 7.1)

- [ ] Commits follow Conventional Commits and reference the issue
- [ ] Every required check is green (build-and-test, sonarqube-quality-gate, docker-build-and-scan, dependency-review, commit-convention)
- [ ] New or changed behaviour has a test; a fixed defect has a regression test
- [ ] No secrets, tokens or personal data (house numbers) in code, logs or responses
- [ ] SonarQube issues on new code are fixed or justified in a comment
- [ ] AI-assisted code is marked with the `ai-assisted` label and was checked by the author
