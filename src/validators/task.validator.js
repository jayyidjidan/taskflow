const { AppError } = require('../middleware/error.middleware');

const VALID_STATUSES = Object.freeze(['pending', 'in_progress', 'completed']);
const IMMUTABLE_FIELDS = ['id', 'createdAt'];
const UPDATABLE_FIELDS = ['title', 'description', 'status'];

function assertPlainObject(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError(400, 'Request body must be a JSON object');
  }
}

function validateTitle(title, { required }) {
  if (title === undefined || title === null) {
    if (required) {
      throw new AppError(400, 'Title is required');
    }
    return undefined;
  }

  if (typeof title !== 'string') {
    throw new AppError(400, 'Title must be a string');
  }

  const trimmed = title.trim();
  if (trimmed.length === 0) {
    throw new AppError(400, 'Title cannot be empty');
  }

  return trimmed;
}

function validateDescription(description) {
  if (description === undefined) {
    return undefined;
  }

  if (typeof description !== 'string') {
    throw new AppError(400, 'Description must be a string');
  }

  return description;
}

function validateStatus(status, { requiredDefault = false } = {}) {
  if (status === undefined) {
    return requiredDefault ? 'pending' : undefined;
  }

  if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    throw new AppError(
      400,
      `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}`
    );
  }

  return status;
}

/**
 * Validates and normalizes payload for creating a task.
 * @param {unknown} payload
 * @returns {{ title: string, description: string, status: string }}
 */
function validateCreateTask(payload) {
  assertPlainObject(payload);

  const title = validateTitle(payload.title, { required: true });
  const description = validateDescription(payload.description) ?? '';
  const status = validateStatus(payload.status, { requiredDefault: true });

  return {
    title,
    description,
    status
  };
}

/**
 * Validates and normalizes payload for partially updating a task.
 * Rejects immutable fields (id, createdAt) and empty update payloads.
 * @param {unknown} payload
 * @returns {{ title?: string, description?: string, status?: string }}
 */
function validateUpdateTask(payload) {
  assertPlainObject(payload);

  for (const field of IMMUTABLE_FIELDS) {
    if (Object.hasOwn(payload, field)) {
      throw new AppError(400, `${field} cannot be modified`);
    }
  }

  const updates = {};

  if (Object.hasOwn(payload, 'title') && payload.title !== undefined) {
    updates.title = validateTitle(payload.title, { required: true });
  }

  if (Object.hasOwn(payload, 'description') && payload.description !== undefined) {
    updates.description = validateDescription(payload.description);
  }

  if (Object.hasOwn(payload, 'status') && payload.status !== undefined) {
    updates.status = validateStatus(payload.status);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(
      400,
      `At least one updatable field (${UPDATABLE_FIELDS.join(', ')}) must be provided`
    );
  }

  return updates;
}

module.exports = {
  VALID_STATUSES,
  validateCreateTask,
  validateUpdateTask
};
