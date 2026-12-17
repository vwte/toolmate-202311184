# Changelog

All notable changes to ToolMate are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-17

Phase 2 baseline: the quality toolchain is implemented and enforced on every change.

### Added
- F1-F6 REST API (Node.js 22, Express, MongoDB) with 36 Jest/Supertest tests (TC-01 to TC-11).
- CI quality pipeline: lint, tests with coverage, SonarQube analysis and quality gate, Docker build, Trivy image scan, dependency review, commit-message check.
- Multi-stage, non-root Dockerfile and Docker Compose stack (API, MongoDB, SonarQube Community Build, PostgreSQL).
- Branch protection, CODEOWNERS, pull-request and issue templates, severity and priority labels, Dependabot.
- Custom SonarQube quality profile "ToolMate JS" and quality gate "ToolMate Gate".

### Changed
- Feature ownership reassigned by difficulty (CR-01).
- Node.js base image moved from 20 to 22 LTS (Node 20 reached end of life in April 2026).

## [1.0.0] - 2026-11-26

### Added
- SQA plan v1.0 (Phase 1).
