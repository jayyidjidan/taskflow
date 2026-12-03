const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  VALID_STATUSES,
  validateCreateTask,
  validateUpdateTask
} = require('../../src/validators/task.validator');

describe('Task Validator', () => {
  describe('validateCreateTask', () => {
    it('accepts a valid task payload and trims the title', () => {
      const result = validateCreateTask({
        title: '  Learn Kubernetes  ',
        description: 'Study Kubernetes fundamentals',
        status: 'in_progress'
      });

      assert.deepEqual(result, {
        title: 'Learn Kubernetes',
        description: 'Study Kubernetes fundamentals',
        status: 'in_progress'
      });
    });

    it('defaults description to empty string and status to pending when omitted', () => {
      const result = validateCreateTask({
        title: 'Write unit tests'
      });

      assert.deepEqual(result, {
        title: 'Write unit tests',
        description: '',
        status: 'pending'
      });
    });

    it('accepts every supported task status', () => {
      for (const status of VALID_STATUSES) {
        const result = validateCreateTask({
          title: 'Status check',
          status
        });
        assert.equal(result.status, status);
      }
    });

    it('rejects missing, non-string, or empty task titles', () => {
      assert.throws(
        () => validateCreateTask({ description: 'Missing title' }),
        { statusCode: 400, message: 'Title is required' }
      );

      assert.throws(
        () => validateCreateTask({ title: null }),
        { statusCode: 400, message: 'Title is required' }
      );

      assert.throws(
        () => validateCreateTask({ title: 123 }),
        { statusCode: 400, message: 'Title must be a string' }
      );

      assert.throws(
        () => validateCreateTask({ title: '   ' }),
        { statusCode: 400, message: 'Title cannot be empty' }
      );
    });

    it('rejects unsupported task statuses', () => {
      assert.throws(
        () => validateCreateTask({ title: 'Valid title', status: 'archived' }),
        {
          statusCode: 400,
          message: 'Invalid status. Allowed values: pending, in_progress, completed'
        }
      );

      assert.throws(
        () => validateCreateTask({ title: 'Valid title', status: 42 }),
        {
          statusCode: 400,
          message: 'Invalid status. Allowed values: pending, in_progress, completed'
        }
      );
    });

    it('rejects non-string description and non-object payloads', () => {
      assert.throws(
        () => validateCreateTask({ title: 'Valid title', description: 999 }),
        { statusCode: 400, message: 'Description must be a string' }
      );

      assert.throws(
        () => validateCreateTask(null),
        { statusCode: 400, message: 'Request body must be a JSON object' }
      );

      assert.throws(
        () => validateCreateTask(['invalid']),
        { statusCode: 400, message: 'Request body must be a JSON object' }
      );
    });
  });

  describe('validateUpdateTask', () => {
    it('accepts partial updates for allowed fields', () => {
      const result = validateUpdateTask({
        title: '  Updated task  ',
        status: 'completed'
      });

      assert.deepEqual(result, {
        title: 'Updated task',
        status: 'completed'
      });
    });

    it('rejects attempts to modify id or createdAt', () => {
      assert.throws(
        () => validateUpdateTask({ id: 'custom-id', title: 'Updated' }),
        { statusCode: 400, message: 'id cannot be modified' }
      );

      assert.throws(
        () => validateUpdateTask({ createdAt: '2026-01-01T00:00:00.000Z' }),
        { statusCode: 400, message: 'createdAt cannot be modified' }
      );
    });

    it('rejects empty update payloads', () => {
      assert.throws(
        () => validateUpdateTask({}),
        {
          statusCode: 400,
          message: 'At least one updatable field (title, description, status) must be provided'
        }
      );
    });

    it('rejects empty title or invalid status on update', () => {
      assert.throws(
        () => validateUpdateTask({ title: '  ' }),
        { statusCode: 400, message: 'Title cannot be empty' }
      );

      assert.throws(
        () => validateUpdateTask({ status: 'done' }),
        {
          statusCode: 400,
          message: 'Invalid status. Allowed values: pending, in_progress, completed'
        }
      );
    });
  });
});
