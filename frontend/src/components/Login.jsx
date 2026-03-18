/**
 * Login.jsx — The login/signup page with Google OAuth.
 *
 * This is the first page users see when they're not logged in.
 * It's designed to be:
 *   - Simple and uncluttered (not overwhelming for seniors)
 *   - Large text and buttons (easy to read and click)
 *   - Clear instructions (no technical jargon)
 *   - Single "Sign in with Google" button (no complex forms)
 *
 * WHY GOOGLE OAUTH?
 *   - Seniors don't need to remember another password
 *   - Google handles security (2FA, password recovery)
 *   - It's familiar — many seniors already have Gmail
 *   - One click to sign in — much simpler than forms
 *
 * HOW THE LOGIN FLOW WORKS:
 *   1. User clicks "Sign in with Google"
 *   2. Browser goes to our backend: /auth/google/login
 *   3. Backend redirects to Google's login page
 *   4. User logs into Google and grants permission
 *   5. Google redirects back to our backend: /auth/google/callback
 *   6. Backend creates a JWT token
 *   7. Backend redirects to frontend: /auth/callback?token=...
 *   8. AuthCallback component saves the token (see below)
 *   9. User is now logged in!
 */

// useEffect — React hook to run code when component loads or updates
// useNavigate — Hook to programmatically navigate to a different page
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

// Our custom auth hook
import { useAuth } from "../contexts/AuthContext";

// The URL of our FastAPI backend
const API_URL = "http://localhost:8000";

/**
 * Login component — The main login page.
 *
 * Displays a welcome message and a "Sign in with Google" button.
 */
function Login() {
  // Get auth state — if already logged in, we'll redirect to dashboard
  const { isAuthenticated } = useAuth();

  // useNavigate returns a function that lets us redirect the user
  // Example: navigate("/dashboard") sends them to the dashboard page
  const navigate = useNavigate();

  // If the user is already logged in, send them to the dashboard
  // We don't want logged-in users to see the login page
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);
  // ↑ Dependency array: re-run this effect when isAuthenticated or navigate changes

  /**
   * Handle the "Sign in with Google" button click.
   *
   * We redirect the browser to our backend's Google OAuth endpoint.
   * The backend then redirects to Google's login page.
   *
   * window.location.href = url changes the browser's URL (like clicking a link).
   * We use this instead of navigate() because we're leaving our React app
   * entirely — going to Google's website, then coming back.
   */
  function handleGoogleLogin() {
    // Redirect to our backend's Google OAuth login endpoint
    window.location.href = `${API_URL}/auth/google/login`;
  }

  return (
    <div className="login-page">
      {/* Main content card */}
      <div className="login-card">
        {/* App logo and title */}
        <div className="login-header">
          <span className="login-logo" role="img" aria-label="shield">
            🛡️
          </span>
          <h1 className="login-title">ScamShield</h1>
          <p className="login-subtitle">
            Protecting You from Scams — Simple, Clear, and Safe
          </p>
        </div>

        {/* Description for first-time visitors */}
        <div className="login-description">
          <p>
            Welcome! ScamShield helps you learn about common scams and how to
            protect yourself. We provide:
          </p>
          {/*
            <ul> creates an unordered (bulleted) list
            <li> is each list item
          */}
          <ul className="feature-list">
            <li>Easy-to-understand guides about common scams</li>
            <li>Warning signs to watch for</li>
            <li>Step-by-step protection tips</li>
            <li>Emergency contacts if you need help</li>
          </ul>
        </div>

        {/* Google Sign-In button */}
        <button onClick={handleGoogleLogin} className="btn-google">
          {/*
            SVG = Scalable Vector Graphics — an image format that stays sharp at any size.
            This is the official Google "G" logo used on sign-in buttons.
          */}
          <svg className="google-icon" viewBox="0 0 24 24" width="24" height="24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Sign in with Google
        </button>

        {/* Privacy note — important for building trust with seniors */}
        <p className="login-privacy">
          We only use your Google account to verify your identity. We never post
          anything or access your contacts.
        </p>
      </div>
    </div>
  );
}

/**
 * AuthCallback — Handles the redirect back from Google OAuth.
 *
 * After Google authenticates the user, our backend redirects here with
 * a JWT token in the URL: /auth/callback?token=eyJhbG...
 *
 * This component:
 *   1. Extracts the token from the URL
 *   2. Saves it using the login() function from AuthContext
 *   3. Redirects to the dashboard
 *
 * The user sees this page for only a split second (it's a redirect).
 */
function AuthCallback() {
  // useSearchParams reads URL query parameters
  // For /auth/callback?token=abc123, searchParams.get("token") returns "abc123"
  const [searchParams] = useSearchParams();

  // Get auth functions
  const { login } = useAuth();

  // Navigate function for redirecting
  const navigate = useNavigate();

  // Run once when this component mounts (loads)
  useEffect(() => {
    // Extract the token from the URL query parameters
    const token = searchParams.get("token");

    if (token) {
      // Save the token and fetch user profile
      login(token);
      // Redirect to the dashboard
      navigate("/dashboard");
    } else {
      // No token found — something went wrong, go back to login
      navigate("/login");
    }
  }, [searchParams, login, navigate]);

  // Show a loading message while processing (visible for a split second)
  return (
    <div className="login-page">
      <div className="login-card">
        <p className="loading-text">Signing you in...</p>
      </div>
    </div>
  );
}

// Export both components
// Named exports: import { Login, AuthCallback } from "./Login"
export { Login, AuthCallback };
