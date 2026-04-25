# WorkZen - Enterprise Work Management System

WorkZen is a premium, enterprise-grade work management system designed to streamline team collaboration, task tracking, and project analytics. It features a highly polished, deep dark mode glassmorphic UI, real-time WebSockets synchronization, and Role-Based Access Control.

![Dashboard Preview](https://via.placeholder.com/1200x600.png?text=Dashboard+Preview)

## Core Features

- **Advanced Authentication & RBAC**: Secure JWT authentication with strict route protection for Admins, Managers, and Employees.
- **Glassmorphic Kanban Board**: A stunning, 60fps drag-and-drop task board utilizing `@hello-pangea/dnd` and optimistic Redux UI updates for zero-latency interactions.
- **Real-Time Synchronization**: Instant bidirectional updates across all clients using `Socket.io`, triggering non-intrusive elegant toast notifications.
- **Dynamic Analytics Dashboard**: Bento-box styled metrics and customized neon-glowing `Recharts` for real-time task velocity and distribution analysis.
- **Admin User Management**: Centralized hub for Admins to manage roles, deactivate accounts, and monitor user activity.

## Tech Stack

**Frontend**
- **Framework**: React 18 (Vite)
- **State Management**: Redux Toolkit & React-Redux
- **Routing**: React Router v6
- **Styling**: TailwindCSS (Custom Deep OLED Dark Theme)
- **Forms**: React Hook Form + Yup
- **Drag & Drop**: `@hello-pangea/dnd`
- **Charts**: Recharts
- **Notifications**: React-Toastify
- **Real-time**: Socket.io-client
- **Icons**: Lucide React
- **Testing**: Jest + React Testing Library + Axios Mock Adapter

**Backend**
- **Environment**: Node.js & Express.js
- **Database**: MongoDB & Mongoose (ODM)
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs
- **File Uploads**: Cloudinary & Multer
- **Real-time**: Socket.io

## Local Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas URL)
- Cloudinary Account

### 1. Backend Setup
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file (see `.env.example`) and add your database and Cloudinary credentials.
4. Start the development server: `npm run dev` (Runs on `http://localhost:5000`)

### 2. Frontend Setup
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Create a `.env` file (see `.env.example`) and set the API URL.
4. Start the Vite development server: `npm run dev`

## Environment Variables (.env.example)

See the included `.env.example` file for the required environment variables for both the frontend and backend.

## Deployment Guide

### Frontend Deployment (Vercel / Netlify)
1. Push the repository to GitHub.
2. Import the project into Vercel or Netlify.
3. Set the Root Directory to `frontend`.
4. Set the Build Command to `npm run build` and the Output Directory to `dist`.
5. Add the `VITE_API_URL` environment variable pointing to your deployed backend.
6. Deploy.

### Backend Deployment (Render / Railway)
1. Connect your repository to Render/Railway.
2. Set the Root Directory to `backend`.
3. Set the Build Command to `npm install` and the Start Command to `node src/server.js`.
4. Add all environment variables (MongoDB URI, JWT Secret, Cloudinary credentials).
5. Deploy.

## Testing

To run the Jest test suites for the frontend:
```bash
cd frontend
npm test
```
*(Tests cover core UI components and simulate full integration flows regarding optimistic Redux state updates).*

---
*Built with React & Node.js by an Expert Full-Stack Developer.*
