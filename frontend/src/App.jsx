/**
 * App.jsx — The ROOT component of our React application.
 *
 * This is the top-level component that:
 *   1. Wraps everything in the AuthProvider (authentication context)
 *   2. Defines all the ROUTES (which URL shows which page)
 *   3. Shows the Navbar on every page
 *   4. Protects routes that require login
 *
 * WHAT IS ROUTING?
 *   Routing maps URLs to components. For example:
 *     /login     → shows the Login component
 *     /dashboard → shows the Dashboard component
 *     /scams/phone-scams → shows the ScamDetail component
 *
 *   React Router handles this WITHOUT reloading the page.
 *   It just swaps which component is displayed.
 *
 * WHAT IS A PROTECTED ROUTE?
 *   Some pages should only be visible to logged-in users.
 *   A "protected route" checks if the user is authenticated:
 *     - If logged in → show the requested page
 *     - If NOT logged in → redirect to the login page
 */

// Routes and Route — Components for defining URL-to-component mappings
// Navigate — Component for redirecting to a different URL
import { Routes, Route, Navigate } from "react-router-dom";

// Our custom AuthProvider — makes auth state available to all components
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Page components — each one represents a "page" in our app
import { Login, AuthCallback } from "./components/Login";
import Dashboard from "./components/Dashboard";
import ScamList from "./components/ScamList";
import ScamDetail from "./components/ScamDetail";
import EmergencyContacts from "./components/EmergencyContacts";
import Navbar from "./components/Navbar";

/**
 * ProtectedRoute — A wrapper component that guards routes.
 *
 * If the user is logged in → render the children (the protected page)
 * If the user is NOT logged in → redirect to /login
 * If still loading → show a loading message
 *
 * PROPS:
 *   children — The component to render if the user is authenticated
 *              In JSX: <ProtectedRoute><Dashboard /></ProtectedRoute>
 *              Here, <Dashboard /> is the "children"
 */
function ProtectedRoute({ children }) {
  // Get auth state from context
  const { isAuthenticated, loading } = useAuth();

  // While checking auth status (loading token from localStorage), show loading
  if (loading) {
    return (
      <div className="loading-container">
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  // If not authenticated, redirect to login page
  // <Navigate to="/login" replace /> changes the URL to /login
  // 'replace' means it replaces the current URL in history (so clicking
  // "back" doesn't bring you back to the protected page)
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // User is authenticated — render the protected content
  return children;
}

/**
 * App — The main application component.
 *
 * STRUCTURE:
 *   AuthProvider (provides auth context to everything)
 *   └── Navbar (always visible)
 *   └── Routes (shows different content based on URL)
 *       ├── /login          → Login page
 *       ├── /auth/callback  → OAuth callback handler
 *       ├── /dashboard      → Dashboard (protected)
 *       ├── /scams          → Scam list (protected)
 *       ├── /scams/:scamId  → Scam detail (protected)
 *       ├── /emergency      → Emergency contacts (protected)
 *       └── /               → Redirect to dashboard or login
 */
function App() {
  return (
    // AuthProvider wraps EVERYTHING — all components can access auth data
    <AuthProvider>
      {/* The app container */}
      <div className="app">
        {/* Navbar is OUTSIDE Routes, so it appears on EVERY page */}
        <Navbar />

        {/* Main content area — changes based on the URL */}
        <main className="main-content">
          {/*
            <Routes> is the container for all route definitions.
            Only ONE <Route> will match and render at a time.
          */}
          <Routes>
            {/*
              PUBLIC ROUTES — Anyone can access these (no login required)
            */}

            {/* Login page */}
            <Route path="/login" element={<Login />} />

            {/* OAuth callback — handles the redirect from Google */}
            <Route path="/auth/callback" element={<AuthCallback />} />

            {/*
              PROTECTED ROUTES — Require authentication

              Each protected route wraps its component in <ProtectedRoute>.
              If the user isn't logged in, they'll be redirected to /login.

              The 'element' prop tells React Router what to render for this URL.
            */}

            {/* Dashboard — the main logged-in page */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Scam list — browse all scam types */}
            <Route
              path="/scams"
              element={
                <ProtectedRoute>
                  <ScamList />
                </ProtectedRoute>
              }
            />

            {/*
              Scam detail — detailed info about a specific scam type

              :scamId is a DYNAMIC ROUTE PARAMETER.
              It matches any value: /scams/phone-scams, /scams/email-phishing, etc.
              The ScamDetail component reads this value using useParams().
            */}
            <Route
              path="/scams/:scamId"
              element={
                <ProtectedRoute>
                  <ScamDetail />
                </ProtectedRoute>
              }
            />

            {/* Emergency contacts page */}
            <Route
              path="/emergency"
              element={
                <ProtectedRoute>
                  <EmergencyContacts />
                </ProtectedRoute>
              }
            />

            {/*
              CATCH-ALL ROUTE — What happens when visiting the root URL "/"

              <Navigate to="/dashboard" replace /> redirects to the dashboard.
              If the user isn't logged in, ProtectedRoute will then
              redirect them to /login. This way:
                - Logged in  → "/" → "/dashboard"
                - Logged out → "/" → "/dashboard" → "/login" (by ProtectedRoute)
            */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/*
              404 CATCH-ALL — Any URL that doesn't match above routes

              The * path matches EVERYTHING that hasn't matched yet.
              This is our "404 Not Found" page.
            */}
            <Route
              path="*"
              element={
                <div className="not-found-page">
                  <h1>Page Not Found</h1>
                  <p>The page you're looking for doesn't exist.</p>
                  <a href="/dashboard">Go to Dashboard</a>
                </div>
              }
            />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  );
}

// Export App as the default export
// This is imported in main.jsx where it's rendered
export default App;
