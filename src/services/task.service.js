const { v4: uuidv4 } = require('uuid');
const { AppError } = require('../middleware/error.middleware');
const {
  validateCreateTask,
  validateUpdateTask
} = require('../validators/task.validator');

/**
 * Creates the task service layer containing business logic and validation orchestration.
 * @param {import('../repositories/task.repository').TaskRepository} taskRepository
 */
function createTaskService(taskRepository) {
  return {
    getAllTasks() {
      return taskRepository.findAll();
    },

    getTaskById(id) {
      const task = taskRepository.findById(id);
      if (!task) {
        throw new AppError(404, 'Task not found');
      }
      return task;
    },

    createTask(payload) {
      const validated = validateCreateTask(payload);
      const newTask = {
        id: uuidv4(),
        title: validated.title,
        description: validated.description,
        status: validated.status,
        createdAt: new Date().toISOString()
      };

      return taskRepository.create(newTask);
    },

    updateTask(id, payload) {
      const updates = validateUpdateTask(payload);
      const updated = taskRepository.update(id, updates);

      if (!updated) {
        throw new AppError(404, 'Task not found');
      }

      return updated;
    },

    deleteTask(id) {
      const deleted = taskRepository.delete(id);
      if (!deleted) {
        throw new AppError(404, 'Task not found');
      }
    }
  };
}

module.exports = {
  createTaskService
};
