"""
main.py — The MAIN entry point for our FastAPI backend server.

WHAT THIS FILE DOES:
    1. Creates the FastAPI application
    2. Sets up CORS (allows our React frontend to talk to this backend)
    3. Registers API routes (endpoints) from other files
    4. Creates the database tables when the server starts
    5. Defines API endpoints for scam prevention content

HOW TO RUN THIS SERVER:
    cd backend
    source venv/bin/activate          # Activate virtual environment
    uvicorn main:app --reload         # Start the server with auto-reload

    The server will be available at: http://localhost:8000
    API documentation (auto-generated): http://localhost:8000/docs

WHAT IS AN API?
    An API (Application Programming Interface) is how our React frontend
    communicates with this Python backend. The frontend sends HTTP requests
    (GET, POST, etc.) and the backend responds with JSON data.

    Think of it like a restaurant:
    - The frontend is the customer placing an order
    - The API is the waiter carrying the order
    - The backend is the kitchen preparing the food
    - The database is the pantry where ingredients are stored
"""

# FastAPI — Our web framework (handles HTTP requests and responses)
from fastapi import FastAPI

# CORSMiddleware — Handles Cross-Origin Resource Sharing
from fastapi.middleware.cors import CORSMiddleware

# Import our database setup and models
from database import engine, Base

# Import our authentication routes (Google OAuth)
from auth import router as auth_router

# Import our scam prevention content
from scam_data import SCAM_TYPES, QUICK_TIPS, EMERGENCY_CONTACTS

# =============================================================================
# CREATE THE APPLICATION
# FastAPI() creates our web application instance.
# The parameters below appear in the auto-generated API docs at /docs
# =============================================================================
app = FastAPI(
    title="Scam Prevention for Seniors",          # Name shown in API docs
    description="An educational API to help senior citizens protect from scams",
    version="1.0.0",                               # Version number
)

# =============================================================================
# CORS (Cross-Origin Resource Sharing)
#
# WHAT IS CORS?
#   By default, web browsers block requests between different domains.
#   Our frontend (localhost:5173) and backend (localhost:8000) are different
#   "origins" (different port = different origin).
#
#   CORS tells the browser: "It's OK, I trust requests from these origins."
#
# WITHOUT CORS:
#   Frontend (localhost:5173) → Backend (localhost:8000) = BLOCKED by browser
#
# WITH CORS:
#   Frontend (localhost:5173) → Backend (localhost:8000) = ALLOWED
#
# WHY IS THIS NEEDED?
#   It's a security feature. Without CORS, any random website could make
#   requests to your bank's API using your logged-in session. CORS prevents
#   this by requiring the server to explicitly allow certain origins.
# =============================================================================
app.add_middleware(
    CORSMiddleware,
    # Which frontend URLs are allowed to make requests to this backend
    allow_origins=[
        "http://localhost:5173",    # Vite dev server (React frontend)
        "http://localhost:3000",    # Alternative React dev server port
    ],
    allow_credentials=True,         # Allow cookies to be sent with requests
    allow_methods=["*"],            # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],            # Allow all headers
)

# =============================================================================
# CREATE DATABASE TABLES
#
# Base.metadata.create_all() looks at all our model classes (like User in
# models.py) and creates the corresponding tables in the database IF they
# don't already exist. It's safe to call multiple times.
#
# We import models here to make sure Python has loaded the model classes
# BEFORE we try to create tables. Without this import, SQLAlchemy wouldn't
# know about our User model.
# =============================================================================
import models  # noqa: F401 — This import has a side effect (registers models)
Base.metadata.create_all(bind=engine)  # Create all tables in the database

# =============================================================================
# REGISTER ROUTES
#
# app.include_router() adds all the routes from auth.py to our app.
# prefix="/auth" means all routes in auth.py will start with /auth.
# For example, a route defined as @router.get("/google/login") becomes
# accessible at /auth/google/login.
# tags=["Authentication"] groups these routes in the API docs.
# =============================================================================
app.include_router(
    auth_router,               # The router object from auth.py
    prefix="/auth",            # All auth routes start with /auth
    tags=["Authentication"],   # Group name in API docs at /docs
)


# =============================================================================
# API ROUTES — Endpoints for scam prevention content
#
# WHAT IS A ROUTE?
#   A route is a URL pattern that our server responds to.
#   @app.get("/scams") means: "When someone visits /scams, run this function."
#
# WHAT IS A DECORATOR (@)?
#   The @ symbol is a "decorator" — it modifies the function below it.
#   @app.get("/scams") tells FastAPI: "Register this function to handle
#   GET requests to the /scams URL."
# =============================================================================


@app.get("/", tags=["General"])
async def root():
    """
    Root endpoint — Returns a welcome message.

    This is the simplest possible endpoint. When someone visits
    http://localhost:8000/ in their browser, they'll see this message.

    RETURNS:
        dict: A welcome message with basic API info
              FastAPI automatically converts Python dicts to JSON
    """
    return {
        "message": "Welcome to the Scam Prevention API",
        "description": "Helping seniors stay safe from scams",
        "docs_url": "/docs",  # Where to find the API documentation
    }


@app.get("/api/scams", tags=["Scam Prevention"])
async def get_all_scams():
    """
    Get a list of all scam types with their summaries.

    This endpoint returns a simplified version of each scam type
    (just id, title, icon, severity, and summary). This is used on the
    frontend's main dashboard to show a grid of scam categories.

    WHY NOT RETURN EVERYTHING?
        Returning full details for ALL scams at once would be a lot of data.
        Instead, we return summaries here and full details in the next endpoint.
        This pattern is common in APIs — list view vs. detail view.

    RETURNS:
        dict: A list of scam summaries
    """
    # Create a simplified list with only the fields needed for the overview
    # This is called a "list comprehension" — a compact way to build a list
    # It's equivalent to:
    #   summaries = []
    #   for scam in SCAM_TYPES:
    #       summaries.append({...})
    summaries = [
        {
            "id": scam["id"],
            "title": scam["title"],
            "icon": scam["icon"],
            "severity": scam["severity"],
            "summary": scam["summary"],
        }
        for scam in SCAM_TYPES  # Loop through each scam in our data
    ]
    return {"scams": summaries, "total": len(summaries)}


@app.get("/api/scams/{scam_id}", tags=["Scam Prevention"])
async def get_scam_detail(scam_id: str):
    """
    Get detailed information about a specific scam type.

    PARAMETERS:
        scam_id (str): The unique ID of the scam (e.g., "phone-scams")
                       This comes from the URL: /api/scams/phone-scams

    The {scam_id} in the route is called a "path parameter."
    FastAPI automatically extracts it from the URL and passes it
    to this function.

    RETURNS:
        dict: Full scam details including warning signs and protection tips
        404:  If the scam_id doesn't match any known scam type
    """
    # Search through our scam data for the requested ID
    # next() returns the first item that matches, or None if no match
    # This is more efficient than looping through the entire list
    scam = next(
        (s for s in SCAM_TYPES if s["id"] == scam_id),  # Generator expression
        None  # Default value if nothing is found
    )

    # If no scam was found with that ID, return a 404 error
    if not scam:
        # In a real app, you'd raise an HTTPException here
        # For simplicity, we return an error message
        return {"error": "Scam type not found", "scam_id": scam_id}

    # Return the full scam details
    return scam


@app.get("/api/tips", tags=["Scam Prevention"])
async def get_safety_tips():
    """
    Get all quick safety tips.

    These short, memorable tips are displayed on the dashboard as a
    "tip of the day" or in a rotating carousel. They're designed to be
    easy to remember and share with friends and family.

    RETURNS:
        dict: A list of safety tips with their categories
    """
    return {"tips": QUICK_TIPS, "total": len(QUICK_TIPS)}


@app.get("/api/tips/random", tags=["Scam Prevention"])
async def get_random_tip():
    """
    Get a random safety tip (Tip of the Day feature).

    Each time the user visits the dashboard, they see a different tip.
    This uses Python's random module to pick one.

    RETURNS:
        dict: A single random safety tip
    """
    # Import random module — provides functions for random number generation
    import random

    # random.choice() picks one random item from a list
    tip = random.choice(QUICK_TIPS)
    return {"tip": tip}


@app.get("/api/emergency-contacts", tags=["Scam Prevention"])
async def get_emergency_contacts():
    """
    Get a list of emergency contacts and reporting resources.

    These are real, official organizations that seniors can contact
    if they've been scammed or suspect a scam. Having these readily
    available could prevent someone from losing money.

    RETURNS:
        dict: A list of emergency contacts with phone numbers and websites
    """
    return {"contacts": EMERGENCY_CONTACTS, "total": len(EMERGENCY_CONTACTS)}


@app.get("/api/health", tags=["General"])
async def health_check():
    """
    Health check endpoint — Used to verify the server is running.

    This is a common pattern in web applications. Monitoring tools,
    load balancers, and deployment systems regularly check this endpoint
    to make sure the server is alive and responding.

    RETURNS:
        dict: A simple "healthy" status message
    """
    return {"status": "healthy", "message": "Server is running"}
