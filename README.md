# ScamShield - Scam Prevention for Senior Citizens

A full-stack web application that helps senior citizens learn about common scams and how to protect themselves.

**Tech Stack:** Python (FastAPI) backend + React (Vite) frontend + Google OAuth

---

## Quick Start

### Prerequisites

- **Python 3.9+** — [Download Python](https://www.python.org/downloads/)
- **Node.js 18+** — [Download Node.js](https://nodejs.org/)
- **Google OAuth credentials** — See "Google OAuth Setup" below

### 1. Backend Setup

```bash
# Navigate to the backend folder
cd backend

# Create a virtual environment (isolated Python installation)
python3 -m venv venv

# Activate the virtual environment
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

# Install Python dependencies
pip install -r requirements.txt

# Copy the example environment file and fill in your credentials
cp .env.example .env
# Edit .env with your Google OAuth credentials (see below)

# Start the backend server
uvicorn main:app --reload
```

The backend will be running at: **http://localhost:8000**
API documentation at: **http://localhost:8000/docs**

### 2. Frontend Setup

```bash
# Open a NEW terminal and navigate to the frontend folder
cd frontend

# Install JavaScript dependencies
npm install

# Start the frontend development server
npm run dev
```

The frontend will be running at: **http://localhost:5173**

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth 2.0 Client ID**
5. Set application type to **Web application**
6. Add to **Authorized JavaScript origins**: `http://localhost:5173`
7. Add to **Authorized redirect URIs**: `http://localhost:8000/auth/google/callback`
8. Copy the **Client ID** and **Client Secret**
9. Paste them into your `backend/.env` file

---

## Project Structure

```
scam-prevention-python-react/
├── backend/                    # Python FastAPI server
│   ├── main.py                 # App entry point, API routes
│   ├── auth.py                 # Google OAuth authentication
│   ├── models.py               # Database table definitions
│   ├── database.py             # Database connection setup
│   ├── scam_data.py            # Scam prevention content
│   ├── requirements.txt        # Python dependencies
│   └── .env.example            # Environment variable template
├── frontend/                   # React application
│   ├── src/
│   │   ├── main.jsx            # App entry point
│   │   ├── App.jsx             # Root component with routing
│   │   ├── components/         # UI components
│   │   │   ├── Login.jsx       # Login page + OAuth callback
│   │   │   ├── Dashboard.jsx   # Main dashboard
│   │   │   ├── ScamList.jsx    # Browse all scam types
│   │   │   ├── ScamDetail.jsx  # Detailed scam info
│   │   │   ├── EmergencyContacts.jsx  # Help resources
│   │   │   └── Navbar.jsx      # Navigation bar
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx # Authentication state management
│   │   └── styles/
│   │       └── App.css         # All application styles
│   ├── index.html              # HTML entry point
│   ├── package.json            # Node.js dependencies
│   └── vite.config.js          # Vite build tool config
├── .gitignore                  # Files git should ignore
└── README.md                   # This file
```

## Features

- Google OAuth login (no passwords to remember)
- Dashboard with daily safety tips
- 6 detailed scam type guides with warning signs and protection tips
- Emergency contacts with clickable phone numbers
- Senior-friendly design (large text, high contrast, simple navigation)
- Responsive layout (works on phones, tablets, and desktops)

## Learning Notes

Every file in this project is heavily commented to explain:
- **What** the code does
- **Why** it's written that way
- **How** the concepts work (React hooks, API routes, OAuth flow, etc.)

Start reading from these files to understand the flow:
1. `backend/main.py` — How the API server works
2. `frontend/src/main.jsx` — How the React app starts
3. `frontend/src/App.jsx` — How routing and page navigation works
4. `frontend/src/contexts/AuthContext.jsx` — How login state is managed
