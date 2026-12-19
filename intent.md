# Intent: Add Task Priority

## What
Add a `priority` field to tasks with allowed values `low`, `medium`, and `high` (defaulting to `medium`). Users should be able to select a priority when creating a task and see each task's priority in the task list.

## Why
Currently all tasks look identical in the list, making it hard to distinguish urgent items from routine ones. Adding a priority level helps users focus on high-impact tasks first.

## Constraints
- Existing tasks in MongoDB without a `priority` field must continue to work seamlessly (defaulting to `medium`).
- Keep the API backward-compatible: `POST /api/tasks` should still succeed if `priority` is omitted.
- Only allow `low`, `medium`, and `high` values at the schema level.

## Acceptance Criteria
1. `Task` Mongoose schema includes `priority` (`enum: ['low', 'medium', 'high']`, `default: 'medium'`).
2. `POST /api/tasks` accepts an optional `priority` in the request body and persists it; invalid values return HTTP `400`.
3. The React UI includes a priority selector (`low`, `medium`, `high`, default `medium`) next to the task input.
4. Each task row displays its priority badge/label.
