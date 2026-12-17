# ToolMate

Neighbourhood tool-share API (lend and borrow household tools between verified residents).
Course 603490 Software Quality Management - SQA project, Group 4.

| Feature | Endpoint | Owner |
| --- | --- | --- |
| F1 Verification | `POST /api/users/register`, `POST /api/users/:id/verify` | Malik Sari |
| F2 Listing | `POST/PUT/DELETE /api/tools` | Wesam Al Naimat |
| F3 Search | `GET /api/tools?q=&category=`, `GET /api/tools/:id` (public) | Abdullah Ismail |
| F4 Booking | `POST /api/bookings`, `GET /api/bookings/:id`, `POST /api/bookings/:id/approve|reject` | Abdullah Ismail |
| F5 Handover | `POST /api/bookings/:id/handover` | Malik Sari |
| F6 Return | `POST /api/bookings/:id/return` | Wesam Al Naimat |

## Run

```sh
npm ci
MONGO_URL=mongodb://localhost:27017 npm start   # needs a running MongoDB
```

## Test

```sh
npm ci
npm run lint
npm run test:ci             # Jest + Supertest with coverage (fails below 80% lines)
```

## Quality toolchain

Phase 2: each member adds their own toolchain (Dockerfile, Compose, CI pipeline, SonarQube settings,
CODEOWNERS, templates) in a personal repository created from tag `v1.0.0` of this repository.
Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).

