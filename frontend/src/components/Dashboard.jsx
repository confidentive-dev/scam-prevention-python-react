/**
 * Dashboard.jsx — The main page users see after logging in.
 *
 * This is the "home base" of the application. It shows:
 *   1. A welcome message with the user's name
 *   2. A "Tip of the Day" for quick learning
 *   3. A grid of scam categories to explore
 *   4. Quick links to emergency contacts
 *
 * DESIGN CHOICES FOR SENIORS:
 *   - Large, readable text
 *   - Clear visual hierarchy (most important info first)
 *   - Big, easy-to-click cards
 *   - Simple, friendly language
 *   - High contrast colors
 *
 * REACT CONCEPTS USED:
 *   - useState: For storing data that changes (scam list, tips)
 *   - useEffect: For fetching data when the page loads
 *   - Conditional rendering: Showing different content based on state
 *   - Array.map(): For rendering a list of items
 */

// React hooks for state management and side effects
import { useState, useEffect } from "react";

// Link for navigation without page reload
import { Link } from "react-router-dom";

// Our auth context for getting user info
import { useAuth } from "../contexts/AuthContext";

// Backend API URL
const API_URL = "http://localhost:8000";

/**
 * Dashboard component — The main logged-in view.
 *
 * STATE VARIABLES (data that changes):
 *   - scams: Array of scam type summaries (fetched from API)
 *   - tip: Today's random safety tip (fetched from API)
 *   - loading: Whether we're still fetching data
 *   - error: Any error message from failed API calls
 */
function Dashboard() {
  // Get the current user's info from AuthContext
  const { user } = useAuth();

  // ===========================================================================
  // STATE — Data that can change and trigger re-renders
  //
  // useState(initialValue) returns [currentValue, setterFunction]
  // When you call the setter, React re-renders the component with the new value
  // ===========================================================================

  // Array of scam summaries (starts as empty array [])
  const [scams, setScams] = useState([]);

  // Today's random tip (starts as null — no tip loaded yet)
  const [tip, setTip] = useState(null);

  // Loading state (starts as true because we need to fetch data)
  const [loading, setLoading] = useState(true);

  // Error state (starts as null — no error)
  const [error, setError] = useState(null);

  // ===========================================================================
  // FETCH DATA ON PAGE LOAD
  //
  // useEffect with [] runs ONCE when the component first appears on screen.
  // We fetch scam types and a random tip from our backend API.
  //
  // WHY FETCH INSIDE useEffect?
  //   React components are functions that run many times (on every render).
  //   If we put fetch() directly in the function body, it would fire on
  //   EVERY render — potentially hundreds of times! useEffect ensures it
  //   only runs when we want it to.
  // ===========================================================================
  useEffect(() => {
    // Define an async function inside useEffect
    // (useEffect itself can't be async, but functions inside it can)
    async function fetchData() {
      try {
        // -----------------------------------------------------------------
        // FETCH SCAM TYPES
        // fetch() makes an HTTP GET request (the default method)
        // await pauses until the response arrives
        // -----------------------------------------------------------------
        const scamsResponse = await fetch(`${API_URL}/api/scams`);

        // .ok is true if the HTTP status is 200-299 (success)
        if (!scamsResponse.ok) {
          throw new Error("Failed to load scam data");
        }

        // Parse the JSON response into a JavaScript object
        const scamsData = await scamsResponse.json();

        // Update state with the fetched scam summaries
        // This triggers a re-render, and the scams appear on screen
        setScams(scamsData.scams);

        // -----------------------------------------------------------------
        // FETCH RANDOM TIP
        // Same pattern: fetch, check for errors, parse JSON, update state
        // -----------------------------------------------------------------
        const tipResponse = await fetch(`${API_URL}/api/tips/random`);
        if (tipResponse.ok) {
          const tipData = await tipResponse.json();
          setTip(tipData.tip);
        }
      } catch (err) {
        // If ANYTHING goes wrong (network error, server error, etc.)
        // catch blocks run when an error is thrown in the try block
        console.error("Error fetching data:", err);
        setError(
          "Could not connect to the server. Please make sure the backend is running."
        );
      } finally {
        // 'finally' ALWAYS runs, whether try succeeded or failed
        // We're done loading regardless of success or failure
        setLoading(false);
      }
    }

    // Call our async function
    fetchData();
  }, []); // Empty array = run only once when component mounts

  // ===========================================================================
  // ICON MAPPING
  // Our backend sends icon names as strings (e.g., "phone", "mail").
  // This object maps those names to emoji characters for display.
  //
  // WHY NOT SEND EMOJIS FROM THE BACKEND?
  //   Keeping the display logic in the frontend is a best practice.
  //   The backend provides DATA, the frontend handles PRESENTATION.
  //   This way, we could easily swap emojis for icon images later.
  // ===========================================================================
  const iconMap = {
    phone: "📞",    // Phone scams
    mail: "📧",     // Email phishing
    monitor: "💻",  // Tech support scams
    heart: "💕",    // Romance scams
    shield: "🏥",   // Medicare/health scams
    users: "👨‍👩‍👧‍👦",  // Grandparent scams
  };

  // ===========================================================================
  // SEVERITY BADGE COLORS
  // Maps severity levels to CSS class names for visual indicators
  // ===========================================================================
  const severityClass = {
    high: "severity-high",       // Red — most dangerous
    medium: "severity-medium",   // Orange — moderate risk
    low: "severity-low",         // Green — less common
  };

  // ===========================================================================
  // LOADING STATE — Show while data is being fetched
  // ===========================================================================
  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-container">
          {/* A simple text loading indicator (could be a spinner animation) */}
          <p className="loading-text">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // ERROR STATE — Show if the API call failed
  // ===========================================================================
  if (error) {
    return (
      <div className="dashboard">
        <div className="error-container">
          <h2>Oops! Something went wrong</h2>
          <p>{error}</p>
          <p className="error-hint">
            Make sure the backend server is running:
            <br />
            <code>cd backend && uvicorn main:app --reload</code>
          </p>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // MAIN RENDER — The actual dashboard content
  // ===========================================================================
  return (
    <div className="dashboard">
      {/* ===== WELCOME SECTION ===== */}
      <section className="welcome-section">
        <h1 className="welcome-title">
          {/*
            TEMPLATE LITERAL: `Hello, ${expression}!`
            The ${} lets us embed JavaScript expressions inside strings.
            This displays: "Welcome back, Alice!" (or whatever the user's name is)

            The ?. is "optional chaining" — if user is null, it returns undefined
            instead of crashing. It's a safe way to access properties.

            || "Friend" means: if user?.name is undefined/null/empty, use "Friend"
          */}
          Welcome back, {user?.name || "Friend"}!
        </h1>
        <p className="welcome-subtitle">
          Stay informed and stay safe. Here's what you need to know today.
        </p>
      </section>

      {/* ===== TIP OF THE DAY ===== */}
      {/*
        Conditional render: only show this section if we have a tip
        tip && (...) means: if tip is not null/undefined, render this JSX
      */}
      {tip && (
        <section className="tip-section">
          <div className="tip-card">
            <div className="tip-header">
              <span className="tip-icon" role="img" aria-label="lightbulb">
                💡
              </span>
              <h2 className="tip-title">Tip of the Day</h2>
            </div>
            <p className="tip-text">{tip.tip}</p>
          </div>
        </section>
      )}

      {/* ===== SCAM TYPES GRID ===== */}
      <section className="scams-section">
        <h2 className="section-title">Learn About Common Scams</h2>
        <p className="section-subtitle">
          Click on any card below to learn how to protect yourself.
        </p>

        <div className="scam-grid">
          {/*
            .map() — Transforms each item in an array into JSX.

            This is how you render lists in React. For each scam in our
            scams array, we create a card component.

            IMPORTANT: The 'key' prop is required by React when rendering lists.
            It helps React efficiently update the DOM by tracking which items
            changed. The key should be unique for each item (we use scam.id).
          */}
          {scams.map((scam) => (
            <Link
              to={`/scams/${scam.id}`}  // Navigate to the detail page
              key={scam.id}              // Unique key for React's list rendering
              className="scam-card"
            >
              {/* Icon (emoji) for this scam type */}
              <div className="scam-card-icon">
                {/* Look up the emoji in our iconMap, fallback to warning sign */}
                {iconMap[scam.icon] || "⚠️"}
              </div>

              {/* Scam title */}
              <h3 className="scam-card-title">{scam.title}</h3>

              {/* Brief summary */}
              <p className="scam-card-summary">{scam.summary}</p>

              {/* Severity badge (high/medium/low) */}
              <span className={`severity-badge ${severityClass[scam.severity]}`}>
                {/* .toUpperCase() converts "high" to "HIGH" */}
                {scam.severity.toUpperCase()} RISK
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== QUICK ACTIONS ===== */}
      <section className="quick-actions">
        <Link to="/emergency" className="action-card emergency-action">
          <span className="action-icon" role="img" aria-label="phone">
            📞
          </span>
          <span className="action-text">Emergency Contacts</span>
          <span className="action-description">
            Numbers to call if you've been scammed
          </span>
        </Link>
      </section>
    </div>
  );
}

// Export the Dashboard component for use in App.jsx routing
export default Dashboard;
