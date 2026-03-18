/**
 * AuthContext.jsx — Manages authentication (login) state across the entire app.
 *
 * WHAT IS CONTEXT?
 *   In React, data flows DOWN from parent to child components via "props."
 *   But what if many components need the same data (like "who is logged in")?
 *   Passing it through every level would be tedious — this is called "prop drilling."
 *
 *   Context solves this by creating a "shared data store" that any component
 *   can access directly, no matter how deeply nested it is.
 *
 *   Think of it like a bulletin board in an office:
 *   - Instead of passing a memo from person to person
 *   - You pin it on the bulletin board where anyone can read it
 *
 * WHAT THIS FILE DOES:
 *   1. Creates an AuthContext (the "bulletin board")
 *   2. Creates an AuthProvider component (manages the bulletin board)
 *   3. Stores: user info, JWT token, login/logout functions
 *   4. Exports a useAuth() hook for easy access from any component
 *
 * WHAT IS A HOOK?
 *   Hooks are special React functions that start with "use" (useState, useEffect, etc.)
 *   They let you add features to components without writing classes.
 *   Our custom useAuth() hook lets any component access auth data.
 */

// Import React and the hooks we need
import { createContext, useContext, useState, useEffect } from "react";

// =============================================================================
// CONFIGURATION
// The URL of our FastAPI backend server
// =============================================================================
const API_URL = "http://localhost:8000";

// =============================================================================
// CREATE THE CONTEXT
// createContext() creates a new Context object.
// The "null" is the default value (used if no Provider is found above).
// Think of this as creating an empty bulletin board.
// =============================================================================
const AuthContext = createContext(null);

/**
 * AuthProvider — The component that MANAGES authentication state.
 *
 * This component wraps the entire app (in App.jsx) and provides
 * auth data to all child components.
 *
 * PROPS:
 *   children — Whatever components are inside <AuthProvider>...</AuthProvider>
 *              React passes nested components as "children" automatically.
 *
 * EXAMPLE USAGE:
 *   <AuthProvider>
 *     <App />          ← All components inside can access auth data
 *   </AuthProvider>
 */
export function AuthProvider({ children }) {
  // ===========================================================================
  // STATE VARIABLES
  //
  // useState() creates a piece of state (data that can change over time).
  // It returns two things: [currentValue, functionToUpdateIt]
  //
  // When state changes, React automatically re-renders (redraws) the component
  // and everything inside it. This is the core of React's reactivity.
  // ===========================================================================

  // user: The currently logged-in user's info (null if not logged in)
  // setUser: Function to update the user state
  // Example: setUser({ name: "Alice", email: "alice@gmail.com" })
  const [user, setUser] = useState(null);

  // token: The JWT authentication token (null if not logged in)
  // We store it in state AND in localStorage (browser storage that persists)
  const [token, setToken] = useState(null);

  // loading: Whether we're currently checking if the user is logged in
  // true = still checking, false = done checking
  // We show a loading indicator while this is true
  const [loading, setLoading] = useState(true);

  // ===========================================================================
  // useEffect — Run code when the component first loads
  //
  // useEffect() runs a function AFTER the component renders.
  // The empty array [] means "run this only ONCE, when the component first mounts."
  //
  // WITHOUT []: Would run after EVERY render (usually not what you want)
  // WITH []:    Runs once after the first render (like "on page load")
  // WITH [x]:   Runs when variable 'x' changes
  //
  // HERE: We check if the user was previously logged in (token in localStorage)
  // ===========================================================================
  useEffect(() => {
    // Try to get a saved token from localStorage
    // localStorage is like a browser's "memory" that persists across page refreshes
    const savedToken = localStorage.getItem("auth_token");

    if (savedToken) {
      // If we found a saved token, try to use it to get user info
      setToken(savedToken);
      fetchUserProfile(savedToken);
    } else {
      // No saved token — user is not logged in
      setLoading(false);
    }
  }, []); // Empty dependency array = run once on mount

  /**
   * Fetch the user's profile from the backend using their JWT token.
   *
   * This is an "async" function — it uses await to handle operations
   * that take time (like network requests). Without async/await, we'd
   * need to use callbacks or .then() chains, which are harder to read.
   *
   * @param {string} authToken - The JWT token to authenticate with
   */
  async function fetchUserProfile(authToken) {
    try {
      // fetch() makes an HTTP request to our backend
      // We pass the token as a query parameter so the backend knows who we are
      const response = await fetch(`${API_URL}/auth/me?token=${authToken}`);

      // Check if the request was successful (status code 200-299)
      if (response.ok) {
        // Parse the JSON response body into a JavaScript object
        const userData = await response.json();
        setUser(userData); // Update state with the user's info
      } else {
        // Token was invalid or expired — clear everything
        // This forces the user to log in again
        handleLogout();
      }
    } catch (error) {
      // Network error (server is down, no internet, etc.)
      console.error("Failed to fetch user profile:", error);
      handleLogout();
    } finally {
      // 'finally' runs whether the try succeeded or failed
      // We're done checking — stop showing the loading indicator
      setLoading(false);
    }
  }

  /**
   * Handle the OAuth callback — save the token and fetch user info.
   *
   * This is called when the user returns from Google's login page.
   * The token is in the URL: /auth/callback?token=eyJhbG...
   *
   * @param {string} authToken - The JWT token from the OAuth callback
   */
  function handleLogin(authToken) {
    // Save the token to localStorage so it persists across page refreshes
    localStorage.setItem("auth_token", authToken);
    setToken(authToken);
    // Fetch the user's profile using the new token
    fetchUserProfile(authToken);
  }

  /**
   * Log the user out — clear all auth data.
   *
   * This removes the token from both state and localStorage,
   * and clears the user data. The app will show the login page.
   */
  function handleLogout() {
    // Remove the token from browser storage
    localStorage.removeItem("auth_token");
    // Clear state variables
    setUser(null);
    setToken(null);
  }

  // ===========================================================================
  // PROVIDE THE CONTEXT
  //
  // AuthContext.Provider makes the 'value' object available to all child
  // components. Any component that uses useAuth() will get this data.
  //
  // We pass:
  //   - user:    The current user's info (or null)
  //   - token:   The JWT token (or null)
  //   - loading: Whether we're still checking auth status
  //   - login:   Function to call after successful OAuth
  //   - logout:  Function to log the user out
  //   - isAuthenticated: Boolean shorthand for "is someone logged in?"
  // ===========================================================================
  return (
    <AuthContext.Provider
      value={{
        user,                           // User info object (or null)
        token,                          // JWT token string (or null)
        loading,                        // Boolean: still checking auth?
        login: handleLogin,             // Function to handle login
        logout: handleLogout,           // Function to handle logout
        isAuthenticated: !!user,        // !! converts to boolean: null→false, object→true
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth — Custom hook to access authentication data from any component.
 *
 * WHAT IS A CUSTOM HOOK?
 *   A custom hook is a function that starts with "use" and uses other hooks.
 *   It's a way to share logic between components.
 *
 * USAGE IN ANY COMPONENT:
 *   import { useAuth } from "../contexts/AuthContext";
 *
 *   function MyComponent() {
 *     const { user, isAuthenticated, logout } = useAuth();
 *     // Now you have access to all auth data!
 *   }
 *
 * @returns {Object} The auth context value (user, token, login, logout, etc.)
 */
export function useAuth() {
  // useContext() reaches up the component tree and finds the nearest
  // AuthContext.Provider, then returns its 'value' prop
  const context = useContext(AuthContext);

  // Safety check: make sure this hook is used inside an AuthProvider
  if (!context) {
    throw new Error(
      "useAuth() must be used inside an <AuthProvider>. " +
        "Wrap your app with <AuthProvider> in App.jsx."
    );
  }

  return context;
}
