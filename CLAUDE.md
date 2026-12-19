# CLAUDE.md — MERN Task Tracker

## Project Overview
A full-stack MERN (MongoDB, Express, React, Node.js) Task Tracker application supporting task creation, completion toggling, deletion, priority levels, categories, due dates, and server-side filtering/search.

## Architecture & Modules
- **`server/`** — Node.js + Express REST API (`type: "module"`)
  - `index.js`: Express app setup, CORS, JSON middleware, MongoDB connection, and `/api/tasks` + `/api/health` routes.
  - `models/Task.js`: Mongoose schema & model for `Task`.
- **`client/`** — React 19 + Vite frontend
  - `src/App.jsx`: Main UI component with task creation form, search/priority/status filter bar, and task list.
  - `vite.config.js`: Proxies `/api` requests to `http://localhost:5000`.

## Database Schema (`tasks` collection)
| Field | Type | Constraints / Default |
|---|---|---|
| `title` | `String` | `required: true`, `trim: true` |
| `completed` | `Boolean` | `default: false` |
| `priority` | `String` | `enum: ['low', 'medium', 'high']`, `default: 'medium'` |
| `category` | `String` | `trim: true`, `default: 'general'` |
| `dueDate` | `Date` | `default: null` |
| `createdAt` / `updatedAt` | `Date` | Auto-managed via `{ timestamps: true }` |

## Key Dependencies
- **Server**: `express`, `mongoose`, `cors`, `dotenv`
- **Client**: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`

## Common Commands
- **Server**: `cd server && npm run dev` (runs `node --watch index.js` on port `5000`)
- **Client**: `cd client && npm run dev` (runs Vite dev server on `http://localhost:5173`)
- **Build Client**: `cd client && npm run build`

## Conventions
- Use ES Modules (`import`/`export`) in both `server/` and `client/`.
- Keep API responses JSON-formatted with appropriate HTTP status codes (`200`, `201`, `400`, `404`, `500`).
- Validate Mongoose updates with `{ new: true, runValidators: true }`.
