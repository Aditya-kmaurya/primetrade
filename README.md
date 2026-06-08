# Taskflow: Task Management System with RBAC

This project is a complete, deployable full-stack Task Management System featuring JWT-based Authentication and Role-Based Access Control (RBAC). It was built as a submission for the Backend/Full-Stack Internship Assignment.

The system is designed with a Node.js/Express REST API backend connected to a MongoDB database, and a responsive React frontend styled using CSS modules and modern UI guidelines.

---

## Features
- **JWT Authentication**: Secure user registration and login with bcrypt password hashing.
- **Role-Based Access Control (RBAC)**: Supports `user` and `admin` roles:
  - **Regular Users**: Can perform CRUD operations (Create, Read, Update, Delete) on their *own* tasks only.
  - **Admins**: Can view all tasks across the platform, delete any task, view all registered users, and promote/demote user roles.
- **Task Search & Filtering**: Users can filter tasks by status (`pending`, `in-progress`, `completed`) and search tasks by title (debounced input).
- **Pagination**: Efficient server-side pagination for task listings.
- **Modern UI**: Dark/light aesthetic built using custom CSS variables, glassmorphic card patterns, responsive layouts, and smooth animations.
- **Swagger Documentation**: Self-hosted Swagger UI interactive endpoint documentation.
- **Robust Error Handling**: Standardized error classes mapped to HTTP status codes, caught by centralized Express middleware.
- **Winston Logging**: Automatic logging of server processes, database connection states, and API requests/errors to console and log files.
- **Docker Support**: Containerized configuration for DB, API, and Client.

---

## Project Structure
```text
/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection and winston logger
│   │   ├── controllers/     # Auth, Task, and Admin controllers
│   │   ├── docs/            # Swagger JS config definition
│   │   ├── middleware/      # Auth, Error, and validation middlewares
│   │   ├── models/          # User and Task mongoose schemas
│   │   ├── routes/          # Express API route maps
│   │   ├── utils/           # Custom error helper classes
│   │   └── app.js           # Express app setup and middleware registration
│   ├── server.js            # Node backend app server launcher
│   ├── .env                 # Server configuration environment keys
│   └── Dockerfile           # Backend container config
│
├── frontend/
│   ├── src/
│   │   ├── components/      # UI components (Navbar, Route protector)
│   │   ├── context/         # AuthContext React provider hook
│   │   ├── pages/           # Pages (Login, Register, Dashboard, Admin)
│   │   ├── services/        # Axios API fetch client config
│   │   ├── App.jsx          # Router route tree and state binding
│   │   ├── index.css        # Core css variables and baseline resets
│   │   └── main.jsx         # React mounting root launcher
│   ├── index.html           # Main HTML entry file
│   ├── vite.config.js       # Vite client bundler configurations
│   ├── nginx.conf           # SPA router redirects config for Nginx
│   └── Dockerfile           # Frontend multi-stage deployment build
│
├── docker-compose.yml       # Coordinates mongodb, backend, and frontend
├── scalability.md           # Report outlining system scalability solutions
└── README.md                # Submission setup documentation guide
```

---

## Technology Stack
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `winston`, `swagger-ui-express`.
- **Frontend**: React.js (Vite), React Router v6, Axios, Context API, Lucide Icons, Custom CSS Modules.

---

## Setup & Running Instructions

You can run this project either **locally** on your host machine or using **Docker**.

### Option A: Local Host Machine Setup

Ensure you have [Node.js (v18+)](https://nodejs.org/) installed, and a [MongoDB instance running locally](https://www.mongodb.com/docs/manual/administration/install-community/) on its default port `27017`.

#### 1. Setup Backend
1. Open your terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify or modify the environment keys in `.env`. The default settings connect to `mongodb://127.0.0.1:27017/taskmanager`.
4. Start the backend in development hot-reload mode:
   ```bash
   npm run dev
   ```
   *The server will spin up on: `http://localhost:5000`*

#### 2. Setup Frontend
1. Open a new terminal window and navigate to the frontend folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the client dev server:
   ```bash
   npm run dev
   ```
   *The React application will open on: `http://localhost:5173`*

---

### Option B: Docker Compose Setup (Recommended)

This compiles and links the database, backend, and frontend together automatically without needing Node.js or MongoDB installed locally on your host.

1. Ensure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
2. In the root directory (where `docker-compose.yml` resides), execute:
   ```bash
   docker-compose up --build
   ```
3. Docker will pull MongoDB, build the backend node image, build the frontend client using Nginx, and link them.
4. **Access the application**:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - Swagger Documentation: `http://localhost:5000/api-docs`

---

## Environment Variables

### Backend Configuration (`backend/.env`)
Create a `.env` file inside `/backend` with the following variables:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
JWT_SECRET=mySuperSecretTokenValueThatIsVeryLong12345678!
LOG_LEVEL=info
```
*Note: In Docker mode, Compose overrides `MONGO_URI` to use `mongodb://mongodb:27017/taskmanager` automatically.*

---

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user (role defaults to `user` unless configured as `admin`).
- `POST /api/v1/auth/login` - Authenticates credentials and returns a JWT token.

### Tasks (Protected by JWT)
- `POST /api/v1/tasks` - Create a task.
- `GET /api/v1/tasks` - Get tasks. (Regular users see only their own. Admins see all. Supports `search`, `status` filtering, and page parameters `page` & `limit`).
- `GET /api/v1/tasks/:id` - Fetch details for a specific task.
- `PUT /api/v1/tasks/:id` - Edit a task's title, description, or status.
- `DELETE /api/v1/tasks/:id` - Delete a task.

### Admin Management (Protected by JWT & Admin Role)
- `GET /api/v1/admin/users` - List all registered user accounts.
- `PUT /api/v1/admin/users/:id/role` - Modify a user's role (promote/demote).
- `DELETE /api/v1/admin/users/:id` - Delete a user (cascades deletion to all tasks created by them).

---

## Swagger API Documentation
Interactive API docs are hosted directly by the backend. Once the backend server is running, navigate to:
```text
http://localhost:5000/api-docs
```
You can use the **Authorize** button in the top right to paste a JWT token (e.g. from the register or login response) to test authenticated routes directly in the web UI. Format: `Bearer <your_token>`.

---

## Developer/Recruiter Testing Flow
To quickly evaluate role-based controls, I have added a **Role** selector dropdown to the User Registration screen.
1. Navigate to the sign up page (`http://localhost:5173/register`).
2. Create a user with **User** role. Create a few tasks, update them, and search.
3. Sign out.
4. Sign up a new account with **Admin** role.
5. In the navbar, you will see a **Shield** icon labeled **Admin Panel**. Click it.
6. Under the **All Tasks** tab, you can view, search, and delete tasks created by *all* users.
7. Under the **User Directory** tab, you can change roles of other users (promoting standard users to admins) and delete accounts (which will automatically purge their tasks).
