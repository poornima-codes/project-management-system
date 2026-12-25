# ProjectFlow — Project Management System

A full-stack task and project tracker built with React and Spring Boot. It supports creating, updating, deleting, searching, and filtering work items by status and priority.

## Features
- Create and edit tasks with title, description, assignee, priority, status, and due date
- Update task status and priority
- Search tasks and filter by status
- Dashboard counts for total, in-progress, completed, and overdue tasks
- Persistent H2 file database
- REST API with validation and CORS configuration

## Tech stack
- Frontend: React, Vite
- Backend: Java 17, Spring Boot 3, Spring Data JPA
- Database: H2 (file-backed)

## Run locally
### Backend
```bash
cd backend
mvn spring-boot:run
```
API: http://localhost:8081/api/tasks

### Frontend
```bash
cd frontend
npm install
npm run dev
```
UI: http://localhost:5173

### Docker
From the repository root:
```bash
docker compose up --build
```
UI: http://localhost:5173  
API: http://localhost:8081/api/tasks

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/tasks | List tasks; optional `status`, `q` query parameters |
| GET | /api/tasks/{id} | Get one task |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/{id} | Update a task |
| PATCH | /api/tasks/{id}/status | Update task status |
| DELETE | /api/tasks/{id} | Delete a task |

Example create body:
```json
{
  "title": "Build dashboard",
  "description": "Create project overview screen",
  "assignee": "Poornima",
  "priority": "HIGH",
  "status": "TODO",
  "dueDate": "2026-12-31"
}
```

## Notes
This is a portfolio/demo application, not a production multi-user collaboration system. Authentication, team permissions, notifications, and automated test coverage are not included yet.
