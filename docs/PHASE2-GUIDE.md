# Phase 2 step-by-step guide (Abdullah Ismail, 202311184)

Set-up A: SonarQube Community Build runs in Docker on your laptop. Follow the steps in order.
Each step says which Phase 2 element (IM1-IM6) it earns. Take the screenshot named in each step:
they are your verification evidence (IM5) and go into the implementation note.

Placeholders to replace: `@ABOOD_GITHUB`, `@MALIK_GITHUB`, `@WESAM_GITHUB` in `.github/CODEOWNERS`.

---

## 0. Install (once)

- Git, Node.js 22 LTS, Docker Desktop (Settings > Resources: give it at least 4 GB of memory), GitHub CLI (`gh`, optional but faster).
- Windows only: if SonarQube stops with "max virtual memory areas vm.max_map_count is too low", run in PowerShell:
  `wsl -d docker-desktop sysctl -w vm.max_map_count=524288` and start the stack again.

## 1. Group baseline (SCM lead, 10 min, once for the whole group)

1. Put the `group-baseline` folder in the group repository (`src`, `tests`, `package*.json`, configs, `docs/` with SQA plan v1.1).
2. Commit: `chore: phase 1 baseline with SQA plan v1.1 and F1-F6 code`.
3. Tag it: `git tag -a v1.0.0 -m "Phase 1 baseline"` and `git push --tags`.
4. Tell Malik and Wesam to create their personal repositories from this tag.

## 2. Personal repository (IM1)

1. GitHub > New repository > `toolmate-202311184`, **Public** (keeps Actions and branch protection free).
2. Copy the group baseline into it and push to `main`:
   ```sh
   git clone <group-repo-url> toolmate-202311184 && cd toolmate-202311184
   git remote set-url origin https://github.com/<you>/toolmate-202311184.git
   git push -u origin main --tags
   ```
3. Settings > Collaborators: add **Dr. Meridji** (ask her GitHub username), **Malik** and **Wesam** with Write access
   (reviewers need Write access for their approval to count).
4. Enable the local commit check: `git config core.hooksPath .githooks`.

## 3. Change requests first (IM1, IM6)

Open one issue per Phase 1 correction that touches the toolchain, using the Change request form
once the templates are merged (for the first ones, a plain issue titled `[CR] ...` is fine):

| CR | Title | Feedback it answers |
| --- | --- | --- |
| CR-01 | Reassign feature ownership by difficulty | Team decision |
| CR-02 | Add TC-08 (auth middleware) for QR-03 | Traceability gap |
| CR-03 | Add TC-09 (search latency) for QO-04 | Traceability gap |
| CR-04 | Add QO-06 / TC-10 for F2 Listing | Traceability gap |
| CR-05 | Add QO-07 / TC-11 for F6 Return | Traceability gap |
| CR-06 | Choose SonarQube Set-up A, custom profile and gate | AN1, DE4 |
| CR-07 | Add CODEOWNERS as change control board | DE1 |
| CR-08 | Pipeline, Docker scan, dependency review, commit check | DE4 |
| CR-09 | Severity + priority labels and lifecycle board | DE3 |
| CR-10 | Move Node 20 to Node 22 LTS (Node 20 is end-of-life) | Supply-chain risk |

## 4. Branch protection (IM1) - screenshot `01-branch-protection.png`

Settings > Branches > Add classic branch protection rule, pattern `main`:

- [x] Require a pull request before merging
  - [x] Require approvals: **1**
  - [x] Dismiss stale pull request approvals when new commits are pushed
  - [x] Require review from Code Owners
- [x] Require status checks to pass before merging, [x] Require branches to be up to date
  (add the checks in step 8, after they have run once)
- [x] Require conversation resolution before merging
- [x] Do not allow bypassing the above settings (applies the rules to you as admin too)
- [ ] Allow force pushes, [ ] Allow deletions (leave both off)

## 5. SonarQube on your laptop (IM2, IM3) - screenshots `02-compose-running.png`, `03-profile.png`, `04-gate.png`

1. Copy the toolchain files into the repo on a branch: `git switch -c ci/toolchain`.
2. `cp .env.example .env`, change the password, then `docker compose up -d`.
3. `docker compose ps` must show api, mongo, sonarqube and sonar-db running (screenshot).
4. Open http://localhost:9000, log in `admin` / `admin`, set a new password.
5. Create project > Local project > name `ToolMate`, key `toolmate`, main branch `main`.
   New code: **Previous version**.
6. Quality Profiles > JavaScript > Sonar way > Copy > `ToolMate JS`. Apply the changes in `docs/sonarqube-config.md`.
   Set as Default.
7. Quality Gates > Create > `ToolMate Gate`. Add the six conditions in `docs/sonarqube-config.md`. Set as Default.
8. My Account > Security > Generate token (type: Project analysis, project `toolmate`). Copy it.

## 6. Secrets and the self-hosted runner (IM4)

1. Repo Settings > Secrets and variables > Actions > New repository secret:
   - `SONAR_TOKEN` = the token
   - `SONAR_HOST_URL` = `http://localhost:9000`
2. Add the same two under Secrets > **Dependabot** (Dependabot PRs cannot read Actions secrets).
3. Settings > Actions > Runners > New self-hosted runner > your OS. Run the commands it shows
   (download, `config`, then `run`). Keep the `run` window open while the pipeline works.
4. Settings > Actions > General > Fork pull request workflows: **Require approval for all outside collaborators**
   (protects your laptop, since the repo is public).
5. Settings > Code security: turn on Dependency graph, Dependabot alerts, Dependabot security updates,
   Secret scanning and Push protection.

## 7. First pull request: the toolchain (IM1, IM2, IM4) - screenshot `05-first-green-pipeline.png`

1. Replace the three CODEOWNERS placeholders with real usernames.
2. Commit in small Conventional Commits, each linked to its CR issue, for example:
   - `ci: add quality pipeline with sonarqube gate and trivy scan (#8)`
   - `build: add multi-stage non-root dockerfile and compose stack (#8)`
   - `chore: add codeowners, templates and dependabot (#7)`
   - `docs: add sonarqube config, traceability matrix and changelog (#6)`
3. `git push -u origin ci/toolchain`, open the PR (the template fills in), link the CRs with `Closes #6 #7 #8`.
4. All jobs run: build-and-test, sonarqube-quality-gate (on your laptop), docker-build-and-scan,
   dependency-review, commit-convention. Screenshot the green checks.
5. Ask **Malik** to review and approve. Merge with "Squash and merge" or "Create a merge commit".

## 8. Required checks (IM1)

Back in the branch protection rule, under "Require status checks", add:
`build-and-test`, `sonarqube-quality-gate`, `docker-build-and-scan`, `dependency-review`, `commit-convention`.
Screenshot `06-required-checks.png`.

## 9. Labels and defect board (IM4) - screenshot `07-board.png`

1. `gh auth login` then `sh scripts/create-labels.sh` (or create the labels by hand from the script).
2. Projects > New project > Board > `ToolMate Defects`. Columns, matching the defect lifecycle:
   **New, Triaged, In progress, In review, Verified, Closed, Rejected**.
3. Project > Workflows: turn on "Auto-add to project" (repo `toolmate-202311184`, filter `is:issue`) and
   "Item closed" > set Status **Closed**.
4. Raise one sample defect with the Defect form (e.g. a SonarQube issue from the first analysis),
   set severity and priority labels, and move it through the columns as you fix it.

## 10. Gate-blocked pull request (IM5) - screenshots `08-gate-failed.png`, `09-gate-passed.png`

1. Open `[CR] Add booking statistics helper` (issue), then `git switch -c feat/booking-stats`.
2. Add `src/features/stats.js` **without tests**:
   ```js
   'use strict';

   // Booking statistics helper (demo of the quality gate blocking untested code)
   function utilisation(bookings, days) {
     if (!Array.isArray(bookings) || days <= 0) return 0;
     const booked = bookings.filter((b) => b.status === 'Completed').reduce((sum, b) => sum + b.days, 0);
     return Math.round((booked / days) * 100);
   }

   function disputeRate(bookings) {
     if (!Array.isArray(bookings) || bookings.length === 0) return 0;
     const disputed = bookings.filter((b) => b.status === 'Disputed').length;
     return Math.round((disputed / bookings.length) * 100);
   }

   module.exports = { utilisation, disputeRate };
   ```
3. Commit `feat(f4): add booking statistics helper (#<issue>)`, push, open the PR.
4. `sonarqube-quality-gate` fails: coverage on new code is 0% (< 80%). Merge is blocked.
   Screenshot the failed check and the SonarQube project page.
5. Fix: add `tests/stats.test.js` covering both functions (normal, empty and invalid input):
   ```js
   'use strict';

   const { utilisation, disputeRate } = require('../src/features/stats');

   describe('Booking statistics helper', () => {
     const bookings = [
       { status: 'Completed', days: 3 },
       { status: 'Disputed', days: 2 },
       { status: 'Completed', days: 1 },
       { status: 'Rejected', days: 4 },
     ];

     test('utilisation counts completed days over the period', () => {
       expect(utilisation(bookings, 10)).toBe(40);
     });

     test('dispute rate is the share of disputed bookings', () => {
       expect(disputeRate(bookings)).toBe(25);
     });

     test('empty or invalid input gives 0', () => {
       expect(utilisation(null, 10)).toBe(0);
       expect(utilisation(bookings, 0)).toBe(0);
       expect(disputeRate([])).toBe(0);
       expect(disputeRate(undefined)).toBe(0);
     });
   });
   ```
   Commit `test(f4): cover booking statistics helper (#<issue>)`, push. Gate passes. Screenshot.
6. Malik approves, merge. This is the "blocked, fixed and merged" evidence.
7. Optional extra evidence: push a commit named `fixed stuff` on a branch to show `commit-convention` failing.

## 11. Release (IM1) - screenshot `10-release.png`

1. On `main`, make sure `CHANGELOG.md` has the `[1.1.0]` entry and `sonar-project.properties` says `1.1.0`.
2. `git tag -a v1.1.0 -m "Phase 2: quality toolchain implemented"` then `git push origin v1.1.0`.
3. Releases > Draft a new release > tag `v1.1.0`, paste the changelog section, Publish.

## 12. Finish the evidence (IM5, IM6)

1. In `docs/traceability.md`, replace every `<link>` with the URL of the run, PR or screenshot.
2. Put the screenshots in `docs/evidence/` and commit them through a PR (`docs: add phase 2 evidence`).
3. Fill the placeholders in the implementation note (first SonarQube results, links), and export it as
   `603490-ToolMate-202311184-Phase2.docx`.

## Submit

- Personal repository link (Dr. Meridji added as collaborator), release `v1.1.0` and changelog.
- `603490-ToolMate-202311184-Phase2.docx` (note + response to Phase 1 feedback + AI-use log + document control).
- Evidence screenshots and the updated traceability matrix (in the repo and in the note).

## Discussion 2 (week 7): be ready to explain

- Each branch protection rule and why; the PR and review history; the release tag.
- The Dockerfile stages line by line, the Compose volumes and the `.env` variables; the highest Trivy finding.
- The profile changes and why; each gate condition and its objective; "Previous version" as new code.
- The workflow job by job and what fails the build; the board columns vs the defect lifecycle.
- The blocked PR and its fix; one traceability row; one deviation; one AI suggestion you changed or rejected.
