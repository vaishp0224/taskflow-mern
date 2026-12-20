// Test and screenshot fixture only. Production always uses the Mongoose model.
import { randomBytes } from 'node:crypto';
export function memoryModel(seed = []) {
  let tasks = seed.map(t => ({ ...t }));
  return {
    find(filter) {
      const result = tasks.filter(t => Object.entries(filter).every(([k,v]) => k === '$or' ?
        v.some(cond => Object.entries(cond).some(([f,r]) => new RegExp(r.$regex,r.$options).test(t[f] || ''))) : t[k] === v));
      return { sort: () => ({ lean: async () => result.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)) }) };
    },
    async create(data) {
      const task = { description:'', priority:'medium', status:'pending', dueDate:null, ...data, _id:randomBytes(12).toString('hex'), createdAt:new Date().toISOString(), updatedAt:new Date().toISOString() };
      tasks.push(task); return task;
    },
    async findByIdAndUpdate(id, update) {
      const i = tasks.findIndex(t=>t._id===id);
      if (i < 0) return null;
      tasks[i] = {...tasks[i], ...update.$set, updatedAt:new Date().toISOString()}; return tasks[i];
    },
    async findByIdAndDelete(id) {
      const task = tasks.find(t=>t._id===id);
      tasks = tasks.filter(t=>t._id!==id); return task || null;
    }
  };
}
