# ExperimentIQ
### A/B Testing, Experiment Analysis & Decision Intelligence Platform

ExperimentIQ is a premium, enterprise-grade full-stack web application designed for digital product analysts and growth engineers. It automates A/B testing evaluations and statistical hypothesis computations, replacing manual spreadsheets with instant, science-backed product insights.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React (Vite), Tailwind CSS v4, Recharts, Lucide React
- **Backend**: FastAPI (Python), Pandas, NumPy, SciPy (stats)
- **Database ORM**: SQLAlchemy (MySQL with SQLite automatic fallback)
- **Reporting**: ReportLab (PDF) and Python CSV stream

---

## 📂 Project Structure

```
experiment-iq/
├── backend/
│   ├── app/
│   │   ├── routes/              # FastAPI Router Modules (Auth, Analytics, Data, Stats)
│   │   ├── services/            # Core Computation Engines (Pandas, SciPy, ReportLab)
│   │   ├── config.py            # JWT and Database Connection configurations
│   │   ├── database.py          # SQLAlchemy Session setup (MySQL with SQLite fallback)
│   │   ├── models.py            # Database relational models
│   │   └── schemas.py           # Pydantic validation structures
│   ├── tests/                   # PyTest automated mathematical checks
│   └── main.py                  # API Server entry point and database seeding
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable dashboard and page components
│   │   ├── App.jsx              # Coordinate state and navigation
│   │   ├── index.css            # Tailwind global stylesheet and Glassmorphism overrides
│   │   └── main.jsx             # React entry point
│   ├── package.json
│   └── vite.config.js           # Vite server proxy configs
└── data/                        # Sample A/B test CSV files for easy uploads
```

---

## 🗄️ Database Schema (MySQL)

We define four tables under the relational schema:

### 1. `users`
Tracks analyst credentials.
- `id` (INT, Primary Key)
- `email` (VARCHAR(255), Unique, Indexed)
- `hashed_password` (VARCHAR(255))
- `full_name` (VARCHAR(255))
- `created_at` (DATETIME)

### 2. `experiments`
Tracks A/B test metadata.
- `id` (INT, Primary Key)
- `name` (VARCHAR(255), Indexed)
- `description` (VARCHAR(1000))
- `status` (VARCHAR(50)) - *Draft, Running, Completed, Archived*
- `version_a` (VARCHAR(50)) - *Control Name*
- `version_b` (VARCHAR(50)) - *Variant Name*
- `start_date` (DATETIME)
- `end_date` (DATETIME)
- `owner_id` (INT, Foreign Key to `users.id`)

### 3. `datasets`
Links uploaded sheets to experiments.
- `id` (INT, Primary Key)
- `experiment_id` (INT, Foreign Key to `experiments.id` with CASCADE deletion)
- `filename` (VARCHAR(255))
- `row_count` (INT)
- `uploaded_at` (DATETIME)

### 4. `dataset_records`
Holds raw tabular events for conversions and financial logs.
- `id` (INT, Primary Key)
- `dataset_id` (INT, Foreign Key to `datasets.id` with CASCADE deletion)
- `user_id` (VARCHAR(255)) - *Identity of the end-user in the experiment*
- `version` (VARCHAR(50)) - *'A' (Control) or 'B' (Variant)*
- `converted` (BOOLEAN) - *True if user completed the conversion goal*
- `device_type` (VARCHAR(50)) - *Desktop, Mobile, Tablet*
- `user_segment` (VARCHAR(50)) - *New, Returning*
- `revenue` (FLOAT) - *Sales amount attributed to the user (defaults to 0.0)*

---

## 🔌 API Routes Documentation

All endpoints are prefix-routed under `/api`:

### 🔐 Authentication (`/api/auth`)
- `POST /signup`: Register a new analyst account.
- `POST /login`: Standard OAuth2 Password Form request. Returns JWT access token.
- `GET /profile` `[SECURED]`: Returns logged-in user profile.

### 🧪 Experiment Manager (`/api/experiments`) `[SECURED]`
- `GET /`: Retrieve user-owned A/B tests.
- `POST /`: Create a new experiment card.
- `GET /{id}`: Fetch experiment metadata details.
- `PUT /{id}`: Edit names, tags, status, or date coordinates.
- `DELETE /{id}`: Delete an experiment and purge its record databases.

### 📊 Performance Analytics (`/api/analytics`) `[SECURED]`
- `GET /summary/{experiment_id}`: Returns conversion totals, conversion rates, uplifts, and average revenue aggregates comparing A and B.
- `GET /segments/{experiment_id}`: Returns conversion rate breakdowns for Device Type and User Segment, mapping segment significance indices.
- `GET /trends/{experiment_id}`: Returns daily conversion trend lines distributed over a 14-day timeline.

### 🧮 Statistical Engine (`/api/statistics`) `[SECURED]`
- `GET /significance/{experiment_id}`: Calculates Two-Proportion Z-Test z-score, p-value, and confidence intervals for A/B conversion rates, plus Welch's T-Test for Revenue.
- `GET /insights/{experiment_id}`: Evaluates mathematical metrics against business decision rules (e.g. significance triggers, uplift ratios) to output recommendations.

### 📂 File Upload Router (`/api/data`) `[SECURED]`
- `POST /preview`: Stateless file parser. Reads CSV or Excel and returns first 10 rows without database commits.
- `POST /upload/{experiment_id}`: Commits file columns into MySQL database records, auto-detects fields, and sets status to Running.

### 📥 Reports Downloader (`/api/reports`) `[SECURED]`
- `GET /pdf/{experiment_id}`: Formats and compiles a multi-page PDF decision report with ReportLab.
- `GET /csv/{experiment_id}`: Streams a clean raw CSV report containing calculations.

---

## 🚀 Setup & Installation

Follow these steps to run the stack on your Windows machine:

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm

### 1. Database Configuration
By default, the backend connects to MySQL on localhost:
- **Host**: `localhost:3306`
- **Username**: `root`
- **Password**: `password`
- **Database**: `experiment_iq`

If the MySQL service is stopped or credentials differ, the app **automatically falls back to SQLite** (`sqlite:///./experiment_iq.db`) so you can test it immediately without configuration.

To supply custom connection strings:
Create a `.env` file in the `backend/` folder:
```env
DATABASE_URL=mysql+pymysql://YOUR_USER:YOUR_PASSWORD@localhost:3306/YOUR_DB_NAME
```

### 2. Backend Installation
1. Open PowerShell and navigate to the backend directory:
   ```powershell
   cd backend
   ```
2. Activate the virtual environment:
   ```powershell
   venv\Scripts\Activate
   ```
3. Run the FastAPI development server:
   ```powershell
   uvicorn main:app --reload --port 8000
   ```
   *The server runs on http://127.0.5.1:8000. API docs are available at http://127.0.5.1:8000/docs.*

### 3. Frontend Installation
1. Open a new PowerShell terminal and navigate to the frontend directory:
   ```powershell
   cd frontend
   ```
2. Launch Vite development dev server:
   ```powershell
   npm run dev
   ```
   *The React app starts on http://localhost:5173. It includes a dev proxy to fetch `/api/*` requests from port 8000.*

---

## 🧪 Seeding & Play Instructions

1. Once both servers are active, open http://localhost:5173.
2. Click **"View Demo Workspace"**. This triggers a login payload bypass, connects you as `demo@experimentiq.com`, and loads a completed A/B experiment (`SaaS Hero Headline Redesign`) populated with 300 data rows.
3. Browse the Overview, Analytics charts, Statistics significance thresholds, Segment matrices, and download the report PDF.
4. To test custom files, go to **Settings** and click **"Download Sample CSV"** to save a test template, create a new experiment, and upload your CSV.
