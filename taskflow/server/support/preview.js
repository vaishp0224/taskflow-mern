// Local demonstration ONLY: data is temporary, and never saved to MongoDB.
import { createApp } from '../src/app.js';
import { memoryModel } from './memoryModel.js';
const model = memoryModel();
for (const input of [
  {title:'Prepare project walkthrough',description:'Outline the architecture and main features.',priority:'high',status:'in-progress',dueDate:'2026-12-21'},
  {title:'Review API validations',description:'Check empty titles and invalid dates.',priority:'high',status:'completed',dueDate:'2026-12-20'},
  {title:'Update README',description:'Add setup and test instructions.',priority:'medium',status:'pending',dueDate:'2026-12-21'},
  {title:'Organize project notes',description:'Keep the implementation details together.',priority:'low',status:'completed'},
  {title:'Verify responsive design',description:'Check mobile and desktop layouts.',priority:'medium',status:'in-progress',dueDate:'2026-12-22'}
]) await model.create(input);
createApp({model}).listen(5050,'127.0.0.1',()=>console.log('Temporary demo: http://127.0.0.1:5050'));
