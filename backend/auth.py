"""
auth.py — Handles Google OAuth authentication (login/signup).

WHAT IS OAUTH?
    OAuth is a way to let users log in using their existing Google account
    instead of creating a new username/password for our app.

    The flow works like this:
    1. User clicks "Sign in with Google" on our React frontend
    2. Google shows a login popup and asks "Allow this app to see your info?"
    3. User says "Yes" → Google gives us a temporary "authorization code"
    4. We send that code to Google's servers to get the user's info (email, name)
    5. We create a JWT token (digital ID card) so the user stays logged in

WHAT IS A JWT (JSON Web Token)?
    A JWT is like a stamped wristband at an event:
    - When you log in, we give you a wristband (JWT)
    - Each time you make a request, you show your wristband
    - We check if the wristband is valid (not expired, not tampered with)
    - If valid, we know who you are without asking you to log in again
"""

# os — Lets us read environment variables (from .env file)
import os

# datetime/timedelta — For setting token expiration times
from datetime import datetime, timedelta

# FastAPI imports
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse

# SQLAlchemy imports for database queries
from sqlalchemy.orm import Session

# httpx — For making HTTP requests to Google's servers
import httpx

# jose — For creating and verifying JWT tokens
from jose import jwt

# dotenv — Loads variables from .env file into os.environ
from dotenv import load_dotenv

# Our own modules
from database import get_db
from models import User

# =============================================================================
# LOAD CONFIGURATION
# load_dotenv() reads the .env file and makes its values available via os.getenv()
# =============================================================================
load_dotenv()

# Read configuration from environment variables
# These come from the .env file (copied from .env.example)
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "fallback-secret-change-me")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# =============================================================================
# JWT CONFIGURATION
# =============================================================================
JWT_ALGORITHM = "HS256"          # The encryption algorithm for JWT tokens
JWT_EXPIRATION_HOURS = 24        # Tokens expire after 24 hours

# =============================================================================
# GOOGLE OAUTH URLs
# These are Google's official endpoints for the OAuth flow
# =============================================================================
GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"

# =============================================================================
# API ROUTER
# A "router" groups related API endpoints together.
# All routes defined here will be prefixed with "/auth" (set in main.py)
# =============================================================================
router = APIRouter()


def create_jwt_token(user_id: int, email: str) -> str:
    """
    Create a JWT token for an authenticated user.

    PARAMETERS:
        user_id (int): The user's database ID (e.g., 1, 2, 3)
        email (str):   The user's email address

    RETURNS:
        str: A JWT token string that looks like:
             "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOi..."

    HOW IT WORKS:
        1. We create a "payload" (data to embed in the token)
        2. We set an expiration time (so stolen tokens don't work forever)
        3. We sign it with our secret key (so nobody can forge tokens)
    """
    # Calculate when this token should expire
    expire = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)

    # The payload is the data stored INSIDE the token
    # Anyone can READ this data, but they can't MODIFY it without our secret key
    payload = {
        "sub": str(user_id),  # "sub" = subject (who this token is for)
        "email": email,        # The user's email
        "exp": expire,         # When this token expires
    }

    # Sign and encode the payload into a JWT string
    # jwt.encode() takes: (data, secret_key, algorithm)
    token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return token


def verify_jwt_token(token: str) -> dict:
    """
    Verify and decode a JWT token.

    PARAMETERS:
        token (str): The JWT token string to verify

    RETURNS:
        dict: The decoded payload (user_id, email, etc.) if valid

    RAISES:
        HTTPException: If the token is invalid, expired, or tampered with
    """
    try:
        # jwt.decode() checks:
        #   1. Is the signature valid? (not tampered with)
        #   2. Has the token expired?
        #   3. Can it be decoded properly?
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.JWTError:
        # If ANYTHING is wrong with the token, reject it
        # 401 means "Unauthorized" — the user needs to log in again
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Please log in again.",
        )


# =============================================================================
# ROUTE: GET /auth/google/login
# Step 1 of OAuth: Redirect the user to Google's login page
# =============================================================================
@router.get("/google/login")
async def google_login():
    """
    Redirect the user to Google's OAuth consent screen.

    WHAT HAPPENS:
        1. User clicks "Sign in with Google" on our frontend
        2. Frontend calls this endpoint
        3. We redirect them to Google's login page
        4. Google asks "Allow this app to see your email?"
        5. User clicks "Allow"
        6. Google redirects back to our /auth/google/callback endpoint

    THE URL PARAMETERS:
        - client_id:     Our app's ID (from Google Cloud Console)
        - redirect_uri:  Where Google should send the user AFTER they log in
        - response_type: "code" means we want an authorization code
        - scope:         What info we want (email + profile info)
    """
    # Build the Google OAuth URL with our app's details
    # The user's browser will be redirected to this URL
    redirect_uri = "http://localhost:8000/auth/google/callback"
    google_auth_url = (
        f"{GOOGLE_AUTH_URL}"
        f"?client_id={GOOGLE_CLIENT_ID}"
        f"&redirect_uri={redirect_uri}"
        f"&response_type=code"
        f"&scope=email profile"  # We want access to email and profile info
    )
    # RedirectResponse sends the user's browser to Google's login page
    return RedirectResponse(url=google_auth_url)


# =============================================================================
# ROUTE: GET /auth/google/callback
# Step 2 of OAuth: Google sends the user back here with an authorization code
# =============================================================================
@router.get("/google/callback")
async def google_callback(code: str, db: Session = Depends(get_db)):
    """
    Handle Google's OAuth callback after user grants permission.

    PARAMETERS:
        code (str):      The authorization code from Google (in the URL)
        db (Session):    Database session (automatically provided by FastAPI)

    WHAT HAPPENS:
        1. Google redirected the user here with a "code" in the URL
        2. We exchange that code for an "access token" (proves the user said OK)
        3. We use the access token to get the user's info from Google
        4. We create or find the user in our database
        5. We create a JWT token and send the user back to our frontend
    """
    # The URL where Google should send the user back to
    redirect_uri = "http://localhost:8000/auth/google/callback"

    # -------------------------------------------------------------------------
    # STEP 2a: Exchange the authorization code for an access token
    # This is a server-to-server call (our backend → Google's servers)
    # -------------------------------------------------------------------------
    async with httpx.AsyncClient() as client:
        # POST request to Google's token endpoint
        token_response = await client.post(
            GOOGLE_TOKEN_URL,
            data={
                "code": code,                          # The code Google gave us
                "client_id": GOOGLE_CLIENT_ID,         # Our app's ID
                "client_secret": GOOGLE_CLIENT_SECRET, # Our app's secret
                "redirect_uri": redirect_uri,          # Must match what we sent before
                "grant_type": "authorization_code",    # The type of exchange
            },
        )

    # Parse the response as JSON
    token_data = token_response.json()

    # Check if Google returned an error
    if "error" in token_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to get access token from Google: {token_data['error']}",
        )

    # Extract the access token (our "key" to get user info)
    access_token = token_data["access_token"]

    # -------------------------------------------------------------------------
    # STEP 2b: Use the access token to get the user's profile info from Google
    # -------------------------------------------------------------------------
    async with httpx.AsyncClient() as client:
        # GET request to Google's userinfo endpoint
        # The access token goes in the Authorization header
        userinfo_response = await client.get(
            GOOGLE_USERINFO_URL,
            headers={"Authorization": f"Bearer {access_token}"},
        )

    # Parse the user's info
    userinfo = userinfo_response.json()

    # Extract the fields we need
    google_id = userinfo["id"]           # Google's unique ID for this user
    email = userinfo["email"]            # User's email address
    name = userinfo.get("name", "")      # User's display name (might be empty)
    picture = userinfo.get("picture", "")  # URL to profile picture

    # -------------------------------------------------------------------------
    # STEP 2c: Find or create the user in our database
    # -------------------------------------------------------------------------
    # Check if this Google user already has an account in our app
    # .filter() is like SQL WHERE: SELECT * FROM users WHERE google_id = '...'
    # .first() returns the first match, or None if no match
    user = db.query(User).filter(User.google_id == google_id).first()

    if not user:
        # First time logging in — create a new account
        user = User(
            email=email,
            name=name,
            picture=picture,
            google_id=google_id,
        )
        db.add(user)       # Stage the new user for saving
        db.commit()        # Actually save to the database
        db.refresh(user)   # Reload from DB to get the auto-generated ID

    # -------------------------------------------------------------------------
    # STEP 2d: Create a JWT token and redirect back to the frontend
    # -------------------------------------------------------------------------
    # Create a JWT token for this user
    jwt_token = create_jwt_token(user.id, user.email)

    # Redirect the user's browser back to our React frontend
    # We pass the token in the URL so the frontend can save it
    # In production, you'd use a more secure method (like HTTP-only cookies)
    frontend_redirect = f"{FRONTEND_URL}/auth/callback?token={jwt_token}"
    return RedirectResponse(url=frontend_redirect)


# =============================================================================
# ROUTE: GET /auth/me
# Returns the currently logged-in user's info (requires a valid JWT token)
# =============================================================================
@router.get("/me")
async def get_current_user(token: str, db: Session = Depends(get_db)):
    """
    Get the currently authenticated user's profile information.

    PARAMETERS:
        token (str):   JWT token (sent as a query parameter: /auth/me?token=...)
        db (Session):  Database session (automatically provided by FastAPI)

    RETURNS:
        dict: The user's profile info (id, email, name, picture)

    HOW IT WORKS:
        1. Frontend sends the JWT token it saved during login
        2. We verify the token is valid and not expired
        3. We look up the user in the database
        4. We return their profile info
    """
    # Verify the token and extract the payload (user_id, email, etc.)
    payload = verify_jwt_token(token)

    # Get the user ID from the token payload
    # "sub" (subject) is the standard JWT field for "who is this token for"
    user_id = int(payload["sub"])

    # Look up the user in the database by their ID
    user = db.query(User).filter(User.id == user_id).first()

    # If the user doesn't exist (maybe their account was deleted)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found. Please log in again.",
        )

    # Return the user's profile info as a dictionary
    # FastAPI automatically converts this to JSON
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
    }
