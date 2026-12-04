# TaskFlow — Full-Stack Task Management Application

TaskFlow is a full-stack task management application built with React and Node.js. The project is also an end-to-end DevOps portfolio implementation: application changes are validated through CI, container images are published to GitHub Container Registry (GHCR), and the production workloads run on Kubernetes (K3s) with Argo CD GitOps.

**Live application:** [https://taskflowjyd.my.id](https://taskflowjyd.my.id)  
**Application repository:** [jayyidjidan/taskflow](https://github.com/jayyidjidan/taskflow)  
**GitOps repository:** [jayyidjidan/taskflow-gitops](https://github.com/jayyidjidan/taskflow-gitops)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Application Features](#application-features)
- [Repository Structure](#repository-structure)
- [Run Locally](#run-locally)
- [API Overview](#api-overview)
- [CI/CD Pipeline](#cicd-pipeline)
- [Container Images](#container-images)
- [Kubernetes Production Deployment](#kubernetes-production-deployment)
- [GitOps with Argo CD](#gitops-with-argo-cd)
- [Security and Code Quality](#security-and-code-quality)
- [Current Notes and Limitations](#current-notes-and-limitations)

## Project Overview

TaskFlow demonstrates the delivery lifecycle of a web application, from source-code changes to a live production deployment.

The implementation combines:

1. A React frontend and Express REST API.
2. Automated tests and frontend build validation.
3. Static code analysis with SonarQube Cloud.
4. Filesystem and container-image security scanning with Trivy.
5. Docker image build and publishing to GHCR.
6. Kubernetes deployment on a self-managed K3s cluster.
7. GitOps reconciliation through Argo CD.
8. Public HTTPS access through NGINX reverse proxy, Kubernetes Ingress, and Let's Encrypt TLS.

## Technology Stack

| Area | Tools / Technologies |
|---|---|
| Frontend | React 19, Vite 6, Tailwind CSS 4 |
| Backend | Node.js 22, Express 5 |
| API testing | Node.js built-in test runner, Supertest |
| Source control | Git, GitHub |
| CI/CD | GitHub Actions |
| Code quality | SonarQube Cloud |
| Security scanning | Trivy |
| Containerization | Docker, Docker Buildx |
| Container registry | GitHub Container Registry (GHCR) |
| Orchestration | Kubernetes with K3s |
| GitOps | Argo CD |
| Ingress | NGINX Ingress Controller |
| Edge reverse proxy | NGINX on Ubuntu VPS |
| TLS | Let's Encrypt / Certbot |
| Infrastructure | Ubuntu 24.04 LTS VPS |

## Architecture

### Delivery and deployment flow

```mermaid
flowchart TD
    A[Developer pushes to GitHub] --> B[GitHub Actions]
    B --> C[Tests: backend + frontend build]
    C --> D[SonarQube Cloud analysis]
    D --> E[Trivy filesystem scan]
    E --> F{Push to main?}
    F -- Yes --> G[Build Docker images]
    G --> H[Push SHA-tagged images to GHCR]
    H --> I[Trivy image scan]
    J[taskflow-gitops repository] --> K[Argo CD]
    K --> L[K3s production namespace]
    I -. Image available for deployment .-> L
    L --> M[TaskFlow frontend + backend]
    M --> N[NGINX Ingress]
    N --> O[NGINX VPS reverse proxy]
    O --> P[HTTPS public domain]
```

The application source and Kubernetes deployment configuration are kept in separate repositories. GitHub Actions builds and publishes the application images, while Argo CD watches the GitOps repository for Kubernetes manifest changes.

### Request flow

```mermaid
flowchart LR
    U[Browser] --> D[taskflowjyd.my.id]
    D --> N[Host NGINX :80 / :443]
    N --> I[NGINX Ingress NodePort]
    I -->|/| F[Frontend Service]
    I -->|/api| B[Backend Service]
```

## Application Features

- React-based web interface for interacting with tasks.
- REST API for creating, retrieving, updating, and deleting tasks.
- Health endpoint used by Kubernetes probes.
- Input validation and centralized API error handling.
- Unit and integration tests for backend functionality.

## Repository Structure

```text
taskflow/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── docs/
│   └── API.md
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── validators/
│   └── middleware/
├── tests/
│   ├── unit/
│   └── integration/
├── Dockerfile
├── package.json
└── README.md
```

## Run Locally

### Prerequisites

- Node.js 22.x
- npm
- Git

### Backend

```bash
git clone https://github.com/jayyidjidan/taskflow.git
cd taskflow
npm ci
npm start
```

The backend listens on port `3000` by default.

### Frontend

Open another terminal:

```bash
cd taskflow/frontend
npm ci
npm run dev
```

Use the Vite development URL printed in the terminal.

### Environment variables

The backend supports the following runtime variables:

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP server port | `3000` |
| `NODE_ENV` | Runtime environment | Application default |

A sample environment file is available as `.env.example`. For local Node.js 22 execution with an environment file:

```bash
node --env-file=.env src/server.js
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Application health check |
| `GET` | `/api/tasks` | Retrieve all tasks |
| `GET` | `/api/tasks/:id` | Retrieve one task |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update task fields |
| `DELETE` | `/api/tasks/:id` | Delete a task |

See [docs/API.md](docs/API.md) for request and response details.

## CI/CD Pipeline

The pipeline is defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) and runs for pushes and pull requests targeting `main`.

### 1. Test and validate

- Checks out the source code.
- Sets up Node.js 22.
- Installs backend dependencies using `npm ci`.
- Runs backend tests using `npm test`.
- Installs frontend dependencies.
- Builds the frontend using `npm run build`.

### 2. Code quality analysis

SonarQube Cloud analyzes the code. The workflow waits for the Quality Gate result using `sonar.qualitygate.wait=true`.

### 3. Filesystem security scan

Trivy scans the repository filesystem for:

- Vulnerabilities
- Dockerfile misconfigurations
- Exposed secrets

The scan is configured for HIGH and CRITICAL severity findings and ignores vulnerabilities without available fixes.

### 4. Build and publish container images

After the test job succeeds on a push event, Docker Buildx builds the backend and frontend images. The workflow authenticates to GHCR using the `GHCR_TOKEN` GitHub Actions secret and publishes commit-specific image tags.

### 5. Container image security scan

Trivy scans both published container images for HIGH and CRITICAL vulnerabilities, ignoring unfixed findings.

**Important:** The current Trivy scan steps use `exit-code: '0'`. Findings are reported in the workflow logs but do not currently fail the pipeline. This is intentional for the current baseline and should be tightened after the outstanding findings have been reviewed and remediated.

## Container Images

The images are published to GitHub Container Registry:

- Backend: [ghcr.io/jayyidjidan/taskflow-backend](https://github.com/jayyidjidan?tab=packages&repo_name=taskflow)
- Frontend: [ghcr.io/jayyidjidan/taskflow-frontend](https://github.com/jayyidjidan?tab=packages&repo_name=taskflow)

Images are tagged with the source commit SHA:

```text
sha-<github-commit-sha>
```

The deployed image version at the time this README was prepared:

```text
sha-d76dd1f9c9dd7555430af055c50aca4c8f4f190b
```

## Kubernetes Production Deployment

TaskFlow is deployed to a K3s Kubernetes cluster on an Ubuntu 24.04 LTS VPS.

| Resource | Configuration |
|---|---|
| Namespace | `taskflow` |
| Backend Deployment | `taskflow-backend` |
| Frontend Deployment | `taskflow-frontend` |
| Backend Service | `taskflow-backend` (ClusterIP, port 3000) |
| Backend service alias | `backend` (ClusterIP, port 3000) |
| Frontend Service | `taskflow-frontend` (ClusterIP, port 80) |
| Ingress | `taskflow-ingress` |
| Ingress host | `taskflowjyd.my.id` |

Both Deployments currently use one replica. Kubernetes readiness and liveness probes use the application health routes. CPU and memory requests and limits are configured for the workloads.

### External access

- Public domain: [https://taskflowjyd.my.id](https://taskflowjyd.my.id)
- Host NGINX listens on ports 80 and 443.
- Host NGINX proxies requests to the NGINX Ingress Controller NodePort.
- The Ingress routes `/` to the frontend Service and `/api` to the backend Service.
- HTTPS is configured with Let's Encrypt through Certbot.

## GitOps with Argo CD

Kubernetes manifests are stored separately in [`taskflow-gitops`](https://github.com/jayyidjidan/taskflow-gitops).

Argo CD Application:

| Setting | Value |
|---|---|
| Application | `taskflow-production` |
| Project | `default` |
| Source repository | `https://github.com/jayyidjidan/taskflow-gitops.git` |
| Target revision | `main` |
| Manifest path | `.` |
| Destination namespace | `taskflow` |
| Sync policy | Automated |
| Prune | Enabled |
| Self-heal | Enabled |

Argo CD continuously compares the desired Kubernetes manifests in Git with the live cluster state. Automated sync applies committed changes, while self-heal reconciles supported live drift back to the declared Git state.

A custom Argo CD health check is configured for the TaskFlow Ingress because this environment uses a NodePort Ingress behind the VPS host NGINX reverse proxy rather than a Kubernetes LoadBalancer address. The custom check allows the TaskFlow Ingress to report Healthy in this topology.

## Security and Code Quality

The project integrates analysis at multiple stages:

- **SonarQube Cloud:** static analysis and Quality Gate evaluation.
- **Trivy filesystem scan:** dependency vulnerabilities, configuration issues, and secret detection.
- **Trivy image scan:** vulnerability assessment of the backend and frontend images.
- **Kubernetes probes and resource limits:** basic runtime health checks and workload resource boundaries.
- **HTTPS:** encrypted public access through Let's Encrypt TLS.

The recorded SonarQube analysis showed a **Passed** Quality Gate, with Security A, Reliability A, and Maintainability A. At the time of the captured analysis, one Reliability issue remained open and reported coverage was 0.0%; a passing Quality Gate should not be interpreted as zero issues or measured test coverage.

Trivy also reported findings during the captured baseline scans. These are documented for follow-up rather than represented as fully remediated. The frontend Dockerfile was specifically flagged for not declaring a non-root `USER`. Container image findings also included Alpine OS packages and Node.js package content. Review the latest workflow logs for the current findings because vulnerability databases and image layers can change over time.

## Current Notes and Limitations

- The backend currently uses an **in-memory repository**. Task data is not persisted across backend container restarts or rescheduling.
- The Kubernetes production Deployments currently run one replica each.
- Trivy findings are visible in CI logs, but the configured `exit-code: '0'` means HIGH and CRITICAL findings do not yet block the pipeline.
- SonarQube's captured coverage was 0.0%; coverage reporting has not yet been wired into the analysis.
- The project is a production deployment demonstration and does not currently describe a separate staging environment.

---

## Screenshots

The repository documentation should include the project evidence image at `docs/images/devops-evidence.jpg` (Argo CD application/resource tree, SonarQube quality gate, and Trivy image scan). Add the image to that path to display it here:

![TaskFlow DevOps evidence](docs/images/devops-evidence.jpg)

