# TaskFlow API

TaskFlow API is a RESTful backend service for creating, listing, updating, and deleting tasks. It uses Express.js with CommonJS modules, input validation, centralized error handling, and an in-memory repository structured for future database integration.

## Technology Stack

- Node.js 22.x (`>=22.0.0`)
- Express.js `^5.3.0`
- JavaScript (CommonJS)
- `uuid` `^11.1.1`
- Node.js built-in test runner (`node --test`)
- `supertest` `^7.3.2` (dev dependency)

## Project Structure

```text
taskflow/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── routes/
│   │   └── task.routes.js
│   ├── controllers/
│   │   └── task.controller.js
│   ├── services/
│   │   └── task.service.js
│   ├── repositories/
│   │   └── task.repository.js
│   ├── validators/
│   │   └── task.validator.js
│   └── middleware/
│       ├── error.middleware.js
│       └── not-found.middleware.js
├── tests/
│   ├── unit/
│   │   ├── task.service.test.js
│   │   └── task.validator.test.js
│   └── integration/
│       └── task.api.test.js
├── docs/
│   └── API.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation

1. Ensure Node.js 22.x is installed:

   ```bash
   node -v
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

## Environment Configuration

Copy `.env.example` to `.env` if you want to customize runtime variables:

```env
PORT=3000
NODE_ENV=development
```

- `PORT`: TCP port the HTTP server binds to (defaults to `3000`).
- `NODE_ENV`: Set to `production` to return a generic `"Internal server error"` message for `500` responses without exposing stack traces.

To load a `.env` file with Node.js 22 without extra packages:

```bash
node --env-file=.env src/server.js
```

## Running the Application

Start the server:

```bash
npm start
```

Start in watch mode during development:

```bash
npm run dev
```

Verify the server is running:

```bash
curl http://localhost:3000/health
```

## API Endpoint Summary

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/health` | Service health check | `200` |
| `GET` | `/api/tasks` | Retrieve all tasks | `200` |
| `GET` | `/api/tasks/:id` | Retrieve a single task by ID | `200` |
| `POST` | `/api/tasks` | Create a new task | `201` |
| `PATCH` | `/api/tasks/:id` | Update `title`, `description`, or `status` | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID | `204` |

See [docs/API.md](docs/API.md) for request schemas, response payloads, and validation error formats.

## Testing

Run all unit and integration tests:

```bash
npm test
```

Run only unit tests:

```bash
npm run test:unit
```

Run only integration tests:

```bash
npm run test:integration
```
