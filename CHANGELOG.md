# Changelog

All notable changes to ToolMate are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-17

Phase 2 baseline: the quality toolchain is implemented and enforced on every change.

### Added
- F1-F6 REST API (Node.js 22, Express, MongoDB) with Jest/Supertest tests TC-01 to TC-11 (43 tests, 100 % line coverage).
- CI quality pipeline: lint, tests with coverage, SonarQube analysis and quality gate, Docker build, Trivy image scan, dependency review, commit-message check.
- Multi-stage, non-root Dockerfile and Docker Compose stack (API, MongoDB, SonarQube Community Build, PostgreSQL).
- Branch protection, CODEOWNERS, pull-request and issue templates, severity and priority labels, defect board, Dependabot.
- Custom SonarQube quality profile "ToolMate JS" and quality gate "ToolMate Gate".
- F4 booking statistics helper with tests (CR-11, #22): the quality gate blocked PR #23 until tests were added.
- Phase 2 evidence: screenshots in docs/evidence and links in docs/traceability.md.

### Changed
- Feature ownership reassigned by difficulty (CR-01).
- Node.js base image moved from 20 to 22 LTS (Node 20 reached end of life in April 2026).
- SonarQube scan runs the sonarsource/sonar-scanner-cli image on the self-hosted runner.
- sonarqube-scan-action v5 removed after dependency review flagged GHSA-5xq9-5g24-4g6f.

### Known issues
- #24: email regex in F1 registration has super-linear backtracking (SonarQube reliability C on overall code), S3/P3, planned for the next iteration.

## [1.0.0] - 2026-11-26

### Added
- SQA plan v1.0 (Phase 1).
