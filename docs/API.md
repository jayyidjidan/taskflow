# TaskFlow API Reference

## Overview

TaskFlow API provides REST endpoints for creating, reading, updating, and deleting tasks. The current release stores tasks in memory and exposes JSON responses for all operations except `DELETE /api/tasks/:id`, which returns `204 No Content`.

## Base URL

```text
http://localhost:3000
```

Replace `3000` with your configured `PORT` environment variable if different.

## Task Resource Schema

| Field | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | string | Auto-generated UUID v4, immutable | Unique task identifier |
| `title` | string | Required, non-empty after trimming | Short task title |
| `description` | string | Optional, defaults to `""` | Additional details about the task |
| `status` | string | One of `pending`, `in_progress`, `completed`; defaults to `pending` | Current workflow state |
| `createdAt` | string | Auto-generated ISO 8601 timestamp, immutable | Creation timestamp in UTC |

## Error Response Format

All `4xx` and `5xx` responses return a consistent JSON object:

```json
{
  "success": false,
  "message": "Task not found"
}
```

Unexpected server errors (`500`) return `"Internal server error"` when `NODE_ENV=production` without exposing stack traces.

---

## Endpoints

### 1. Health Check

Check whether the API process is running.

- **Method:** `GET`
- **Path:** `/health`
- **Parameters:** None
- **Request body:** None

#### Success Response (`200 OK`)

```json
{
  "status": "ok",
  "service": "taskflow-api",
  "timestamp": "2026-12-03T07:15:00.000Z"
}
```

---

### 2. Get All Tasks

Retrieve every task currently stored in memory, ordered by creation sequence.

- **Method:** `GET`
- **Path:** `/api/tasks`
- **Parameters:** None
- **Request body:** None

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "data": [
    {
      "id": "8e3b7e4c-72a9-4a51-9f30-7c4d3e9f1b20",
      "title": "Learn Docker",
      "description": "Understand Docker fundamentals",
      "status": "pending",
      "createdAt": "2026-12-03T07:15:00.000Z"
    }
  ]
}
```

---

### 3. Get Task by ID

Retrieve a single task by its UUID.

- **Method:** `GET`
- **Path:** `/api/tasks/:id`
- **Path parameters:**
  - `id` (string, required): Task UUID

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "id": "8e3b7e4c-72a9-4a51-9f30-7c4d3e9f1b20",
    "title": "Learn Docker",
    "description": "Understand Docker fundamentals",
    "status": "pending",
    "createdAt": "2026-12-03T07:15:00.000Z"
  }
}
```

#### Error Responses

- `404 Not Found`:

```json
{
  "success": false,
  "message": "Task not found"
}
```

---

### 4. Create Task

Create a new task. The server generates `id` and `createdAt` automatically.

- **Method:** `POST`
- **Path:** `/api/tasks`
- **Headers:** `Content-Type: application/json`

#### Request Body

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `title` | string | Yes | Must be a non-empty string |
| `description` | string | No | Must be a string when provided; defaults to `""` |
| `status` | string | No | Must be `pending`, `in_progress`, or `completed`; defaults to `pending` |

Example request:

```json
{
  "title": "Learn Kubernetes",
  "description": "Study Kubernetes fundamentals",
  "status": "pending"
}
```

#### Success Response (`201 Created`)

```json
{
  "success": true,
  "data": {
    "id": "4b9f2c10-91e4-4d89-8f12-2a1d6c5e8a34",
    "title": "Learn Kubernetes",
    "description": "Study Kubernetes fundamentals",
    "status": "pending",
    "createdAt": "2026-12-03T07:16:00.000Z"
  }
}
```

#### Validation Error Responses (`400 Bad Request`)

- Missing `title`:

```json
{
  "success": false,
  "message": "Title is required"
}
```

- Blank `title`:

```json
{
  "success": false,
  "message": "Title cannot be empty"
}
```

- Non-string `title` or `description`:

```json
{
  "success": false,
  "message": "Title must be a string"
}
```

- Unsupported `status`:

```json
{
  "success": false,
  "message": "Invalid status. Allowed values: pending, in_progress, completed"
}
```

- Malformed JSON body:

```json
{
  "success": false,
  "message": "Invalid JSON payload"
}
```

---

### 5. Update Task

Update `title`, `description`, or `status` for an existing task. Modifying `id` or `createdAt` is rejected.

- **Method:** `PATCH`
- **Path:** `/api/tasks/:id`
- **Headers:** `Content-Type: application/json`
- **Path parameters:**
  - `id` (string, required): Task UUID

#### Request Body

Provide at least one of the following fields:

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | Must be a non-empty string |
| `description` | string | Must be a string |
| `status` | string | Must be `pending`, `in_progress`, or `completed` |

Example request:

```json
{
  "status": "in_progress"
}
```

#### Success Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "id": "4b9f2c10-91e4-4d89-8f12-2a1d6c5e8a34",
    "title": "Learn Kubernetes",
    "description": "Study Kubernetes fundamentals",
    "status": "in_progress",
    "createdAt": "2026-12-03T07:16:00.000Z"
  }
}
```

#### Error Responses

- `400 Bad Request` when attempting to change `id` or `createdAt`:

```json
{
  "success": false,
  "message": "id cannot be modified"
}
```

- `400 Bad Request` when no updatable fields are supplied:

```json
{
  "success": false,
  "message": "At least one updatable field (title, description, status) must be provided"
}
```

- `400 Bad Request` for invalid `title`, `description`, `status`, or malformed JSON.
- `404 Not Found` when the task does not exist:

```json
{
  "success": false,
  "message": "Task not found"
}
```

---

### 6. Delete Task

Delete a task by its ID.

- **Method:** `DELETE`
- **Path:** `/api/tasks/:id`
- **Path parameters:**
  - `id` (string, required): Task UUID

#### Success Response (`204 No Content`)

Returns an empty response body.

#### Error Responses

- `404 Not Found`:

```json
{
  "success": false,
  "message": "Task not found"
}
```

---

### 7. Unknown Endpoints

Any unmatched route returns `404 Not Found`:

```json
{
  "success": false,
  "message": "Route GET /api/unknown not found"
}
```
