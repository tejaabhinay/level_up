# LEVEL_UP

Skill-based teammate matching for hackathons, projects, research and quizzes.

You say what you're available for, which skills you bring and which skills you need. LEVEL_UP shows you the people in the same pool whose skills cover what you need **and** who need something you have, ranked by how well you complete each other. Send a request, and once it's accepted you get a real-time chat.

## Features

- **Mutual matching**: a match needs interest both ways, scored by how much of each side's "looking for" the other covers
- **Team requests** with live in-app notifications (and system notifications while the tab is in the background)
- **Real-time chat** with read receipts, over Socket.IO
- **Interactive sign-up**: star-field and DNA backgrounds, per-skill animations

## Stack

| Part | Tech |
| --- | --- |
| Frontend | React 19, Vite, React Router, Framer Motion, Socket.IO client |
| Backend | Node.js, Express 5, Mongoose (MongoDB), Socket.IO, JWT |

## Running it locally

You need Node.js 20+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

```bash
# backend
cd backend
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm install
npm run dev               # http://localhost:5000

# frontend, in a second terminal
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev               # http://localhost:5173
```

## Environment variables

**backend/.env**

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string that signs login tokens |
| `FRONTEND_URL` | Frontend origin(s), comma-separated. Unset allows any origin |
| `PORT` | Defaults to 5000 |

**frontend/.env**

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API address, ending in `/api` |

## Security notes

- Accounts have passwords, hashed with scrypt. Accounts created before passwords existed set theirs on their next login.
- Every API route and socket connection checks the login token; users can only read their own chats and answer requests sent to them.
- Profile links must be `http(s)` addresses, and emails are never shared with matches.

## Deploying

The frontend is a static single-page app: build with `npm run build` and serve `frontend/dist`, rewriting unknown paths to `index.html` (`frontend/vercel.json` does this on Vercel). The backend is a long-running Node server (it holds WebSocket connections), so host it on a service such as Render or Railway and set `VITE_API_URL` on the frontend to its address.
