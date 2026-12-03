const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { validate: isUuid } = require('uuid');
const { createTaskRepository } = require('../../src/repositories/task.repository');
const { createTaskService } = require('../../src/services/task.service');

describe('Task Service', () => {
  let taskRepository;
  let taskService;

  beforeEach(() => {
    taskRepository = createTaskRepository();
    taskService = createTaskService(taskRepository);
  });

  it('creates a task with a generated UUID and ISO 8601 timestamp', () => {
    const created = taskService.createTask({
      title: 'Learn Docker',
      description: 'Understand Docker fundamentals',
      status: 'pending'
    });

    assert.equal(isUuid(created.id), true);
    assert.equal(created.title, 'Learn Docker');
    assert.equal(created.description, 'Understand Docker fundamentals');
    assert.equal(created.status, 'pending');
    assert.equal(Number.isNaN(Date.parse(created.createdAt)), false);
    assert.equal(new Date(created.createdAt).toISOString(), created.createdAt);
  });

  it('lists all tasks and retrieves a task by id', () => {
    const first = taskService.createTask({ title: 'Task one' });
    const second = taskService.createTask({
      title: 'Task two',
      status: 'in_progress'
    });

    const all = taskService.getAllTasks();
    assert.equal(all.length, 2);
    assert.deepEqual(all, [first, second]);

    const found = taskService.getTaskById(first.id);
    assert.deepEqual(found, first);
  });

  it('updates task fields while preserving id and createdAt', () => {
    const created = taskService.createTask({
      title: 'Initial title',
      description: 'Initial description',
      status: 'pending'
    });

    const updated = taskService.updateTask(created.id, {
      title: 'Updated title',
      description: 'Updated description',
      status: 'completed'
    });

    assert.equal(updated.id, created.id);
    assert.equal(updated.createdAt, created.createdAt);
    assert.equal(updated.title, 'Updated title');
    assert.equal(updated.description, 'Updated description');
    assert.equal(updated.status, 'completed');
  });

  it('throws 404 when updating or fetching a nonexistent task', () => {
    assert.throws(
      () => taskService.getTaskById('missing-id'),
      { statusCode: 404, message: 'Task not found' }
    );

    assert.throws(
      () => taskService.updateTask('missing-id', { title: 'Updated' }),
      { statusCode: 404, message: 'Task not found' }
    );
  });

  it('deletes an existing task and throws 404 for a nonexistent task', () => {
    const created = taskService.createTask({ title: 'Task to delete' });

    taskService.deleteTask(created.id);

    assert.equal(taskService.getAllTasks().length, 0);
    assert.throws(
      () => taskService.getTaskById(created.id),
      { statusCode: 404, message: 'Task not found' }
    );
    assert.throws(
      () => taskService.deleteTask(created.id),
      { statusCode: 404, message: 'Task not found' }
    );
  });
});
