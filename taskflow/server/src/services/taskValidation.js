export const STATUSES = ['pending', 'in-progress', 'completed'];
export const PRIORITIES = ['low', 'medium', 'high'];

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function validateTask(input, partial = false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Request body must be an object.');
  }
  const data = {};
  const has = key => Object.hasOwn(input, key);
  if (!partial || has('title')) {
    if (typeof input.title !== 'string' || !input.title.trim() || input.title.trim().length > 120)
      throw new HttpError(400, 'Title must contain 1–120 characters.');
    data.title = input.title.trim();
  }
  if (has('description')) {
    if (typeof input.description !== 'string' || input.description.length > 1000)
      throw new HttpError(400, 'Description must be 1,000 characters or fewer.');
    data.description = input.description.trim();
  }
  for (const [key, allowed] of [['status', STATUSES], ['priority', PRIORITIES]]) {
    if (has(key)) {
      if (!allowed.includes(input[key])) throw new HttpError(400, 'Invalid ' + key + '.');
      data[key] = input[key];
    }
  }
  if (has('dueDate')) {
    const date = input.dueDate;
    if (date === null || date === '') data.dueDate = null;
    else {
      if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date))
        throw new HttpError(400, 'Due date must use YYYY-MM-DD.');
      const parsed = new Date(date + 'T00:00:00Z');
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date)
        throw new HttpError(400, 'Due date must be a valid calendar date.');
      data.dueDate = date;
    }
  }
  if (partial && !Object.keys(data).length) throw new HttpError(400, 'Provide at least one task field.');
  return data;
}

export function buildFilter(query) {
  const filter = {};
  for (const [key, choices] of [['status', STATUSES], ['priority', PRIORITIES]]) {
    if (query[key] !== undefined && query[key] !== '') {
      if (!choices.includes(query[key])) throw new HttpError(400, 'Invalid ' + key + ' filter.');
      filter[key] = query[key];
    }
  }
  if (query.q !== undefined) {
    if (typeof query.q !== 'string' || query.q.length > 120)
      throw new HttpError(400, 'Search must be a string of at most 120 characters.');
    const q = query.q.trim();
    if (q) {
      const escaped = [...q].map(c => '\\^$.*+?()[]{}|'.includes(c) ? '\\' + c : c).join('');
      filter.$or = [{ title: { $regex: escaped, $options: 'i' } }, { description: { $regex: escaped, $options: 'i' } }];
    }
  }
  return filter;
}
