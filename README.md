# ⚡ OpKit — Mini CRM with Real-time Task Management

React + TypeScript + NestJS + PostgreSQL + WebSocket

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, TypeScript, Vite, Socket.io-client |
| Backend   | NestJS, TypeScript, Passport JWT        |
| Database  | PostgreSQL 15 (Docker), Prisma ORM      |
| Real-time | WebSocket (Socket.io via NestJS Gateway)|

## Project Structure

```
opkit/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # DB schema (User, Task)
│   ├── src/
│   │   ├── auth/                # JWT auth (register, login, guard, strategy)
│   │   ├── tasks/               # CRUD + WebSocket gateway
│   │   ├── prisma/              # PrismaService
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/                 # axios client + authApi + tasksApi
│   │   ├── components/          # TaskCard, CreateTaskModal, PrivateRoute
│   │   ├── context/             # AuthContext
│   │   ├── hooks/               # useSocket
│   │   ├── pages/               # LoginPage, RegisterPage, TasksPage
│   │   └── types/               # TypeScript interfaces
│   └── index.html
└── docker-compose.yml           # PostgreSQL only
```

## Quick Start

### 1. Start PostgreSQL (Docker)

```bash
docker-compose up -d
```

This starts PostgreSQL on `localhost:5432`. Your NestJS backend connects to it directly.

### 2. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

Backend runs on **http://localhost:3001**

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## API Endpoints

### Auth
| Method | Endpoint        | Description              |
|--------|-----------------|--------------------------|
| POST   | /auth/register  | Register (email + password) |
| POST   | /auth/login     | Login → returns JWT token |

### Tasks (JWT required)
| Method | Endpoint        | Description            |
|--------|-----------------|------------------------|
| GET    | /tasks          | Get all user tasks     |
| POST   | /tasks          | Create a new task      |
| PATCH  | /tasks/:id      | Update task or status  |
| DELETE | /tasks/:id      | Delete a task          |

### WebSocket Events (Socket.io)
| Event         | Direction        | Payload                              |
|---------------|------------------|--------------------------------------|
| task:updated  | server → client  | `{ taskId, status, timestamp, userId }` |
| task:created  | server → client  | full Task object                     |
| task:deleted  | server → client  | `{ taskId, userId, timestamp }`      |

## Real-time Demo

Open the app in **two browser windows** with the same account. Move a task in one window — it instantly updates in the other via WebSocket.

## Environment Variables

Backend `.env` (already configured for Docker Compose):

```env
DATABASE_URL="postgresql://opkit_user:opkit_pass@localhost:5432/opkit_db"
JWT_SECRET="opkit-super-secret-jwt-key-2024"
PORT=3001
```
