import express from 'express';
import mongoose from 'mongoose';
import { buildFilter, validateTask, HttpError } from '../services/taskValidation.js';

const wrap = fn => (req, res, next) => Promise.resolve().then(() => fn(req, res)).catch(next);
export function createTaskRouter(Task) {
  const router = express.Router();
  router.get('/', wrap(async (req, res) => {
    const tasks = await Task.find(buildFilter(req.query)).sort({ createdAt: -1 }).lean();
    res.json(tasks);
  }));
  router.post('/', wrap(async (req, res) => {
    const task = await Task.create(validateTask(req.body));
    res.status(201).json(task);
  }));
  router.param('id', (req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) return next(new HttpError(400, 'Invalid task ID.'));
    next();
  });
  router.patch('/:id', wrap(async (req, res) => {
    const task = await Task.findByIdAndUpdate(req.params.id, { $set: validateTask(req.body, true) }, { new: true, runValidators: true });
    if (!task) throw new HttpError(404, 'Task not found.');
    res.json(task);
  }));
  router.delete('/:id', wrap(async (req, res) => {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) throw new HttpError(404, 'Task not found.');
    res.status(204).end();
  }));
  return router;
}
