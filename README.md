# DSA Practice + Core Subject Exam Portal

Full-stack web app with:
- Role-based login (`admin`, `user`)
- Admin panel for DSA topics/questions + core subject exam questions
- User dashboard with topic-wise DSA tracking, notes, revision flags, and overall progress
- Timed MCQ exams for `DBMS`, `Operating System`, `Computer Networks`, `SQL`

## Tech Stack

- Backend: Node.js, Express, MongoDB, Mongoose, JWT
- Frontend: React (Vite), React Router, Axios

## Sample Logins

- Admin: `admin` / `admin123`
- User: `user` / `user123`

## Project Structure

- `backend/` - Express API + MongoDB models + seed
- `frontend/` - React app

## Run Instructions

1) Install Node.js (LTS) so `node` and `npm` are available.

2) Start MongoDB locally.

3) Backend setup:

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

4) Frontend setup (new terminal):

```bash
cd frontend
npm install
npm run dev
```

5) Open:
- Frontend: `http://localhost:5173`
- Backend Health: `http://localhost:5000/api/health`

## Key API Groups

- Auth: `/api/auth`
- Admin: `/api/admin`
- DSA User APIs: `/api/dsa`
- Exam APIs: `/api/exam`
