# RaiseU

RaiseU is a personal project that helps job seekers understand how their resume aligns with a target job description. It combines AI-generated feedback with basic ATS-oriented checks to highlight potential gaps and practical areas for improvement.

> **Project status:** Personal project under active development. Features, scoring logic, and setup instructions may change.

## What it does

- Create an account and sign in.
- Upload PDF resumes and keep multiple resume versions.
- Analyze a selected resume against a company, job title, and job description.
- Review extracted skills, matching skills, and missing skills.
- Get AI-generated feedback about resume strengths, weaknesses, and possible improvements.
- Review basic PDF readability, section, and layout signals.
- Save analyses so they can be revisited later.

RaiseU is an aid for reviewing a resume, not a guarantee of ATS performance, interview selection, or employment. Its scores are heuristic and should not be treated as an employer's actual ATS score.

## Tech stack

**Frontend**
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Axios
- Framer Motion

**Backend**
- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- PyMuPDF
- Google Gemini API
- Supabase Storage

## Repository structure

```text
.
├── frontend/       # Next.js web application
└── backend/        # FastAPI API and analysis services
```

The backend includes API routes for authentication, resume uploads, and resume analysis. Analysis services handle AI feedback, skill comparison, PDF extraction, and basic document checks.

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Python 3.10 or newer
- A PostgreSQL database
- A Google Gemini API key
- A Supabase project with a Storage bucket for resume PDFs

## Configuration

### Backend environment

Create `backend/.env` and add the following values:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
JWT_SECRET_KEY=replace-with-a-long-random-secret
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=10080
GEMINI_API_KEY=your-gemini-api-key

SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_SECRET_KEY=your-supabase-secret-key
SUPABASE_BUCKET=raiseu-resumes
```

Use your own credentials. Do not commit `.env` files, API keys, database credentials, or Supabase secret keys to Git.

The Supabase bucket must exist and the backend credentials must have the permissions required to upload and download resume files.

### Frontend environment

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

The frontend falls back to the deployed API URL when this variable is not set. Set it explicitly for local development.

## Run locally

### 1. Start the backend

From the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**macOS / Linux**
```bash
source .venv/bin/activate
```

**Windows PowerShell**
```powershell
.venv\\Scripts\\Activate.ps1
```

Install dependencies and start the API:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`. FastAPI's interactive API documentation is available at `http://localhost:8000/docs`.

### 2. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Main API routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/auth/signup` | Create an account |
| POST | `/auth/login` | Sign in and receive an access token |
| GET | `/auth/me` | Get the authenticated user |
| POST | `/resumes/upload` | Upload a PDF resume |
| GET | `/resumes` | List the user's resume versions |
| GET | `/resumes/{resume_id}/analyses` | List analyses for a resume |
| POST | `/analyze` | Analyze a resume against a job description |
| GET | `/analyses/{analysis_id}` | Retrieve a saved analysis |

Protected routes require a bearer access token. See the interactive API docs for request fields and response formats.

## Privacy and security

Resumes contain personal information. Use test documents when developing locally. Keep API credentials private, restrict access to uploaded files, and review the storage and database permissions before deploying. Do not upload someone else's resume without their permission.

## Contributing

RaiseU is currently maintained as a personal project. Bug reports, clear reproduction steps, and constructive suggestions are welcome through GitHub Issues. If you want to propose a code change, open an issue first to discuss the scope, then submit a focused pull request.

Please do not include real resumes, personal information, secrets, or production credentials in issues or pull requests.

## License

No open-source license has been added yet. Until a license is chosen and included in this repository, the source code is not granted an open-source reuse license. Please contact the maintainer before reusing or redistributing it.
