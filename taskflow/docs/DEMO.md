# 60-second demonstration

For a temporary fixture preview: run npm run build, then node server/support/preview.js. Open http://127.0.0.1:5050. To demonstrate persistence, use the real MongoDB-backed app instead.

1. Show the overview counts and completion progress.
2. Click New task and create a high-priority task named "Review documentation" with a due date.
3. Change its status to In progress and point out the changed count.
4. Search for "documentation" and filter by High.
5. Edit the description, then mark the task Completed.
6. In the MongoDB-backed app, refresh to demonstrate persistence.
7. Delete the test task and show that the total changes.

The desktop dashboard, create-task form and mobile screenshots included in this repository were captured from the real MongoDB-backed application. No video recording or public demo URL is claimed. You can record the same workflow yourself if desired.
