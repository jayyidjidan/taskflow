const express = require('express');

/**
 * Registers REST endpoints for tasks.
 * @param {ReturnType<import('../controllers/task.controller').createTaskController>} taskController
 */
function createTaskRoutes(taskController) {
  const router = express.Router();

  router.get('/', taskController.getAllTasks);
  router.get('/:id', taskController.getTaskById);
  router.post('/', taskController.createTask);
  router.patch('/:id', taskController.updateTask);
  router.delete('/:id', taskController.deleteTask);

  return router;
}

module.exports = {
  createTaskRoutes
};
