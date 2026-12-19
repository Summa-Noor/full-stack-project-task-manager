# TaskFlow – Task Manager (MERN, session-based auth)

React + Vite + Tailwind frontend, Node/Express + MongoDB Atlas backend.
Session auth (express-session + MongoDB store), NO JWT.

```
task-manager/
├── backend/    Express API  (Routes → Controllers → Services → Models)
├── frontend/   React app
├── package.json        (one-command setup + run)
├── README.md
└── POSTMAN_GUIDE.md
```

## Step 0: Requirements
- **Node.js 18 or newer** (check with `node -v`). Download: https://nodejs.org (LTS)
- A free **MongoDB Atlas** account: https://www.mongodb.com/cloud/atlas

## Step 1: Install everything (one command)
Open a terminal inside the `task-manager` folder:

```bash
npm run setup
```
This installs the root, backend and frontend packages, including
express, mongoose, cors, express-session, connect-mongo, bcrypt, express-validator, dotenv,
react, react-router-dom, axios, tailwindcss and lucide-react.
(Manual alternative: run `npm install` inside `backend/` and again inside `frontend/`.)

## Step 2: MongoDB Atlas (5 minutes)
1. Atlas → **Create** a free **M0** cluster.
2. **Database Access** → Add Database User → username + password (use letters/numbers only, it avoids encoding problems).
3. **Network Access** → Add IP Address → **Add Current IP** (or `0.0.0.0/0` for development only).
4. **Database → Connect → Drivers** → copy the connection string.
5. Open `backend/.env` and set `MONGODB_URI`, replacing `<username>`, `<password>` and adding the database name before the `?`:
   ```
   MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.abcde.mongodb.net/task-manager?retryWrites=true&w=majority
   ```
`backend/.env` already contains a generated `SESSION_SECRET` and `CLIENT_URL`.
If `.env` is missing (hidden files), run `cp backend/.env.example backend/.env` and
`cp frontend/.env.example frontend/.env`, then edit them.

## Step 3: Run
```bash
npm run dev
```
Starts both servers:
- Backend:  http://localhost:5000   (health check: http://localhost:5000/api/v1/health)
- Frontend: http://localhost:5173   ← open this one

Success looks like: `MongoDB connected: task-manager` and `Server running on http://localhost:5000`.
(Or run them separately in two terminals: `npm run dev:backend` and `npm run dev:frontend`.)

## Step 4: Quick test
1. Sign up → you land on the dashboard. 2. Refresh → still logged in.
3. Create a few tasks, check dashboard numbers. 4. Toggle dark mode, refresh → theme is remembered.
5. Full API tests: see `POSTMAN_GUIDE.md`.

## Troubleshooting
| Problem | Fix |
|---|---|
| `MONGODB_URI is missing` / `Invalid scheme` | You did not replace the placeholder in `backend/.env`. |
| `Server selection timed out` / `ECONNREFUSED` | Atlas → Network Access: add your IP. |
| `bad auth` / `Authentication failed` | Wrong DB username/password. Special characters in the password must be URL-encoded (`@` → `%40`). |
| Login works but you are logged out on refresh | Open the app as `http://localhost:5173` and keep the API as `localhost` too. Do NOT mix `localhost` and `127.0.0.1`. |
| CORS error in browser console | `CLIENT_URL` in `backend/.env` must equal the frontend address exactly (`http://localhost:5173`, no trailing slash). Restart the backend after editing `.env`. |
| `Port 5173 is already in use` | Close the other Vite process. The port is fixed so CORS keeps matching. |
| `Port 5000 already in use` | Change `PORT` in `backend/.env` AND `VITE_API_URL` in `frontend/.env`, then restart both. |
| `bcrypt` fails to install | Install build tools (Windows: `npm i -g windows-build-tools` is outdated; install "Desktop development with C++" via Visual Studio Build Tools) or switch to `bcryptjs`: `npm i bcryptjs` in backend and change `import bcrypt from "bcrypt"` to `"bcryptjs"` in `src/services/auth.service.js`. |
| Changed `frontend/.env` but nothing changed | Restart `npm run dev`. Vite reads env files only on start. |

## Notes for production
Set `NODE_ENV=production` (enables secure cookies, requires HTTPS), use a fresh `SESSION_SECRET`,
restrict Atlas network access, and serve frontend + API under the same site (or use `sameSite: "none"` + HTTPS).
