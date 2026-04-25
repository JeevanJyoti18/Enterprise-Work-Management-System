# Enterprise Work Management System - Initial Plan

This document outlines the initial setup, folder structure, and database schemas for the Enterprise Work Management System, adhering to the provided constraints and architectural guidelines.

## User Review Required

> [!IMPORTANT]
> Please review the proposed folder structure, setup commands, and Mongoose schema definitions. Once you approve, I will proceed with executing these setup commands and moving on to the Redux setup and UI component implementation.

## Open Questions

> [!WARNING]
> 1. Are there any specific additional fields you'd like to add to the User, Project, or Task schemas at this stage?
> 2. For the frontend styling, you mentioned "high-end UI", are there any specific color palettes or design inspirations (e.g., Jira, Asana, Monday.com) you prefer for the Tailwind configuration?

---

## 1. Folder Structure

The project will be organized into a standard monorepo-style structure with separate `frontend` and `backend` directories within the workspace.

### Backend (`backend/`)
We use an MVC-like structure for the Express server.
```text
backend/
├── src/
│   ├── config/             # Database, Cloudinary, etc.
│   │   ├── db.js
│   │   └── cloudinary.js
│   ├── controllers/        # Request handlers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── projectController.js
│   │   └── taskController.js
│   ├── middlewares/        # Express middlewares (Auth, Role, Error)
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/             # Mongoose schemas
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/             # API route definitions
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   ├── utils/              # Helper functions, Socket.io setup
│   │   └── socket.js
│   └── server.js           # Entry point
├── .env
├── package.json
└── README.md
```

### Frontend (`frontend/`)
We use a feature-based architecture combined with standard React patterns to ensure scalability.
```text
frontend/
├── src/
│   ├── assets/             # Static assets (images, fonts)
│   ├── components/         # Reusable UI components
│   │   ├── common/         # Buttons, Inputs, Modals
│   │   ├── layout/         # Sidebar, Topbar, Layout Wrapper
│   │   └── ui/             # High-level compound components
│   ├── features/           # Feature-specific components and logic
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   ├── tasks/          # Kanban board, Task forms
│   │   └── users/
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Top-level page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Projects.jsx
│   │   ├── ProjectBoard.jsx
│   │   ├── Users.jsx
│   │   └── Settings.jsx
│   ├── routes/             # React Router configuration
│   │   ├── AppRoutes.jsx
│   │   └── ProtectedRoute.jsx
│   ├── store/              # Redux Toolkit setup
│   │   ├── store.js
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   ├── projectSlice.js
│   │   │   └── taskSlice.js
│   ├── styles/             # Global CSS, Tailwind entry
│   │   └── index.css
│   ├── utils/              # Axios instance, formatting helpers
│   │   └── api.js
│   ├── App.jsx
│   └── main.jsx
├── .env
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 2. Initial Setup Commands

These commands will bootstrap the backend and frontend environments with all required dependencies.

### Backend Setup
```bash
mkdir backend
cd backend
npm init -y
npm install express mongoose dotenv cors jsonwebtoken bcryptjs cloudinary multer multer-storage-cloudinary socket.io
npm install -D nodemon
```

### Frontend Setup
```bash
cd ..
npx create-vite@latest frontend --template react
cd frontend
npm install
npm install @reduxjs/toolkit react-redux react-router-dom axios tailwindcss postcss autoprefixer react-hook-form yup @hookform/resolvers @hello-pangea/dnd recharts react-toastify socket.io-client lucide-react clsx tailwind-merge
npx tailwindcss init -p
npm install -D jest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```
*(Note: `lucide-react`, `clsx`, and `tailwind-merge` are included to facilitate building high-end, reusable Tailwind UI components easily.)*

---

## 3. Node.js/Mongoose Schema Definitions

Here are the foundational schemas required for the application.

### `User.js`
Handles authentication, roles (Admin, Manager, Employee), and profile data.
```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role: { 
    type: String, 
    enum: ['Admin', 'Manager', 'Employee'], 
    default: 'Employee' 
  },
  avatarUrl: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['Active', 'Inactive'], 
    default: 'Active' 
  },
  lastActivity: { type: Date, default: Date.now }
}, { timestamps: true });

// Note: A pre-save hook for bcrypt password hashing will be implemented here
```

### `Project.js`
Represents a project container that holds tasks and team members.
```javascript
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  status: { 
    type: String, 
    enum: ['Planning', 'Active', 'Completed', 'On Hold'], 
    default: 'Planning' 
  },
  dueDate: { type: Date }
}, { timestamps: true });
```

### `Task.js`
Represents individual tasks within a project. Includes support for Kanban ordering, attachments, and comments.
```javascript
const mongoose = require('mongoose');

const attachmentSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  filename: { type: String, required: true }
}, { timestamps: true });

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true }
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  project: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  assignee: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  type: { 
    type: String, 
    enum: ['Bug', 'Feature', 'Improvement'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['To Do', 'In Progress', 'In Review', 'Done'], 
    default: 'To Do' 
  },
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High', 'Urgent'], 
    default: 'Medium' 
  },
  dueDate: { type: Date },
  attachments: [attachmentSchema],
  comments: [commentSchema],
  order: { type: Number, default: 0 } // Used for maintaining order in the Kanban board
}, { timestamps: true });
```
