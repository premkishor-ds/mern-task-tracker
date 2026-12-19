# Implementation Plan: Add Task Priority

## Technical Tasks
1. **Database Model (`server/models/Task.js`)**
   - Add `priority` field to `taskSchema` with `type: String`, `enum: ['low', 'medium', 'high']`, `default: 'medium'`.
2. **Backend API (`server/index.js`)**
   - Update `POST /api/tasks` to pass `priority: req.body.priority` when creating a `Task` (Mongoose handles default and enum validation).
3. **Frontend UI (`client/src/App.jsx`)**
   - Add `priority` state (default `'medium'`).
   - Add a `<select>` dropdown (`low`, `medium`, `high`) to the add-task form and reset it to `'medium'` after submission.
   - Display each task's `priority` (fallback `'medium'`) in the task list item.
4. **Verification**
   - Review `git diff` to ensure all changes match the plan and no unrelated files were modified.
