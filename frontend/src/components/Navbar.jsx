/**
 * Navbar.jsx — The navigation bar that appears at the top of every page.
 *
 * WHAT IS A COMPONENT?
 *   In React, a component is a reusable piece of UI (User Interface).
 *   Think of components like LEGO blocks — you build complex UIs by
 *   combining simple components together.
 *
 *   This Navbar component is used on every page, so we define it once
 *   and reuse it everywhere.
 *
 * WHAT THIS COMPONENT SHOWS:
 *   - App logo/name ("ScamShield")
 *   - Navigation links (Dashboard, Scam Types, Emergency Contacts)
 *   - User info (profile picture, name) when logged in
 *   - Logout button when logged in
 */

// Link — A component from react-router-dom that navigates without page reload
// Unlike <a href="...">, <Link to="..."> doesn't refresh the page
import { Link } from "react-router-dom";

// useAuth — Our custom hook to access login state (from AuthContext.jsx)
import { useAuth } from "../contexts/AuthContext";

/**
 * Navbar component — The top navigation bar.
 *
 * REACT COMPONENT PATTERN:
 *   This is a "function component" — the simplest way to create a React component.
 *   It's just a function that returns JSX (the HTML-like syntax).
 *   The function name MUST start with a capital letter (React rule).
 *
 * @returns {JSX.Element} The rendered navigation bar
 */
function Navbar() {
  // ===========================================================================
  // GET AUTH DATA
  // useAuth() gives us access to user info and the logout function
  // We "destructure" the object to pull out just what we need
  //
  // Destructuring: const { a, b } = { a: 1, b: 2, c: 3 }
  //   → a = 1, b = 2 (we ignore c)
  // ===========================================================================
  const { user, isAuthenticated, logout } = useAuth();

  // ===========================================================================
  // RENDER THE COMPONENT
  //
  // Everything inside the return() is JSX — HTML-like syntax in JavaScript.
  //
  // KEY DIFFERENCES FROM HTML:
  //   - className instead of class (because "class" is reserved in JavaScript)
  //   - onClick instead of onclick (camelCase for event handlers)
  //   - {expression} to embed JavaScript values in the markup
  //   - Components use <PascalCase /> (e.g., <Link />)
  //   - HTML uses <lowercase> (e.g., <div>)
  // ===========================================================================
  return (
    // <nav> is the semantic HTML element for navigation sections
    <nav className="navbar">
      {/* Left side: App logo and name */}
      <div className="navbar-brand">
        {/*
          Link component from react-router-dom
          "to" is like "href" but doesn't reload the page
        */}
        <Link to="/" className="navbar-logo">
          {/* The shield emoji serves as our app's logo */}
          <span className="logo-icon" role="img" aria-label="shield">
            🛡️
          </span>
          <span className="logo-text">ScamShield</span>
        </Link>
      </div>

      {/*
        Navigation links — Only show these when the user is logged in.

        {isAuthenticated && (...)} is a CONDITIONAL RENDER pattern:
        - If isAuthenticated is true → render the content after &&
        - If isAuthenticated is false → render nothing

        This is React's way of saying "if logged in, show these links"
      */}
      {isAuthenticated && (
        <div className="navbar-links">
          {/* Each Link navigates to a different "page" (route) in our app */}
          <Link to="/dashboard" className="nav-link">
            Dashboard
          </Link>
          <Link to="/scams" className="nav-link">
            Scam Types
          </Link>
          <Link to="/emergency" className="nav-link">
            Emergency Contacts
          </Link>
        </div>
      )}

      {/* Right side: User info and logout button */}
      {isAuthenticated && user && (
        <div className="navbar-user">
          {/*
            CONDITIONAL RENDERING with ternary operator:
            condition ? (show if true) : (show if false)

            If the user has a profile picture → show the image
            If not → show a placeholder div with their first initial
          */}
          {user.picture ? (
            <img
              src={user.picture}
              alt={`${user.name}'s profile`}
              className="user-avatar"
              // referrerPolicy="no-referrer" prevents issues with Google profile images
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="user-avatar-placeholder">
              {/* Get the first character of the user's name (e.g., "A" for "Alice") */}
              {user.name ? user.name.charAt(0).toUpperCase() : "?"}
            </div>
          )}

          {/* Display the user's name */}
          <span className="user-name">{user.name}</span>

          {/*
            Logout button
            onClick={logout} means: "When clicked, call the logout function"
            The logout function comes from our AuthContext (clears token & user)
          */}
          <button onClick={logout} className="btn-logout">
            Sign Out
          </button>
        </div>
      )}
    </nav>
  );
}

// Export this component so other files can import and use it
// "export default" means this is the MAIN thing exported from this file
export default Navbar;
