import express from 'express';
import cors from 'cors';
import { createApiRouter } from './services/routes/api.js';
import { errorHandler } from './middlewares/error-handler.js';

export function createApp({ database, currentUserName = 'Ana Lara' }) {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use('/api', createApiRouter({ database, currentUserName }));

  app.use((request, response) => {
    response.status(404).json({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'Rota não encontrada.',
      },
    });
  });

  app.use(errorHandler);

  return app;
}