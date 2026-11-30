# ⚡ TaskFlow — Team Project Management Application

> A full-stack web application for managing projects, tasks, and teams in real time.  
> Built as a Web Development 3 Capstone Project.

---

**Author:** Himanshu Saini  
**Roll No.:** 2501010201  
**Course:** Web Development III — Capstone Project

---

## A. Problem Statement

### The Problem

Modern teams — whether in software companies, agencies, or educational institutions — struggle to manage multiple projects simultaneously. Work gets scattered across WhatsApp messages, Excel sheets, and email threads. There is no single place to:

- Assign tasks to specific team members
- Track progress across different projects
- Get notified instantly when a task is updated or assigned
- Manage team members based on their role and permissions

### Target Users

| User | Description |
|------|-------------|
| **Admin** | IT department heads, company administrators who manage the entire platform |
| **Manager** | Project leads who create projects, assign tasks, and monitor progress |
| **Employee** | Team members who receive task assignments and update their progress |

### Why This Application Is Needed

Without a centralised system, task tracking relies on manual communication. TaskFlow solves this by providing a role-based platform where every user sees exactly what they need, gets real-time notifications, and can collaborate without confusion.

---

## B. Solution & Technology Stack

### Proposed Solution

TaskFlow is a full-stack application where:

- **Admins** manage the entire user base, can view all projects, and control access
- **Managers** create projects, add team members, assign tasks, and track progress via a Kanban board
- **Employees** receive task assignments with real-time notifications, update task status, and add comments

### Features Implemented

- ✅ User Registration and Login with JWT Authentication
- ✅ Access Token + Refresh Token system (auto-renewal)
- ✅ Role-Based Access Control (Admin / Manager / Employee)
- ✅ Create, Read, Update, Delete (CRUD) for Projects and Tasks
- ✅ Nested task management within projects
- ✅ Real-time notifications via Socket.IO (task assigned, completed, member added)
- ✅ Live online user tracking
- ✅ Kanban board view per project
- ✅ Task commenting system
- ✅ Pagination and search for all list views
- ✅ Admin panel: manage users, change roles, activate/deactivate accounts
- ✅ MongoDB aggregation pipeline for dashboard statistics
- ✅ Input validation on all API endpoints
- ✅ Proper error handling (Mongoose errors, JWT errors, duplicate keys)
- ✅ Responsive frontend UI

### Technology Stack

#### Backend

| Technology | Purpose |
|-----------|---------|
| **Node.js** | JavaScript runtime environment |
| **Express.js** | Web framework, routing, middleware |
| **MongoDB** | NoSQL database for storing all application data |
| **Mongoose** | ODM for schema design, validation, relationships |
| **JSON Web Token (JWT)** | Stateless authentication (access + refresh tokens) |
| **bcryptjs** | Password hashing |
| **Socket.IO** | Real-time bidirectional communication |
| **express-validator** | Request body validation |
| **dotenv** | Environment variable management |
| **cors** | Cross-origin resource sharing |
| **morgan** | HTTP request logger |

#### Frontend

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Page structure and semantic markup |
| **CSS3** | Custom design system (no frameworks used) |
| **Vanilla JavaScript** | API calls, DOM manipulation, Socket.IO client |

### How Technologies Solve the Problem

- **Express MVC architecture** keeps business logic separated from routing and data layers
- **Mongoose schemas** enforce data integrity at the database level with built-in validators
- **JWT + Refresh Tokens** provide secure, stateless sessions that auto-renew without forcing re-login
- **RBAC middleware** ensures each role can only access resources they are permitted to
- **Socket.IO** delivers instant notifications so employees know the moment a task is assigned
- **MongoDB aggregation pipeline** computes dashboard statistics efficiently in a single query

---

## C. How to Run the Application

### Prerequisites

Make sure the following are installed on your machine:

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/) (local) OR a [MongoDB Atlas](https://www.mongodb.com/atlas) account
- [Git](https://git-scm.com/)
- A code editor (VS Code recommended)
- [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension for VS Code (for frontend)

### Step 1 — Clone the Repository

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

### Step 2 — Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3 — Configure Environment Variables

```bash
# Copy the example file
copy .env.example .env
```

Open `backend/.env` and update the values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=taskflow_super_secret_jwt_key_2024
JWT_REFRESH_SECRET=taskflow_super_secret_refresh_key_2024
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://127.0.0.1:5500
```

> **MongoDB Atlas users:** Replace `MONGO_URI` with your Atlas connection string:  
> `MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/taskflow`

### Step 4 — Start MongoDB (Local only)

```bash
# Windows
net start MongoDB

# Or run directly
mongod
```

### Step 5 — Start the Backend Server

> ⚠️ **Common Mistake:** Do NOT run `npm run dev` from the root `web dev capston` folder — it will give a `Missing script: "dev"` error. The `dev` script exists only inside the `backend` folder.

```bash
# Make sure you are inside the /backend directory first
cd backend
npm run dev
```

You should see:
```
MongoDB Connected: localhost
Server running in development mode on port 5000
API Base URL: http://localhost:5000/api
```

### Step 6 — Run the Frontend

Open the `frontend` folder in VS Code and start **Live Server** on `index.html`.

The app will be available at: **http://127.0.0.1:5500**

### Step 7 — Test with Demo Accounts

The following accounts can be registered manually or seeded:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@taskflow.com | admin123 |
| Manager | manager@taskflow.com | manager123 |
| Employee | emp@taskflow.com | emp12345 |

> Register these accounts via the Register form on the login page.

### Application URLs

| Resource | URL |
|----------|-----|
| Frontend | http://127.0.0.1:5500 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |

---

## D. Actors / User Roles

### 1. Admin

The Admin has full control over the entire application.

**Responsibilities:**
- View and manage all users (activate, deactivate, delete)
- Change any user's role (promote employee to manager, etc.)
- View all projects across the system
- Delete any project (cascades to all tasks)
- View global statistics (total projects, tasks, completion rate)

**Permissions:**
- Access to all API endpoints
- Full CRUD on users, projects, tasks

---

### 2. Manager

The Manager creates and owns projects, builds teams, and assigns work.

**Responsibilities:**
- Create new projects and set priorities, deadlines, and status
- Add or remove employees from their projects
- Create tasks within their projects and assign them to employees
- Monitor task progress via the Kanban board
- Update or delete tasks in projects they manage

**Permissions:**
- Create and manage own projects
- Add/remove members from own projects
- Full task management within own projects
- View employee list for assignment

---

### 3. Employee

The Employee receives assigned tasks and reports progress.

**Responsibilities:**
- View projects they are a member of
- View tasks assigned to them
- Update the status of their assigned tasks
- Add comments to tasks
- Receive real-time notifications when assigned a task

**Permissions:**
- Read-only access to project details
- Update status on their own assigned tasks only
- Add and delete their own comments
- View their notifications

---

## E. Actor-Wise API Documentation

> **Base URL:** `http://localhost:5000/api`  
> **Authentication:** `Authorization: Bearer <accessToken>` header required for protected routes.

---

### Auth Endpoints (All Actors)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Login and get tokens | No |
| POST | `/auth/refresh-token` | Refresh access token | No |
| GET | `/auth/me` | Get current user info | Yes |
| POST | `/auth/logout` | Logout and invalidate token | Yes |
| PUT | `/auth/change-password` | Change own password | Yes |

#### POST `/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "pass123",
  "role": "employee",
  "department": "Engineering"
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "_id": "64abc123",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "employee",
      "department": "Engineering",
      "isActive": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

---

#### POST `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "pass123"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": { "_id": "64abc123", "name": "John Doe", "role": "employee" },
    "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

---

#### POST `/auth/refresh-token`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Token refreshed successfully.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

---

### Admin Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| GET | `/users` | Get all users (paginated, searchable) | Admin |
| GET | `/users/:id` | Get user by ID | Admin |
| PUT | `/users/:id/role` | Change user role | Admin |
| PUT | `/users/:id/status` | Activate / Deactivate user | Admin |
| DELETE | `/users/:id` | Delete user | Admin |
| GET | `/projects/stats` | Get platform-wide statistics | Admin |

#### GET `/users?page=1&limit=10&role=employee&search=john`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "64abc123",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "employee",
        "department": "Engineering",
        "isActive": true,
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 25,
      "page": 1,
      "pages": 3,
      "limit": 10
    }
  }
}
```

---

#### PUT `/users/:id/role`

**Request Body:**
```json
{
  "role": "manager"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "User role updated to 'manager'.",
  "data": { "user": { "_id": "64abc123", "role": "manager" } }
}
```

---

#### GET `/projects/stats`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "totalProjects": 12,
    "totalTasks": 87,
    "completedTasks": 54,
    "projectsByStatus": {
      "planning": 2,
      "active": 7,
      "completed": 3
    }
  }
}
```

---

### Manager Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| POST | `/projects` | Create a new project | Admin / Manager |
| GET | `/projects` | Get all accessible projects | All |
| GET | `/projects/:id` | Get project details + task summary | Members |
| PUT | `/projects/:id` | Update project | Manager (owner) / Admin |
| DELETE | `/projects/:id` | Delete project + all tasks | Admin |
| POST | `/projects/:id/members` | Add member to project | Manager (owner) / Admin |
| DELETE | `/projects/:id/members/:userId` | Remove member | Manager (owner) / Admin |
| GET | `/users/employees` | Get employee list for assignment | Admin / Manager |
| POST | `/projects/:projectId/tasks` | Create task in project | Manager (owner) / Admin |
| PUT | `/tasks/:id` | Update task (all fields) | Manager / Admin |
| DELETE | `/tasks/:id` | Delete task | Manager / Admin |

#### POST `/projects`

**Request Body:**
```json
{
  "title": "E-Commerce Website Redesign",
  "description": "Complete UI overhaul for the client's online store.",
  "status": "active",
  "priority": "high",
  "deadline": "2025-03-31"
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Project created successfully.",
  "data": {
    "project": {
      "_id": "64proj001",
      "title": "E-Commerce Website Redesign",
      "status": "active",
      "priority": "high",
      "deadline": "2025-03-31T00:00:00.000Z",
      "manager": { "_id": "64mgr001", "name": "Alice Smith" },
      "members": [],
      "createdAt": "2024-01-20T08:00:00.000Z"
    }
  }
}
```

---

#### POST `/projects/:id/members`

**Request Body:**
```json
{
  "userId": "64emp001"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Member added to project.",
  "data": {
    "project": {
      "_id": "64proj001",
      "members": [
        { "user": { "_id": "64emp001", "name": "John Doe" }, "joinedAt": "2024-01-20T09:00:00.000Z" }
      ]
    }
  }
}
```

---

#### POST `/projects/:projectId/tasks`

**Request Body:**
```json
{
  "title": "Design Homepage Mockup",
  "description": "Create Figma wireframes for the new homepage layout.",
  "status": "todo",
  "priority": "high",
  "assignedTo": "64emp001",
  "deadline": "2025-02-15"
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Task created successfully.",
  "data": {
    "task": {
      "_id": "64task001",
      "title": "Design Homepage Mockup",
      "status": "todo",
      "priority": "high",
      "project": "64proj001",
      "assignedTo": { "_id": "64emp001", "name": "John Doe" },
      "createdBy": { "_id": "64mgr001", "name": "Alice Smith" },
      "deadline": "2025-02-15T00:00:00.000Z"
    }
  }
}
```

---

### Employee Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|--------------|
| GET | `/projects` | View assigned projects | All |
| GET | `/projects/:id` | View project details | Members |
| GET | `/projects/:projectId/tasks` | View tasks in a project | Members |
| GET | `/tasks/my-tasks` | View all personally assigned tasks | All |
| GET | `/tasks/:id` | View single task detail | Members |
| PUT | `/tasks/:id` | Update task status only | Assigned Employee |
| POST | `/tasks/:id/comments` | Add a comment to task | All |
| DELETE | `/tasks/:id/comments/:commentId` | Delete own comment | Comment Author |
| GET | `/tasks/notifications` | Get own notifications | All |
| PUT | `/tasks/notifications/:id/read` | Mark notification as read | All |
| GET | `/users/profile` | View own profile | All |
| PUT | `/users/profile` | Update own profile | All |

#### GET `/tasks/my-tasks?status=in-progress`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "_id": "64task001",
        "title": "Design Homepage Mockup",
        "status": "in-progress",
        "priority": "high",
        "project": { "_id": "64proj001", "title": "E-Commerce Website Redesign" },
        "deadline": "2025-02-15T00:00:00.000Z"
      }
    ]
  }
}
```

---

#### PUT `/tasks/:id` (Employee — status update only)

**Request Body:**
```json
{
  "status": "completed"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Task updated successfully.",
  "data": {
    "task": {
      "_id": "64task001",
      "title": "Design Homepage Mockup",
      "status": "completed",
      "completedAt": "2024-01-25T14:30:00.000Z"
    }
  }
}
```

---

#### POST `/tasks/:id/comments`

**Request Body:**
```json
{
  "text": "Mockup is 80% done. Will share draft by tomorrow."
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "Comment added.",
  "data": {
    "comment": {
      "_id": "64cmt001",
      "author": { "_id": "64emp001", "name": "John Doe" },
      "text": "Mockup is 80% done. Will share draft by tomorrow.",
      "createdAt": "2024-01-24T11:00:00.000Z"
    }
  }
}
```

---

#### GET `/tasks/notifications`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "64notif001",
        "type": "task_assigned",
        "title": "New Task Assigned",
        "message": "You have been assigned: \"Design Homepage Mockup\"",
        "isRead": false,
        "createdAt": "2024-01-20T09:05:00.000Z"
      }
    ],
    "unreadCount": 3
  }
}
```

---

### Error Response Format

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Description of what went wrong."
}
```

Validation errors include field-level detail:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "email", "message": "Please provide a valid email." },
    { "field": "password", "message": "Password must be at least 6 characters." }
  ]
}
```

---

## Project Folder Structure

```
taskflow/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register, login, refresh, logout
│   │   ├── userController.js     # User CRUD, profile, role management
│   │   ├── projectController.js  # Project CRUD, member management
│   │   └── taskController.js     # Task CRUD, comments, notifications
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT protect, optionalAuth
│   │   ├── rbacMiddleware.js     # authorize(), projectAccess()
│   │   ├── errorMiddleware.js    # Global error handler, 404
│   │   └── validationMiddleware.js # express-validator rules
│   ├── models/
│   │   ├── User.js               # User schema (bcrypt, roles)
│   │   ├── Project.js            # Project schema (members, manager)
│   │   ├── Task.js               # Task schema (comments embedded)
│   │   └── Notification.js       # Notification schema (TTL index)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── socket/
│   │   └── socketManager.js      # Socket.IO events, rooms, auth
│   ├── .env
│   ├── .env.example
│   ├── app.js                    # Express app setup
│   ├── server.js                 # HTTP server + Socket.IO init
│   └── package.json
│
└── frontend/
    ├── css/
    │   └── style.css             # Complete design system
    ├── js/
    │   ├── app.js                # API helper, auth guard, utilities
    │   └── socket.js             # Socket.IO client, toast notifications
    ├── index.html                # Login / Register page
    ├── dashboard.html            # Dashboard with stats
    ├── projects.html             # Projects list + detail + kanban
    ├── tasks.html                # Task list + detail + comments
    ├── admin.html                # Admin user management panel
    └── package.json
```

---

## Course Concepts Covered

| Unit | Concept | Implementation |
|------|---------|----------------|
| Unit 1 | Node.js Runtime & NPM | `server.js`, `package.json` |
| Unit 1 | HTTP Server Development | `http.createServer()` in `server.js` |
| Unit 1 | Core Node.js Modules | `http`, `path`, `events` (EventEmitter via Socket.IO) |
| Unit 2 | Express.js | Full Express app in `app.js` |
| Unit 2 | CRUD Operations | All 4 controllers implement full CRUD |
| Unit 2 | MVC Architecture | `models/`, `controllers/`, `routes/` separation |
| Unit 2 | Express Routing & REST APIs | 4 route files, RESTful naming |
| Unit 2 | Middleware (Basics + Chaining) | `cors`, `morgan`, custom auth/RBAC middleware |
| Unit 2 | Error Handling | `errorMiddleware.js` global handler |
| Unit 3 | MongoDB + Atlas | `config/db.js`, `.env` MONGO_URI |
| Unit 3 | MongoDB CRUD | All controllers use Mongoose CRUD |
| Unit 3 | Query Operations | Filters, search with `$regex`, `$or` |
| Unit 3 | Aggregation Pipeline | `getProjectStats`, `getProjectById` task summary |
| Unit 3 | Data Modelling & Relationships | References (`ObjectId`) + embedded (`comments`) |
| Unit 3 | Mongoose ODM + Schema Design | 4 Mongoose models with validators |
| Unit 3 | Data Validation | Mongoose validators + express-validator |
| Unit 3 | Building REST APIs | Complete REST API with DB integration |
| Unit 4 | Environment Variables | `dotenv`, `process.env` throughout |
| Unit 4 | Authentication | JWT-based auth in `authController.js` |
| Unit 4 | Authorization | RBAC via `rbacMiddleware.js` |
| Unit 4 | Password Hashing | `bcryptjs` in `User.js` pre-save hook |
| Unit 4 | JWT | Access tokens + Refresh tokens |
| Unit 4 | Refresh Tokens | `refreshToken` endpoint + DB storage |
| Unit 4 | Protected Routes | `protect` middleware on all private routes |
| Unit 4 | RBAC | `authorize()` restricts by role |
| Unit 4 | EventEmitter | Socket.IO uses Node.js EventEmitter internally |
| Unit 4 | Web Sockets / Socket.IO | `socketManager.js` — real-time notifications |
| Unit 4 | Full-Stack Integration | Frontend JS calls backend APIs + Socket.IO |

---

## License

This project was built as an academic capstone project for Web Development 3.
