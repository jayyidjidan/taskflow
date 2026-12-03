/**
 * In-memory task repository with defensive copies to isolate stored records.
 * Structured behind a repository contract so database persistence can replace it later.
 */
class TaskRepository {
  constructor() {
    this.tasks = new Map();
  }

  /**
   * @returns {Array<object>}
   */
  findAll() {
    return Array.from(this.tasks.values(), (task) => ({ ...task }));
  }

  /**
   * @param {string} id
   * @returns {object|null}
   */
  findById(id) {
    const task = this.tasks.get(id);
    return task ? { ...task } : null;
  }

  /**
   * @param {object} task
   * @returns {object}
   */
  create(task) {
    const record = { ...task };
    this.tasks.set(record.id, record);
    return { ...record };
  }

  /**
   * @param {string} id
   * @param {{ title?: string, description?: string, status?: string }} updates
   * @returns {object|null}
   */
  update(id, updates) {
    const existing = this.tasks.get(id);
    if (!existing) {
      return null;
    }

    const updated = {
      ...existing,
      ...(updates.title !== undefined ? { title: updates.title } : {}),
      ...(updates.description !== undefined ? { description: updates.description } : {}),
      ...(updates.status !== undefined ? { status: updates.status } : {})
    };

    this.tasks.set(id, updated);
    return { ...updated };
  }

  /**
   * @param {string} id
   * @returns {boolean}
   */
  delete(id) {
    return this.tasks.delete(id);
  }

  clear() {
    this.tasks.clear();
  }
}

function createTaskRepository() {
  return new TaskRepository();
}

module.exports = {
  TaskRepository,
  createTaskRepository
};
