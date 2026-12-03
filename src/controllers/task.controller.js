/**
 * Creates HTTP controller handlers for task endpoints.
 * @param {ReturnType<import('../services/task.service').createTaskService>} taskService
 */
function createTaskController(taskService) {
  return {
    getAllTasks(_req, res) {
      const tasks = taskService.getAllTasks();
      res.status(200).json({
        success: true,
        data: tasks
      });
    },

    getTaskById(req, res) {
      const task = taskService.getTaskById(req.params.id);
      res.status(200).json({
        success: true,
        data: task
      });
    },

    createTask(req, res) {
      const task = taskService.createTask(req.body);
      res.status(201).json({
        success: true,
        data: task
      });
    },

    updateTask(req, res) {
      const task = taskService.updateTask(req.params.id, req.body);
      res.status(200).json({
        success: true,
        data: task
      });
    },

    deleteTask(req, res) {
      taskService.deleteTask(req.params.id);
      res.status(204).send();
    }
  };
}

module.exports = {
  createTaskController
};
