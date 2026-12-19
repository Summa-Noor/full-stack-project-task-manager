# Postman Testing Guide

Base URL: `http://localhost:5000/api/v1`  ·  Body type: **raw → JSON**
Postman keeps cookies automatically (cookie jar), so after login the session cookie `sid` is sent on every request.
All responses look like `{ "success": true|false, "message": "...", "data": {...} }`.

Create a Postman **Environment** variable `taskId` and fill it from the create-task response.

## 1. Auth
**Signup** `POST /auth/signup`
```json
{ "name": "Ali Khan", "email": "ali@example.com", "password": "Passw0rdAli" }
```
→ **201** `{ success:true, message:"Account created successfully", data:{ user:{ _id, name, email, createdAt, updatedAt } } }` (no password in response; cookie `sid` set).

- Same email again → **409** "An account with this email already exists".
- Missing/invalid fields (`{ "email":"abc", "password":"123" }`) → **400** "Validation failed" with `errors:[{field,message}]`.

**Login** `POST /auth/login`
```json
{ "email": "ali@example.com", "password": "Passw0rdAli" }
```
→ **200** "Logged in successfully". Wrong password → **401** "Invalid email or password".

**Session persistence / current user** `GET /auth/me` → **200** with the user. (Send again later: still 200 = session persists.)

**Logout** `POST /auth/logout` → **200** "Logged out successfully". Then `GET /auth/me` → **401** "Please log in to continue".

## 2. Unauthorized requests (not logged in / after logout)
`GET /tasks`, `POST /tasks`, `GET /tasks/stats`, `GET /auth/me` → all **401** `{ success:false, message:"Please log in to continue" }`.

## 3. Tasks (log in first)
**Create** `POST /tasks`
```json
{ "title": "Write report", "description": "Quarterly numbers", "status": "Pending", "priority": "High", "dueDate": "2026-12-31" }
```
→ **201** `data.task` with `_id`, `userId`, `createdAt`, `updatedAt`. Save `_id` as `taskId`.
- `{}` (missing title) → **400** errors: title "Title is required".
- `"status":"Done"` → **400** "Status must be one of: Pending, In Progress, Completed".
- `"priority":"Urgent"` → **400**. `"dueDate":"not-a-date"` → **400**.

**Get all** `GET /tasks` → **200** `data.tasks[]` + top-level `pagination`:
```json
{ "page":1, "limit":10, "totalRecords":25, "totalPages":3, "hasNextPage":true, "hasPrevPage":false, "nextPage":2, "prevPage":null }
```
**Get one** `GET /tasks/{{taskId}}` → **200**. Unknown valid id → **404** "Task not found".
**Invalid ID** `GET /tasks/abc123` → **400** "Invalid task ID" (same for PUT/PATCH/DELETE).

**Update (full)** `PUT /tasks/{{taskId}}` — title required; omitted fields reset to defaults
```json
{ "title": "Write final report", "status": "In Progress", "priority": "Medium", "dueDate": "2026-12-20" }
```
→ **200** "Task updated successfully".

**Partial update** `PATCH /tasks/{{taskId}}`
```json
{ "status": "Completed" }
```
→ **200**, only status changed. `{}` → **400** "Provide at least one field to update".

**Delete** `DELETE /tasks/{{taskId}}` → **200** "Task deleted permanently". Repeat → **404**.

## 4. Search, filter, sort, pagination (all combinable)
| Request | Expected |
|---|---|
| `GET /tasks?search=report` | Only titles containing "report" (case-insensitive) |
| `GET /tasks?status=Completed` | Only completed |
| `GET /tasks?priority=High` | Only high priority |
| `GET /tasks?sort=newest` / `oldest` | By creation date |
| `GET /tasks?sort=dueDate` | Earliest due first, no-date tasks last |
| `GET /tasks?sort=priority` | High → Medium → Low |
| `GET /tasks?page=2&limit=5` | Second page of 5, with `pagination` info |
| `GET /tasks?search=report&status=Pending&priority=High&sort=dueDate&page=1&limit=5` | All combined |
| `GET /tasks?status=Done` / `?sort=abc` / `?page=0` / `?limit=500` | **400** validation error |

Tip: create ~25 tasks (use the app UI) to see pagination (default limit is 10).

## 5. Dashboard statistics
`GET /tasks/stats` → **200**
```json
{ "success": true, "message": "Task statistics retrieved successfully",
  "data": { "stats": { "total": 25,
    "status": { "pending": 10, "inProgress": 8, "completed": 7 },
    "priority": { "high": 6, "medium": 12, "low": 7 } } } }
```
Create/delete a task, call again → numbers change (they are real aggregation results).

## 6. User data isolation
1. Log in as user A, create a task, copy its `_id`.
2. `POST /auth/logout`, then sign up / log in as user B (`bob@example.com`).
3. As B: `GET /tasks` → A's task is not listed. `GET /tasks/{A's id}`, `PUT`, `PATCH`, `DELETE` with A's id → all **404** "Task not found".
4. `GET /tasks/stats` as B counts only B's tasks.
5. Try sending `"userId": "<A's id>"` in a create body as B → ignored; the task still belongs to B.
