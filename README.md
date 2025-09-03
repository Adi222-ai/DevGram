**DevConnect Monorepo**
- **Backend (Django):** `DJANGO/socialmedia`
- **Web (React + Vite):** `React-vite/react`
- **Mobile (Expo/React Native):** `React-Native/devconnect`

**One-Command Dev**
- Run all three together: `npm run dev` (or `powershell -ExecutionPolicy Bypass -File .\start-all.ps1`)
- Quiet mode (URLs + errors only): `npm run dev:quiet` (or `.\start-all.ps1 -Quiet`)
- Services started:
  - Backend: `http://localhost:8000`
  - Web: Vite dev server (default `http://localhost:5173`)
  - Mobile: Expo Dev Tools (terminal/QR, Metro on port 8081)

**Python Virtual Environment**
- Create venv: `python -m venv venv`
- Activate (PowerShell): `.\venv\Scripts\Activate.ps1`
- Activate (CMD): `.\venv\Scripts\activate.bat`
- Activate (Git Bash): `source venv/Scripts/activate`

**Backend (Django)**
- Install deps: `pip install -r DJANGO/socialmedia/requirements.txt`
- Migrate DB: `cd DJANGO/socialmedia && python manage.py migrate`
- Create admin: `python manage.py createsuperuser`
- Run dev server: `python manage.py runserver 0.0.0.0:8000`
- Admin portal: `http://localhost:8000/admin/`
- Notes:
  - DB: SQLite file `DJANGO/socialmedia/db.sqlite3`
  - Media uploads: `DJANGO/socialmedia/media/`
  - CORS is enabled for local development.

**Web (React + Vite)**
- Install deps: `cd React-vite/react && npm install`
- Run dev: `npm run dev` then open the printed localhost URL (defaults to `5173`).

**Mobile (Expo/React Native)**
- Install deps: `cd React-Native/devconnect && npm install`
- Start Expo: `npm start`
- Open on device/emulator: press `a` (Android), `i` (iOS), or scan QR in Expo Go.

**Run Individually**
- Backend: `cd DJANGO/socialmedia && python manage.py runserver 0.0.0.0:8000`
- Web: `cd React-vite/react && npm run dev`
- Mobile: `cd React-Native/devconnect && npm start`

**Orchestrator Script**
- `start-all.ps1` spawns three background jobs and streams logs with prefixes `[backend]`, `[web]`, `[mobile]`.
- Stop all with `Ctrl+C` once.

**Troubleshooting**
- Port busy: change ports (Django `runserver 0.0.0.0:8001`, Vite via `--port`, Expo picks next free port) and/or update `start-all.ps1`.
- Python path: the script prefers `venv\Scripts\python.exe` if present, else `python` from PATH.

