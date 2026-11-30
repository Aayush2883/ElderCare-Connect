# ElderCare Connect

A MERN stack web application that connects elderly patients and their families with verified caregivers (nurses, physiotherapists, personal attendants, and post-hospital recovery assistants).

## Tech Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth & Uploads:** JWT, bcryptjs, Multer, Cloudinary (with local disk fallback)
- **Email:** Nodemailer (falls back to console logs when SMTP is not configured)
- **Testing & CI:** Node.js built-in test runner (`node:test`), GitHub Actions

## Project Structure

```text
eldercare-connect/
├── .github/workflows/        # CI workflow (runs backend tests on push & PR)
├── package.json              # Root scripts to run client, server, and tests
├── backend/
│   ├── config/               # MongoDB connection setup
│   ├── controllers/          # Route handlers
│   ├── middleware/           # Auth, validation, rate-limiting, upload, error handling
│   ├── models/               # Mongoose schemas
│   ├── routes/               # Express API routes
│   ├── services/             # Email service
│   ├── templates/            # HTML email templates
│   ├── tests/                # Unit & integration tests + helpers/fixtures
│   ├── utils/                # File helpers and DB seeder
│   ├── app.js                # Express app factory
│   ├── server.js             # Server entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/       # Shared UI components and route guards
    │   ├── context/          # AuthContext
    │   ├── layouts/          # Dashboard layouts
    │   ├── pages/            # Public, patient, caregiver, and admin pages
    │   ├── routes/           # Route definitions
    │   └── services/         # Axios API client
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- MongoDB (local instance on port `27017` or a MongoDB Atlas URI)

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Aayush2883/ElderCare-Connect.git
   cd ElderCare-Connect
   ```

2. **Install dependencies:**
   ```bash
   npm install
   npm install --prefix backend
   npm install --prefix frontend
   ```

3. **Configure environment variables:**
   Copy `backend/.env.example` to `backend/.env` and fill in your values:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/eldercare-connect
   JWT_SECRET=your_jwt_secret
   BACKEND_URL=http://localhost:5000
   FRONTEND_URL=http://localhost:3000
   ```

4. **Run the app:**
   ```bash
   npm run dev
   ```
   - Backend API: `http://localhost:5000`
   - Frontend: `http://localhost:5173`

## Seeding & Demo Accounts

If the database has no users on startup, the server automatically seeds sample data. You can also re-seed manually:

```bash
npm run seed
```

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@eldercare.com` | `admin123` |
| Patient / Family | `user@eldercare.com` | `user123` |
| Caregiver | `nurse1@eldercare.com` | `caregiver123` |

## API Endpoints

### Auth (`/api/auth`)
- `POST /register` — Register a user or caregiver
- `POST /login` — Authenticate and receive a JWT
- `GET /profile` — Get current user profile (protected)
- `GET /verify-email/:token` — Verify email address
- `POST /resend-verification` — Resend verification email
- `POST /upload-degree` — Upload caregiver degree document (protected)
- `GET /users` — List all users (admin)
- `DELETE /users/:id` — Delete a user (admin)

### Patients (`/api/patients`)
- `POST /` — Create a patient profile
- `GET /` — List patients for current user (or all for admin)
- `GET /:id` — Get patient details
- `PUT /:id` — Update patient details
- `DELETE /:id` — Delete patient profile

### Caregivers (`/api/caregivers`)
- `GET /` — List caregivers (supports `specialization` and `serviceArea` filters)
- `POST /` — Create or update caregiver profile (caregiver)
- `GET /:id` — Get caregiver details
- `PUT /:id` — Update caregiver profile
- `PUT /:id/verify` — Approve or reject caregiver verification (admin)

### Services (`/api/services`)
- `GET /` — List available care services
- `POST /`, `PUT /:id`, `DELETE /:id` — Manage services (admin)

### Bookings (`/api/bookings`)
- `POST /` — Create a booking
- `GET /` — List bookings for the logged-in user/caregiver (or all for admin)
- `GET /:id` — Get booking details
- `PUT /:id/status` — Update booking status (`pending` -> `accepted` -> `ongoing` -> `completed` / `cancelled`)
- `DELETE /:id` — Delete a booking (admin)
- `GET /admin/analytics` — Platform stats and monthly booking metrics (admin)

### Care Notes & Reviews (`/api/care-notes`, `/api/reviews`)
- `POST /api/care-notes` — Add a care note to a booking (caregiver)
- `GET /api/care-notes/booking/:bookingId` — View care notes for a booking
- `POST /api/reviews` — Submit a rating and review (patient/user)
- `GET /api/reviews` — List caregiver reviews

## Running Tests

Backend unit and API integration tests live under `backend/tests/`. They use Node's built-in test runner (`node --test`) with a Supertest-style HTTP helper (`backend/tests/helpers/testFramework.js`) and never touch the production database.

```bash
# Run all tests with coverage
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run with coverage report
npm run test:coverage
```

GitHub Actions (`.github/workflows/tests.yml`) runs `npm test` in `backend/` on pushes and pull requests to `main`/`master`.

## Deployment

### Backend (Render)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `node server.js`
- **Environment Variables:** `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`

### Frontend (Netlify)
- **Base Directory:** `frontend`
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- Make sure `frontend/public/_redirects` points `/api/*` to your deployed backend URL.
