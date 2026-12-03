const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { validate: isUuid } = require('uuid');
const { createApp } = require('../../src/app');
const { createTaskRepository } = require('../../src/repositories/task.repository');

describe('TaskFlow API Integration', () => {
  let app;

  beforeEach(() => {
    app = createApp();
  });

  describe('GET /health', () => {
    it('returns service health status and ISO 8601 timestamp', async () => {
      const response = await request(app).get('/health');

      assert.equal(response.status, 200);
      assert.equal(response.body.status, 'ok');
      assert.equal(response.body.service, 'taskflow-api');
      assert.equal(
        new Date(response.body.timestamp).toISOString(),
        response.body.timestamp
      );
    });
  });

  describe('GET /api/tasks', () => {
    it('returns an empty list initially and lists created tasks', async () => {
      const emptyResponse = await request(app).get('/api/tasks');
      assert.equal(emptyResponse.status, 200);
      assert.deepEqual(emptyResponse.body, {
        success: true,
        data: []
      });

      const firstCreate = await request(app)
        .post('/api/tasks')
        .send({ title: 'First task', status: 'pending' });
      const secondCreate = await request(app)
        .post('/api/tasks')
        .send({ title: 'Second task', status: 'in_progress' });

      const listResponse = await request(app).get('/api/tasks');
      assert.equal(listResponse.status, 200);
      assert.equal(listResponse.body.success, true);
      assert.equal(listResponse.body.data.length, 2);
      assert.deepEqual(listResponse.body.data, [
        firstCreate.body.data,
        secondCreate.body.data
      ]);
    });
  });

  describe('POST /api/tasks', () => {
    it('creates a task and returns HTTP 201', async () => {
      const payload = {
        title: 'Learn Kubernetes',
        description: 'Study Kubernetes fundamentals',
        status: 'pending'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(payload);

      assert.equal(response.status, 201);
      assert.equal(response.body.success, true);
      assert.equal(isUuid(response.body.data.id), true);
      assert.equal(response.body.data.title, payload.title);
      assert.equal(response.body.data.description, payload.description);
      assert.equal(response.body.data.status, payload.status);
      assert.equal(
        new Date(response.body.data.createdAt).toISOString(),
        response.body.data.createdAt
      );
    });

    it('returns HTTP 400 for invalid payloads and malformed JSON', async () => {
      const missingTitle = await request(app)
        .post('/api/tasks')
        .send({ description: 'No title' });
      assert.equal(missingTitle.status, 400);
      assert.deepEqual(missingTitle.body, {
        success: false,
        message: 'Title is required'
      });

      const emptyTitle = await request(app)
        .post('/api/tasks')
        .send({ title: '   ' });
      assert.equal(emptyTitle.status, 400);
      assert.deepEqual(emptyTitle.body, {
        success: false,
        message: 'Title cannot be empty'
      });

      const invalidStatus = await request(app)
        .post('/api/tasks')
        .send({ title: 'Valid title', status: 'unknown' });
      assert.equal(invalidStatus.status, 400);
      assert.deepEqual(invalidStatus.body, {
        success: false,
        message: 'Invalid status. Allowed values: pending, in_progress, completed'
      });

      const malformedJson = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'application/json')
        .send('{"title": ');
      assert.equal(malformedJson.status, 400);
      assert.deepEqual(malformedJson.body, {
        success: false,
        message: 'Invalid JSON payload'
      });
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('returns task details when found and HTTP 404 when missing', async () => {
      const created = await request(app)
        .post('/api/tasks')
        .send({ title: 'Inspect task details', description: 'Details check' });

      const found = await request(app).get(`/api/tasks/${created.body.data.id}`);
      assert.equal(found.status, 200);
      assert.deepEqual(found.body, {
        success: true,
        data: created.body.data
      });

      const missing = await request(app).get('/api/tasks/nonexistent-id');
      assert.equal(missing.status, 404);
      assert.deepEqual(missing.body, {
        success: false,
        message: 'Task not found'
      });
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('updates allowed fields and rejects modifying id or createdAt', async () => {
      const created = await request(app)
        .post('/api/tasks')
        .send({
          title: 'Original title',
          description: 'Original description',
          status: 'pending'
        });

      const taskId = created.body.data.id;

      const updated = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({
          title: 'Updated title',
          status: 'completed'
        });

      assert.equal(updated.status, 200);
      assert.equal(updated.body.success, true);
      assert.equal(updated.body.data.id, taskId);
      assert.equal(updated.body.data.createdAt, created.body.data.createdAt);
      assert.equal(updated.body.data.title, 'Updated title');
      assert.equal(updated.body.data.description, 'Original description');
      assert.equal(updated.body.data.status, 'completed');

      const modifyId = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ id: 'new-id' });
      assert.equal(modifyId.status, 400);
      assert.deepEqual(modifyId.body, {
        success: false,
        message: 'id cannot be modified'
      });

      const modifyCreatedAt = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ createdAt: '2026-01-01T00:00:00.000Z' });
      assert.equal(modifyCreatedAt.status, 400);
      assert.deepEqual(modifyCreatedAt.body, {
        success: false,
        message: 'createdAt cannot be modified'
      });
    });

    it('returns HTTP 404 when updating a nonexistent task', async () => {
      const response = await request(app)
        .patch('/api/tasks/nonexistent-id')
        .send({ title: 'Updated title' });

      assert.equal(response.status, 404);
      assert.deepEqual(response.body, {
        success: false,
        message: 'Task not found'
      });
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes an existing task with HTTP 204 and returns HTTP 404 afterward', async () => {
      const created = await request(app)
        .post('/api/tasks')
        .send({ title: 'Task to remove' });

      const taskId = created.body.data.id;

      const deleteResponse = await request(app).delete(`/api/tasks/${taskId}`);
      assert.equal(deleteResponse.status, 204);
      assert.equal(deleteResponse.text, '');

      const getAfterDelete = await request(app).get(`/api/tasks/${taskId}`);
      assert.equal(getAfterDelete.status, 404);

      const deleteMissing = await request(app).delete(`/api/tasks/${taskId}`);
      assert.equal(deleteMissing.status, 404);
      assert.deepEqual(deleteMissing.body, {
        success: false,
        message: 'Task not found'
      });
    });
  });

  describe('Unknown endpoints and error safety', () => {
    it('returns HTTP 404 for unknown endpoints', async () => {
      const response = await request(app).get('/api/unknown');

      assert.equal(response.status, 404);
      assert.deepEqual(response.body, {
        success: false,
        message: 'Route GET /api/unknown not found'
      });
    });

    it('supports CORS preflight requests for frontend integration', async () => {
      const response = await request(app).options('/api/tasks');

      assert.equal(response.status, 204);
      assert.equal(response.headers['access-control-allow-origin'], '*');
      assert.match(response.headers['access-control-allow-methods'], /PATCH/);
      assert.match(response.headers['access-control-allow-methods'], /DELETE/);
    });

    it('hides internal error details and stack traces in production', async () => {
      const previousEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      try {
        const failingRepository = createTaskRepository();
        failingRepository.findAll = () => {
          throw new Error('Sensitive internal failure');
        };

        const prodApp = createApp({ taskRepository: failingRepository });
        const response = await request(prodApp).get('/api/tasks');

        assert.equal(response.status, 500);
        assert.deepEqual(response.body, {
          success: false,
          message: 'Internal server error'
        });
        assert.equal('stack' in response.body, false);
      } finally {
        process.env.NODE_ENV = previousEnv;
      }
    });
  });
});
