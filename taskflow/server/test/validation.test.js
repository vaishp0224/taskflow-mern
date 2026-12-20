import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateTask, buildFilter } from '../src/services/taskValidation.js';

test('create trims text and ignores unknown keys', () => {
  assert.deepEqual(validateTask({title:'  Plan demo  ',description:' test ',admin:true}), {title:'Plan demo',description:'test'});
});
test('rejects missing or blank title', () => {
  for (const body of [{}, {title:' '}, {title:42}, {title:'a'.repeat(121)}]) assert.throws(()=>validateTask(body), /Title/);
});
test('accepts partial status change', () => {
  assert.deepEqual(validateTask({status:'completed'},true),{status:'completed'});
});
test('rejects invalid enums and empty patches', () => {
  assert.throws(()=>validateTask({status:'done'},true), /Invalid status/);
  assert.throws(()=>validateTask({priority:'critical'},true), /Invalid priority/);
  assert.throws(()=>validateTask({},true), /at least one/);
});
test('validates calendar dates and supports clearing dates', () => {
  assert.deepEqual(validateTask({dueDate:'2024-02-29'},true),{dueDate:'2024-02-29'});
  assert.throws(()=>validateTask({dueDate:'2025-02-29'},true),/calendar date/);
  assert.throws(()=>validateTask({dueDate:'20/12/2026'},true),/YYYY-MM-DD/);
  assert.deepEqual(validateTask({dueDate:''},true),{dueDate:null});
});
test('rejects oversize descriptions and invalid body types', () => {
  assert.throws(()=>validateTask({title:'x',description:'x'.repeat(1001)}), /Description/);
  assert.throws(()=>validateTask([]), /object/);
});
test('filter search escapes regex and validates enum filters', () => {
  assert.deepEqual(buildFilter({priority:'high'}), {priority:'high'});
  assert.equal(buildFilter({q:'a.*'}).$or[0].title.$regex,'a\\.\\*');
  assert.throws(()=>buildFilter({status:'unknown'}),/status filter/);
});
