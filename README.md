# StudyDesk

<p align="center">
  <img src="https://img.shields.io/badge/MERN-Stack-green" />
  <img src="https://img.shields.io/badge/React-19-blue" />
  <img src="https://img.shields.io/badge/Vite-6-646cff" />
  <img src="https://img.shields.io/badge/Express-5-black" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose%208-green" />
  <img src="https://img.shields.io/badge/Redux-Toolkit-764abc" />
</p>

StudyDesk is a personal workspace for students: plan your day, keep notes, track events and the people you deal with, and handle everyday college tasks such as attendance, GPA and exam timetables. It is a full-stack MERN app with JWT authentication, per-user data, and light and dark themes.

![StudyDesk dashboard](./screenshots/dashboard.png)

---

## Features

### Workspace
| Module | What it does |
|---|---|
| **Dashboard** | Totals, an engagement pipeline chart, a priority chart, upcoming events, recent activity and quick actions |
| **My Day** | A time-based timeline of tasks, meetings, visits, follow-ups, reminders and personal items. Each item can be Pending, Done or Skipped, with a live "NOW" marker and day-by-day navigation |
| **Notes** | Formatted notes (bold, italic, lists, headings, code) with a toolbar, tags, colours, pinning, archiving, grid/list views, and file attachments with an in-app viewer for images, PDF, video, audio and text |
| **Events** | Scheduled events with status, priority, location, reminders and formatted descriptions |
| **Engagements** | Contacts and enquiries with a status pipeline, priority, tags, follow-up dates, an "expired follow-up" filter and grid/list views |
| **Activity** | A paginated log of every create, update and delete |
| **Settings** | Profile details, an uploadable and croppable profile picture, light/dark theme, and password change |

### Campus
| Module | What it does | Saved in |
|---|---|---|
| **Attendance Calculator** | Per-subject attendance with a target %, showing how many classes you can skip or must attend | Browser |
| **GPA Calculator** | SGPA per semester and overall CGPA, credit-weighted, on a 10-point or 4.0 scale | Browser |
| **Exam Timetable** | Exams in a list or month calendar, a countdown to the next exam, and print / save as PDF | Database |
| **College Contacts** | Faculty, office, hostel and emergency contacts with search, categories, favourites, and call/email buttons | Database |

### Platform
- JWT authentication with bcrypt-hashed passwords; every API route except register/login requires a token
- All data is scoped to the logged-in user
- Global search across notes, events and engagements
- Security middleware: Helmet headers, CORS allow-list, rate limiting
- File uploads via Multer with a type allow-list and a 10 MB limit
- "Morphous Arctic Hare" design system: snow-white surfaces, frost-grey actions and a polar-charcoal sidebar, with a matching dark mode

---

## Tech Stack

| Layer | Libraries |
|---|---|
| Frontend | React 19, Vite 6, React Router 7, Redux Toolkit + redux-persist, Axios, Framer Motion, Recharts, lucide-react, react-markdown, react-hot-toast, dayjs, CSS Modules |
| Backend | Node.js, Express 5, Mongoose 8, jsonwebtoken, bcryptjs, Multer, Helmet, express-rate-limit, cors, dotenv |
| Database | MongoDB (local or Atlas) |

---

## Project Structure

```
StudyDesk/
├── backend/
│   ├── controller/     # Request handlers
│   ├── dao/            # Database queries
│   ├── middleware/     # Auth (JWT) and error handling
│   ├── model/          # Mongoose schemas
│   ├── router/         # Express routes
│   ├── uploads/        # Uploaded files (created on startup, git-ignored)
│   └── index.js        # Server entry: security, uploads, routes
├── frontend/
│   ├── public/         # Logo / favicon
│   └── src/
│       ├── components/ # Layout (Sidebar, Topbar) and UI kit (Button, Modal, RichText, FileViewer, AvatarCropper…)
│       ├── features/   # One folder per page: dashboard, myday, notes, events, leads, activity, settings, campus, auth
│       ├── redux/      # Session and theme state
│       ├── services/   # API clients
│       └── styles/     # Design tokens and global styles
├── screenshots/
└── package.json        # Root scripts (runs both servers)
```

---

## Getting Started

### Prerequisites
- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone and install
```bash
git clone https://github.com/azzamabdulkhadar/StudyDesk.git
cd StudyDesk
npm install            # root: installs concurrently
npm run install-deps   # backend and frontend
```

### 2. Configure the backend
Create `backend/.env`:
```env
PORT=3000
DB_URL=mongodb://localhost:27017/studydesk
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRES_IN=7d
BASE_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
NODE_ENV=development
```

### 3. Run
```bash
npm run dev
```
This starts the backend on port 3000 and the frontend on **http://localhost:5173**. The Vite dev server proxies `/api` and `/uploads` to the backend.

To run them separately:
```bash
npm run backend:dev    # terminal 1
npm run frontend:dev   # terminal 2
```

---

## API

All routes are prefixed with `/api/v1`. Every route except `register` and `login` needs an `Authorization: Bearer <token>` header.

| Resource | Base path | Endpoints |
|---|---|---|
| Users | `/users` | `POST /register`, `POST /login`, `GET /me`, `PATCH /me`, `PATCH /me/password` |
| Notes | `/notes` | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Events | `/events` | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Engagements | `/leads` | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| My Day | `/day-tasks` | `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Exams | `/exams` | `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| College contacts | `/college-contacts` | `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Activity | `/activity` | `GET /` |
| Upload | `/upload` | `POST /` (multipart, field `file`) |

---

## Roadmap

- Deploy (Render for the backend, Vercel for the frontend, MongoDB Atlas)
- Sync the attendance and GPA calculators to the database
- Clean up unused uploaded files
- Inline previews for Word and Excel attachments

---

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "feat: add your feature"`
4. Push and open a pull request

## License

Open source. Add your preferred license (MIT recommended).
