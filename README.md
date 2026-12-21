# Student Administrative Services

A web application that brings university administrative requests into one place. Students submit
requests and follow their progress, department staff review them, and administrators manage the
departments and the service catalog.

Bachelor thesis project: *Development of a Centralized Web Application for Student Administrative Services*,
Ala-Too International University, Faculty of Engineering and Informatics.

## Contents

- [Features](#features)
- [Request workflow](#request-workflow)
- [Technology](#technology)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Testing](#testing)
- [API overview](#api-overview)
- [Security](#security)
- [Project status](#project-status)

## Features

**Students**

- Browse and search the catalog of active services
- Submit a request and follow it from submission to decision
- Correct and resubmit a request when the reviewer asks for changes
- See the full history with the reviewer's comments

**Department staff**

- Work only with the requests of their own department
- See unassigned requests, requests that need a decision and requests waiting for the student
- Claim a request, then approve it, reject it or return it for revision

**Administrators**

- Create and edit departments
- Create, edit, activate and deactivate services
- Deactivated services disappear from the catalog, while their existing requests can still be completed

The interface is responsive and adapts to desktop, tablet and phone screens.

## Request workflow

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: student submits
    SUBMITTED --> UNDER_REVIEW: staff member claims
    UNDER_REVIEW --> APPROVED: approve
    UNDER_REVIEW --> REJECTED: reject
    UNDER_REVIEW --> NEEDS_REVISION: request revision
    NEEDS_REVISION --> RESUBMITTED: student corrects
    RESUBMITTED --> UNDER_REVIEW: reviewer resumes
    APPROVED --> [*]
    REJECTED --> [*]
```

- Only the assigned reviewer can make a decision.
- Rejection and revision require a comment for the student.
- Approved and rejected requests can no longer be changed.
- Every status change is recorded in the request history.
- Two staff members cannot claim the same request: the second one receives a conflict error.

## Technology

| Layer | Tools |
|---|---|
| Backend | Java 21, Spring Boot 4.2.1, Spring Security, Spring Data JPA, Bean Validation |
| Database | PostgreSQL 16, Flyway migrations |
| Frontend | React 19, TypeScript 7, Vite 8, Tailwind CSS 4, React Router 7, i18next |
| Tests | JUnit and MockMvc with a real PostgreSQL database, Vitest |

## Architecture

The backend is a modular monolith organized by feature. The frontend is a single-page application
that communicates with it through a JSON API.

```mermaid
flowchart LR
    Browser["React application"] -->|"/api, session cookie"| Controller
    subgraph Backend["Spring Boot"]
        Controller --> Service --> Repository
    end
    Repository --> Database[("PostgreSQL")]
```

```text
backend/src/main/java/com/studentservices/
  auth/          login, current user, CSRF token
  security/      Spring Security configuration
  department/    departments and their management
  service/       service catalog and its management
  request/       request workflow and history
  user/          users and roles
  notification/  data model for future notifications
  common/        shared exceptions and error responses
  demo/          synthetic data for the demo profile
backend/src/main/resources/db/migration/   Flyway migrations

frontend/src/
  api/           HTTP client and endpoints
  components/    shared interface components
  features/      pages grouped by role and feature
  layouts/       sidebar and mobile navigation
  locales/       interface texts
```

## Getting started

### Requirements

- JDK 21, with `JAVA_HOME` pointing to it
- PostgreSQL 16
- Node.js 22 (22.12 or later) or 24

Maven does not need to be installed, the project includes the Maven Wrapper. The commands below are
for Windows PowerShell. On Linux and macOS use `sh mvnw` instead of `.\mvnw.cmd`.

### 1. Create the databases

Connect with `psql -U postgres` and run:

```sql
CREATE ROLE student_services_user LOGIN;
\password student_services_user
CREATE DATABASE student_services_db OWNER student_services_user;
CREATE DATABASE student_services_test_db OWNER student_services_user;
```

The second database is used only by the tests. Flyway creates the tables on the first start.

### 2. Set the environment variables

```powershell
$env:DB_PASSWORD = "<password of student_services_user>"
$env:DEMO_STUDENT_PASSWORD = "<choose a password>"
$env:DEMO_STAFF_PASSWORD = "<choose a password>"
$env:DEMO_ADMIN_PASSWORD = "<choose a password>"
```

These values apply to the current terminal only. Never commit them.

| Variable | Required | Purpose |
|---|---|---|
| `DB_PASSWORD` | Yes | Password of the database role |
| `DEMO_STUDENT_PASSWORD`, `DEMO_STAFF_PASSWORD`, `DEMO_ADMIN_PASSWORD` | With the `demo` profile | Passwords of the demo accounts |
| `SESSION_COOKIE_SECURE` | No | Set to `true` when the application is served over HTTPS |
| `TEST_DB_URL`, `TEST_DB_USERNAME`, `TEST_DB_PASSWORD` | No | Override the test database connection |

### 3. Start the backend

In the same terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=demo"
```

The API is available at `http://localhost:8081`. The `demo` profile creates synthetic accounts,
two departments and 20 services based on the published services of Ala-Too International University.
Without it the application starts with an empty database and no accounts.

### 4. Start the frontend

In a second terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The development server forwards `/api` requests to the backend.

## Demo accounts

| Email | Role | Department |
|---|---|---|
| `student1@demo.local`, `student2@demo.local` | Student | |
| `student-affairs@demo.local`, `student-affairs2@demo.local` | Staff | Student Affairs Office |
| `registrar@demo.local`, `registrar2@demo.local` | Staff | Registrar's Office |
| `admin@demo.local` | Administrator | |

The passwords are the values of the `DEMO_*` variables at the time the accounts were created.
Demo data is created once, so later changes to these variables do not affect existing accounts.
Student Affairs Office handles certificates and study status applications, such as academic leave,
withdrawal and reinstatement. Registrar's Office handles course registration and course adaptation.

To see the whole process:

1. Sign in as `student1@demo.local` and submit a request for the Course Registration Request service.
2. Sign in as `registrar@demo.local`, claim the request and return it for revision.
3. As the student, correct the request and send it again.
4. As the reviewer, resume the review and approve the request.

## Testing

Backend tests run against `student_services_test_db`. A guard stops them if any other database
or the `demo` profile is configured, so they never touch application data.

```powershell
cd backend
.\mvnw.cmd test
```

```powershell
cd frontend
npm test
npm run build
```

`npm run build` also runs the type check.

The backend tests cover authentication, CSRF protection, role restrictions, validation, the request
workflow, concurrent changes, and department and service management.

## API overview

| Endpoint | Access | Purpose |
|---|---|---|
| `GET /api/auth/csrf` | Public | Get a CSRF token |
| `POST /api/auth/login` | Public | Sign in |
| `POST /api/auth/logout` | Public | Sign out |
| `GET /api/auth/me` | Authenticated | Current user |
| `GET /api/services`, `GET /api/services/{id}` | Authenticated | Active services |
| `GET /api/requests`, `GET /api/requests/{id}` | Student | Own requests |
| `POST /api/requests` | Student | Submit a request |
| `POST /api/requests/{id}/resubmit` | Student | Send corrections |
| `GET /api/staff/requests`, `GET /api/staff/requests/{id}` | Staff | Requests of the department |
| `POST /api/staff/requests/{id}/{action}` | Staff | `claim`, `resume`, `approve`, `reject`, `request-revision` |
| `GET`, `POST /api/admin/departments` | Administrator | List and create departments |
| `GET`, `PUT /api/admin/departments/{id}` | Administrator | View and edit a department |
| `GET`, `POST /api/admin/services` | Administrator | List and create services |
| `GET`, `PUT /api/admin/services/{id}` | Administrator | View and edit a service |
| `POST /api/admin/services/{id}/{action}` | Administrator | `activate`, `deactivate` |

Every `POST` and `PUT` request needs a CSRF token in the `X-CSRF-TOKEN` header. The token changes
after login, so the client must request a new one.

Errors use the `application/problem+json` format (RFC 9457). Validation errors also contain an
`errors` object with a message for each field.

## Security

- Passwords are stored as BCrypt hashes.
- Sessions are kept on the server and identified by an HttpOnly, SameSite cookie. The session ID
  changes after login.
- Role restrictions are enforced by the backend, not only by the interface.
- Students can open only their own requests, and staff only the requests of their department.
- Secrets are read from environment variables and are not stored in the repository.

## Project status

The main process works end to end for all three roles.

| Area | State |
|---|---|
| Authentication and roles | Implemented |
| Service catalog and request workflow | Implemented |
| Responsive interface for all roles | Implemented |
| Department and service management | Implemented, without department deactivation |
| User management and student registration | Planned |
| Service-specific forms and documents | Planned |
| Notifications | Planned, the database table exists |
| Processing deadlines and multi-step approval | Planned |
| Analytics and reports | Planned |
| Request classification and recommendations with AI | Planned |
| Russian and Kyrgyz interface | Planned, the interface is ready for translation |