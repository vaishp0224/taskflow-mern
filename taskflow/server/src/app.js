import express from 'express';
import cors from 'cors';
import Task from './models/Task.js';
import { createTaskRouter } from './routes/tasks.js';
import { HttpError } from './services/taskValidation.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

export function createApp({ model = Task, origin = 'http://localhost:5173' } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin }));
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/tasks', createTaskRouter(model));
  app.use('/api', (req, res, next) => next(new HttpError(404, 'API endpoint not found.')));
  const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));
    app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use((req, res, next) => next(new HttpError(404, 'Page not found.')));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body too large.' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });
  return app;
}
