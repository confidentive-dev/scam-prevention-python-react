/**
 * vite.config.js — Configuration for Vite (our frontend build tool).
 *
 * WHAT IS VITE?
 *   Vite (pronounced "veet", French for "fast") is a build tool for modern
 *   web applications. It does two things:
 *
 *   1. DEVELOPMENT: Runs a local dev server with "hot reload" — when you
 *      save a file, the browser instantly updates without a full page refresh.
 *
 *   2. PRODUCTION: Bundles all your JavaScript, CSS, and assets into
 *      optimized files ready for deployment.
 *
 * WHY VITE INSTEAD OF CREATE-REACT-APP?
 *   Vite is much faster and more modern. Create React App (CRA) is no longer
 *   actively maintained, and the React team now recommends other tools.
 */

// Import Vite's configuration helper
import { defineConfig } from "vite";

// Import the React plugin — lets Vite understand JSX syntax
// JSX is the HTML-like syntax used in React components (e.g., <div>Hello</div>)
import react from "@vitejs/plugin-react";

// Export the configuration
export default defineConfig({
  // Plugins extend Vite's capabilities
  // The react() plugin adds:
  //   - JSX transformation (converts JSX to JavaScript)
  //   - Fast Refresh (updates components without losing state)
  plugins: [react()],

  // Development server settings
  server: {
    port: 5173, // The port our dev server runs on (http://localhost:5173)
    open: true, // Automatically open the browser when the server starts
  },
});
