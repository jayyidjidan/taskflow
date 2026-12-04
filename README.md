# TaskFlow — Full-Stack Application & End-to-End DevOps

TaskFlow is a full-stack task management application built with React and Node.js. This repository also documents an end-to-end DevOps implementation: source validation, code quality analysis, security scanning, container image publishing, Kubernetes production deployment, and GitOps reconciliation with Argo CD.

**Live application:** [https://taskflowjyd.my.id](https://taskflowjyd.my.id)  
**Application source:** [jayyidjidan/taskflow](https://github.com/jayyidjidan/taskflow)  
**Kubernetes manifests (GitOps):** [jayyidjidan/taskflow-gitops](https://github.com/jayyidjidan/taskflow-gitops)

---

## Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Application and API](#application-and-api)
- [Run Locally](#run-locally)
- [CI/CD Pipeline](#cicd-pipeline)
- [SonarQube Cloud — Code Quality](#sonarqube-cloud--code-quality)
- [Trivy — Security Scanning](#trivy--security-scanning)
- [Container Images](#container-images)
- [Kubernetes Production Deployment](#kubernetes-production-deployment)
- [Argo CD — GitOps Continuous Delivery](#argo-cd--gitops-continuous-delivery)
- [Known Findings and Improvement Plan](#known-findings-and-improvement-plan)

## Project Overview

The project is designed to demonstrate the delivery lifecycle of a web application, from a Git push to a live production workload.

The implementation includes:

1. React frontend and Express REST API.
2. Automated backend tests and frontend production build.
3. SonarQube Cloud static analysis and Quality Gate evaluation.
4. Trivy filesystem scans for vulnerabilities, misconfigurations, and secrets.
5. Docker Buildx image builds and publishing to GitHub Container Registry (GHCR).
6. Trivy vulnerability scans against the published backend and frontend images.
7. Kubernetes deployment on a self-managed K3s cluster.
8. Argo CD GitOps synchronization from a separate Kubernetes-manifest repository.
9. Public HTTPS access through NGINX reverse proxy, NGINX Ingress, and Let's Encrypt.

## Technology Stack

| Area | Tools / Technologies |
|---|---|
| Frontend | React 19, Vite 6, Tailwind CSS 4 |
| Backend | Node.js 22, Express 5 |
| Testing | Node.js built-in test runner, Supertest |
| Source control | Git, GitHub |
| CI/CD | GitHub Actions |
| Static analysis | SonarQube Cloud |
| Security scanning | Trivy |
| Containerization | Docker, Docker Buildx |
| Image registry | GitHub Container Registry (GHCR) |
| Orchestration | Kubernetes with K3s |
| GitOps | Argo CD |
| Ingress | NGINX Ingress Controller |
| Reverse proxy | NGINX on Ubuntu VPS |
| TLS | Let's Encrypt / Certbot |
| Infrastructure | Ubuntu 24.04 LTS VPS |

## Architecture

### CI/CD and GitOps delivery flow

```mermaid
flowchart TD
    A[Developer pushes code to GitHub] --> B[GitHub Actions]
    B --> C[Backend tests]
    C --> D[Frontend production build]
    D --> E[SonarQube Cloud analysis]
    E --> F[Trivy filesystem scan]
    F --> G{Push to main?}
    G -- Yes --> H[Docker Buildx]
    H --> I[Push SHA-tagged images to GHCR]
    I --> J[Trivy image scan]
    K[taskflow-gitops repository] --> L[Argo CD]
    L --> M[K3s taskflow namespace]
    M --> N[TaskFlow frontend and backend]
    N --> O[NGINX Ingress]
    O --> P[Host NGINX reverse proxy]
    P --> Q[HTTPS public domain]
```

Application source code and Kubernetes manifests are maintained in separate repositories. GitHub Actions builds and publishes the container images from the application repository. Argo CD monitors the GitOps repository and reconciles the Kubernetes resources in the production cluster.

### Production request routing

```mermaid
flowchart LR
    A[Browser] --> B[taskflowjyd.my.id]
    B --> C[Host NGINX :80 / :443]
    C --> D[NGINX Ingress NodePort]
    D -->|/| E[Frontend Service]
    D -->|/api| F[Backend Service]
```

## Application and API

TaskFlow provides a React interface backed by an Express REST API.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Health check used by Kubernetes probes |
| `GET` | `/api/tasks` | Retrieve tasks |
| `GET` | `/api/tasks/:id` | Retrieve a task by ID |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update task fields |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Backend implementation includes route, controller, service, repository, validation, and error-handling layers. Unit and integration tests are run in CI. API payload and response details are documented in [docs/API.md](docs/API.md).

### Repository structure

```text
taskflow/
├── .github/workflows/ci-cd.yml
├── docs/API.md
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

In a second terminal:

```bash
cd taskflow/frontend
npm ci
npm run dev
```

Open the local Vite URL printed in the terminal.

### Environment variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP server port | `3000` |
| `NODE_ENV` | Runtime environment | Application default |

Copy `.env.example` to `.env` to customize the runtime environment. Node.js 22 can load it directly:

```bash
node --env-file=.env src/server.js
```

## CI/CD Pipeline

The workflow is defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml). It is triggered by pushes and pull requests targeting `main`.

### Job 1 — Test Application

This job validates the source before image publishing:

1. Checks out the repository with full Git history (`fetch-depth: 0`) for code analysis.
2. Sets up Node.js 22.
3. Installs backend dependencies with `npm ci`.
4. Runs backend unit and integration tests with `npm test`.
5. Installs frontend dependencies with `npm ci`.
6. Runs `npm run build` to verify the frontend production bundle can be generated.
7. Runs SonarQube Cloud analysis and waits for the Quality Gate result.
8. Runs a Trivy filesystem scan.

A failed test, frontend build, or failed SonarQube Quality Gate prevents the dependent image-build job from running.

### Job 2 — Build and Push Docker Images

This job depends on the test job and runs only for push events (not pull requests).

- Docker Buildx is configured for image builds.
- GitHub Actions authenticates to GHCR using the `GHCR_TOKEN` repository secret.
- The backend image is built from the repository root Dockerfile.
- The frontend image is built from `frontend/Dockerfile`.
- Both images are tagged with the full source commit SHA, making the deployed version traceable to a Git commit.

### Job 3 — Scan Docker Images

After images are published, Trivy scans the backend and frontend images. The scan checks HIGH and CRITICAL vulnerabilities and ignores vulnerabilities for which no fix is available.

### Workflow evidence

The following screenshots are individual evidence from the GitHub Actions workflow. Place the supplied files in `docs/images/` using the exact filenames shown.

**Trivy filesystem scan in the test job**

![GitHub Actions — Trivy filesystem scan](docs/images/trivy-filesystem-scan.png)

**Trivy image scan after publishing Docker images**

![GitHub Actions — Trivy container image scan](docs/images/trivy-image-scan.png)

## SonarQube Cloud — Code Quality

SonarQube Cloud is integrated into the test job to perform static analysis on the application source code. The workflow uses `SonarSource/sonarqube-scan-action@v8` and authenticates with the `SONAR_TOKEN` GitHub Actions secret. The argument `-Dsonar.qualitygate.wait=true` makes the workflow wait for the Quality Gate result instead of merely submitting an asynchronous analysis.

### What the analysis provides

- **Reliability analysis:** identifies code patterns that may cause bugs or unexpected behavior.
- **Security analysis:** identifies security-related code issues and potential vulnerabilities.
- **Maintainability analysis:** evaluates maintainability issues and code smells.
- **Coverage reporting:** displays test coverage when a supported coverage report is generated and supplied to SonarQube.
- **Quality Gate:** evaluates configured quality conditions and reports whether the analysis passes.

### Captured analysis result

The supplied SonarQube Cloud screenshot shows:

| Metric | Captured result |
|---|---:|
| Quality Gate | Passed |
| Security rating | A |
| Reliability rating | A |
| Maintainability rating | A |
| Open Reliability issues | 1 |
| Coverage | 0.0% |
| Duplications | 0.0% |
| Dependency risks | 1 |

A passed Quality Gate does not mean that the project has no issues. The captured analysis still reports one open Reliability issue and 0.0% coverage. Coverage is not yet being reported to SonarQube in this pipeline.

**SonarQube project overview and Quality Gate**

![SonarQube Cloud — project overview](docs/images/sonarqube-overview.png)

**SonarQube issue list**

![SonarQube Cloud — issue list](docs/images/sonarqube-issues.png)

**SonarQube Reliability issue detail**

![SonarQube Cloud — Reliability issue detail](docs/images/sonarqube-reliability-issue.png)

The captured issue detail identifies a regular-expression performance concern in `frontend/src/services/taskApi.js`: the expression may cause super-linear runtime due to backtracking. It is classified as a Medium Reliability impact in the supplied screenshot. This finding should be reviewed and addressed in the application code.

## Trivy — Security Scanning

Trivy is used at two different points in the pipeline. These scans have different targets and should not be treated as duplicates.

### 1. Filesystem scan

The filesystem scan runs in the test job against the checked-out repository:

```yaml
- name: Trivy Filesystem Scan
  uses: aquasecurity/trivy-action@v0.36.0
  with:
    scan-type: fs
    scan-ref: .
    scanners: vuln,misconfig,secret
    severity: HIGH,CRITICAL
    ignore-unfixed: true
    format: table
    exit-code: '0'
```

It evaluates three scanner categories:

- **Vulnerability (`vuln`):** checks dependency and package metadata for known security vulnerabilities.
- **Misconfiguration (`misconfig`):** checks supported configuration files, including Dockerfiles, for insecure or missing configuration practices.
- **Secret (`secret`):** searches the repository for exposed credentials, tokens, and other sensitive values.

The supplied filesystem scan output reports:

| Target | Result shown in captured scan |
|---|---|
| `frontend/package-lock.json` | 0 vulnerabilities |
| root `package-lock.json` | 0 vulnerabilities |
| root `Dockerfile` | 0 misconfigurations |
| `frontend/Dockerfile` | 1 HIGH misconfiguration |
| Secret scan | No secret finding shown in the captured summary |

The frontend Dockerfile finding is **DS-0002**: the Dockerfile does not specify a non-root `USER`. Trivy recommends defining a non-root user so the container process does not run as root by default.

### 2. Container image scan

The image scan runs after the build-and-push job. It scans the actual images published to GHCR rather than only scanning the source repository.

The workflow scans:

- `ghcr.io/jayyidjidan/taskflow-backend:sha-${github.sha}`
- `ghcr.io/jayyidjidan/taskflow-frontend:sha-${github.sha}`

Both scans use the vulnerability scanner, HIGH and CRITICAL severity filters, and `ignore-unfixed: true`.

The captured backend image scan reported **7 HIGH and 0 CRITICAL** findings in Alpine OS packages, plus Node.js package findings. The captured output also showed a Node.js package section with **30 findings (29 HIGH, 1 CRITICAL)**. These are scanner-reported findings and should not be interpreted as 37 distinct CVEs without reviewing the individual records.

The captured image scan includes findings associated with Alpine packages such as BusyBox and OpenSSL. The exact results can change as base images, installed packages, and vulnerability databases are updated.

**Trivy container image scan output**

![Trivy — Docker image vulnerability scan](docs/images/trivy-image-scan.png)

### Why the pipeline currently uses `exit-code: '0'`

The Trivy steps currently use `exit-code: '0'`. This allows the workflow to finish and publish the scan report even when findings are present. It is a baseline/reporting configuration, not a claim that the images are vulnerability-free and not a strict security gate.

After reviewing and remediating the outstanding findings, the pipeline can be hardened by changing the exit code to a non-zero value for selected severities. This will make those findings fail the relevant CI job and block dependent stages.

## Container Images

Images are published to GitHub Container Registry:

- Backend: [taskflow-backend on GHCR](https://github.com/jayyidjidan?tab=packages&repo_name=taskflow)
- Frontend: [taskflow-frontend on GHCR](https://github.com/jayyidjidan?tab=packages&repo_name=taskflow)

Images use immutable commit-specific tags:

```text
sha-<full-github-commit-sha>
```

The image tag used by the current production manifests when this README was prepared:

```text
sha-d76dd1f9c9dd7555430af055c50aca4c8f4f190b
```

## Kubernetes Production Deployment

TaskFlow runs on a self-managed K3s Kubernetes cluster hosted on Ubuntu 24.04 LTS.

| Resource | Configuration |
|---|---|
| Namespace | `taskflow` |
| Backend Deployment | `taskflow-backend` |
| Frontend Deployment | `taskflow-frontend` |
| Backend Service | `taskflow-backend`, ClusterIP port 3000 |
| Backend service alias | `backend`, ClusterIP port 3000 |
| Frontend Service | `taskflow-frontend`, ClusterIP port 80 |
| Ingress | `taskflow-ingress` |
| Ingress host | `taskflowjyd.my.id` |

Both Deployments currently use one replica. The backend health endpoint and frontend root route are used for readiness and liveness probes. CPU and memory requests and limits are configured for both workloads.

### Public traffic and HTTPS

1. The public domain `taskflowjyd.my.id` resolves to the VPS.
2. Host NGINX accepts HTTP and HTTPS traffic on ports 80 and 443.
3. Host NGINX forwards requests to the NGINX Ingress Controller NodePort.
4. The Kubernetes Ingress sends `/` to the frontend Service and `/api` to the backend Service.
5. HTTPS is configured with Let's Encrypt through Certbot.

Live application: [https://taskflowjyd.my.id](https://taskflowjyd.my.id)

## Argo CD — GitOps Continuous Delivery

Argo CD manages the TaskFlow Kubernetes resources using the separate [`taskflow-gitops` repository](https://github.com/jayyidjidan/taskflow-gitops). The repository contains the Kubernetes Deployment, Service, and Ingress manifests.

### Application configuration

| Setting | Value |
|---|---|
| Argo CD Application | `taskflow-production` |
| Project | `default` |
| Source repository | `https://github.com/jayyidjidan/taskflow-gitops.git` |
| Target revision | `main` |
| Manifest path | `.` |
| Destination cluster | `https://kubernetes.default.svc` |
| Destination namespace | `taskflow` |
| Sync policy | Automated |
| Prune | Enabled |
| Self-heal | Enabled |

### How reconciliation works

1. Kubernetes desired state is committed to the GitOps repository.
2. Argo CD detects repository changes and compares the desired manifests with live Kubernetes resources.
3. Automated Sync applies the changed manifests to the cluster.
4. Prune removes resources that are removed from Git, according to the Application sync policy.
5. Self-heal detects supported live-state drift and reapplies the desired state from Git.
6. Argo CD reports synchronization and application health in the Application view.

The Application reached **Synced** and **Healthy** after the manifests were synchronized and the custom Ingress health check was configured.

### Custom Ingress health check

This K3s environment uses the NGINX Ingress Controller through a NodePort, behind the host-level NGINX reverse proxy. It does not publish a Kubernetes LoadBalancer address in the Ingress status field. Argo CD's default Ingress health assessment therefore continued to show Progressing even though the public route was working.

A custom Argo CD Lua health check was added for the TaskFlow hostname `taskflowjyd.my.id`. It reports this specific Ingress as Healthy for the NodePort/reverse-proxy topology. Other Ingress resources retain a load-balancer-address-based health evaluation. The custom health check changes Argo CD's health assessment; it does not replace external HTTP, TLS, or application health tests.

### Argo CD evidence

**Application overview — Synced and Healthy**

![Argo CD — TaskFlow Application overview](docs/images/argocd-application-overview.png)

**Application resource tree — Services, Deployments, ReplicaSets, Pods, and Ingress**

![Argo CD — TaskFlow resource tree](docs/images/argocd-resource-tree.png)

The resource tree screenshot shows the TaskFlow Application and its managed Kubernetes resources. The captured Application state reports Healthy and Synced, with the backend and frontend Pods running.

## Known Findings and Improvement Plan

The screenshots and scan outputs represent a captured baseline. They are useful evidence of the tools running, but they also show work that remains:

1. **Frontend container user:** address Trivy DS-0002 by configuring a dedicated non-root runtime user in the frontend image, while ensuring NGINX can read its files and bind to the configured port.
2. **Base image and OS packages:** review the Alpine package findings and update to patched base-image/package versions where compatible.
3. **Node.js package findings:** inspect the individual Trivy records, identify the affected transitive package and dependency path, and update or replace the affected dependency as appropriate.
4. **Regex performance:** simplify or constrain the regular expression identified by SonarQube in `frontend/src/services/taskApi.js`, then add tests for relevant URL/path cases.
5. **Coverage reporting:** generate a supported test coverage report and configure SonarQube to ingest it.
6. **Enforce security gates:** after baseline findings are reviewed, change Trivy's `exit-code` to fail the pipeline for the agreed severity threshold.
7. **Data persistence:** replace the current in-memory task repository with persistent storage before treating the application as a durable production service.

## Current Limitations

- The backend currently uses an **in-memory repository**. Tasks are not persisted across backend container restarts or rescheduling.
- The production Deployments currently use one replica each.
- Trivy findings are reported but do not currently fail the workflow because `exit-code: '0'` is configured.
- The captured SonarQube coverage is 0.0%; coverage report ingestion has not yet been configured.
- This implementation documents a production deployment; it does not currently include a separate staging environment.

---

## Screenshot files to add

Create the directory `docs/images/` and add the seven supplied screenshots with these exact filenames. The Markdown image references above are already placed beside the relevant explanations, so GitHub will render each screenshot in its own section after the image files are committed.

| Supplied screenshot | Save as |
|---|---|
| Argo CD Application overview (Synced / Healthy) | `docs/images/argocd-application-overview.png` |
| Argo CD Application resource tree and Deployment details | `docs/images/argocd-resource-tree.png` |
| GitHub Actions Trivy filesystem scan | `docs/images/trivy-filesystem-scan.png` |
| GitHub Actions Trivy Docker image scan | `docs/images/trivy-image-scan.png` |
| SonarQube issue detail (regex performance) | `docs/images/sonarqube-reliability-issue.png` |
| SonarQube issues list | `docs/images/sonarqube-issues.png` |
| SonarQube project overview and Quality Gate | `docs/images/sonarqube-overview.png` |
