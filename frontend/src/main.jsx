/**
 * main.jsx — The ENTRY POINT of our React application.
 *
 * This is the FIRST JavaScript file that runs when the app loads.
 * It does one critical job: mount (attach) our React app to the HTML page.
 *
 * WHAT HAPPENS HERE:
 *   1. We import React and ReactDOM (the library that connects React to the browser)
 *   2. We import our main App component
 *   3. We import global CSS styles
 *   4. We find the <div id="root"> in index.html
 *   5. We tell React to render our App inside that div
 *
 * WHAT IS JSX?
 *   JSX is a syntax extension that lets you write HTML-like code in JavaScript.
 *   <App /> looks like HTML, but it's actually JavaScript that creates a React element.
 *   The browser can't read JSX directly — Vite converts it to regular JavaScript.
 */

// React — The core library for building user interfaces
import React from "react";

// ReactDOM — The library that connects React to the browser's DOM
// "DOM" stands for Document Object Model — it's the browser's representation
// of the HTML page. React updates the DOM efficiently when data changes.
import ReactDOM from "react-dom/client";

// BrowserRouter — Enables client-side routing (navigating between "pages")
// With this, clicking a link doesn't reload the page — React just swaps content
import { BrowserRouter } from "react-router-dom";

// Our main App component — the root of our entire application
import App from "./App";

// Global CSS styles — applied to the entire application
import "./styles/App.css";

// =============================================================================
// MOUNT THE APP
//
// ReactDOM.createRoot() creates a "root" — the starting point for React.
// document.getElementById("root") finds the <div id="root"> in index.html.
// .render() tells React what to display inside that div.
//
// <React.StrictMode> is a development tool that:
//   - Warns about potential problems in your code
//   - Runs some things twice to catch bugs (only in development, not production)
//   - It does NOT affect what the user sees
//
// <BrowserRouter> wraps the entire app to enable routing.
//   Routes like /login, /dashboard, /scams/phone-scams all work because of this.
// =============================================================================
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
