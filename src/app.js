const express = require('express');
const { createTaskRepository } = require('./repositories/task.repository');
const { createTaskService } = require('./services/task.service');
const { createTaskController } = require('./controllers/task.controller');
const { createTaskRoutes } = require('./routes/task.routes');
const notFoundMiddleware = require('./middleware/not-found.middleware');
const { errorMiddleware } = require('./middleware/error.middleware');

/**
 * Builds and configures an isolated Express application instance.
 * Accepts an optional repository to simplify testing and future storage swaps.
 */
function createApp({ taskRepository = createTaskRepository() } = {}) {
  const app = express();
  const allowedOrigin = process.env.CORS_ORIGIN || '*';

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      return res.status(204).send();
    }

    return next();
  });
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'taskflow-api',
      timestamp: new Date().toISOString()
    });
  });

  const taskService = createTaskService(taskRepository);
  const taskController = createTaskController(taskService);
  const taskRoutes = createTaskRoutes(taskController);

  app.use('/api/tasks', taskRoutes);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}

const app = createApp();
app.createApp = createApp;

module.exports = app;
