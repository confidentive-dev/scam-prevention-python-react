/**
 * ScamDetail.jsx — Shows detailed information about a specific scam type.
 *
 * When a user clicks on a scam card on the Dashboard, they come to this page.
 * It shows the full details: description, warning signs, protection tips, etc.
 *
 * REACT CONCEPTS USED:
 *   - useParams(): Reads the scam ID from the URL (e.g., /scams/phone-scams)
 *   - useState + useEffect: Fetches detailed scam data from the API
 *   - Conditional rendering: Shows loading, error, or content states
 *   - Array.map(): Renders lists of warning signs and tips
 *
 * URL ROUTING:
 *   This page is displayed for URLs like /scams/phone-scams, /scams/email-phishing, etc.
 *   The part after /scams/ is a "URL parameter" that tells us which scam to show.
 */

import { useState, useEffect } from "react";

// useParams — Hook that extracts URL parameters (the :scamId part of the route)
import { useParams, Link } from "react-router-dom";

// Backend API URL
const API_URL = "http://localhost:8000";

/**
 * ScamDetail component — Full detail view for a single scam type.
 */
function ScamDetail() {
  // ===========================================================================
  // GET THE SCAM ID FROM THE URL
  //
  // useParams() reads dynamic segments from the URL.
  // If the route is defined as "/scams/:scamId" and the URL is "/scams/phone-scams",
  // then useParams() returns { scamId: "phone-scams" }
  //
  // We destructure to get just the scamId value.
  // ===========================================================================
  const { scamId } = useParams();

  // State for the scam data, loading status, and errors
  const [scam, setScam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ===========================================================================
  // FETCH SCAM DETAILS
  //
  // Notice [scamId] in the dependency array — this means the effect runs
  // whenever the scamId changes (e.g., navigating from one scam to another).
  // This is different from [] (run once) — we want to re-fetch when the ID changes.
  // ===========================================================================
  useEffect(() => {
    async function fetchScamDetail() {
      try {
        setLoading(true);

        // Fetch the specific scam by ID from our API
        // Template literal builds the URL: /api/scams/phone-scams
        const response = await fetch(`${API_URL}/api/scams/${scamId}`);

        if (!response.ok) {
          throw new Error("Failed to load scam details");
        }

        const data = await response.json();

        // Check if the API returned an error (scam not found)
        if (data.error) {
          setError(data.error);
        } else {
          setScam(data);
        }
      } catch (err) {
        console.error("Error fetching scam detail:", err);
        setError("Could not load scam details. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchScamDetail();
  }, [scamId]); // Re-run when scamId changes

  // Loading state
  if (loading) {
    return (
      <div className="scam-detail-page">
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  // Error state
  if (error || !scam) {
    return (
      <div className="scam-detail-page">
        <div className="error-container">
          <h2>Scam Type Not Found</h2>
          <p>{error || "This scam type doesn't exist."}</p>
          {/* Link back to the scam list */}
          <Link to="/scams" className="btn-back">
            &larr; Back to All Scams
          </Link>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // MAIN RENDER — Detailed scam information
  // ===========================================================================
  return (
    <div className="scam-detail-page">
      {/* Back navigation link */}
      <Link to="/scams" className="btn-back">
        &larr; Back to All Scams
      </Link>

      {/* Scam title and severity */}
      <header className="scam-detail-header">
        <h1 className="scam-detail-title">{scam.title}</h1>
        <span className={`severity-badge severity-${scam.severity}`}>
          {scam.severity.toUpperCase()} RISK
        </span>
      </header>

      {/* Description section */}
      <section className="scam-detail-section">
        <h2 className="section-heading">What Is This Scam?</h2>
        <p className="scam-description">{scam.description}</p>
      </section>

      {/* Warning Signs — Things to look out for */}
      <section className="scam-detail-section warning-section">
        <h2 className="section-heading">
          <span role="img" aria-label="warning">
            ⚠️
          </span>{" "}
          Warning Signs
        </h2>
        <ul className="warning-list">
          {/*
            .map() creates a list item for each warning sign.

            WHY (sign, index)?
              sign = the warning sign text (a string)
              index = the position in the array (0, 1, 2, ...)
              We use index as the key since these are simple strings
              (In general, prefer unique IDs over indexes for keys)
          */}
          {scam.warning_signs.map((sign, index) => (
            <li key={index} className="warning-item">
              {sign}
            </li>
          ))}
        </ul>
      </section>

      {/* Protection Tips — How to stay safe */}
      <section className="scam-detail-section tips-section">
        <h2 className="section-heading">
          <span role="img" aria-label="shield">
            🛡️
          </span>{" "}
          How to Protect Yourself
        </h2>
        <ul className="tips-list">
          {scam.protection_tips.map((tip, index) => (
            <li key={index} className="tip-item">
              {tip}
            </li>
          ))}
        </ul>
      </section>

      {/* Real-World Example */}
      <section className="scam-detail-section example-section">
        <h2 className="section-heading">
          <span role="img" aria-label="book">
            📖
          </span>{" "}
          Real-World Example
        </h2>
        <div className="example-box">
          <p className="example-text">{scam.example}</p>
        </div>
      </section>

      {/* Call to action — Report or get help */}
      <section className="scam-detail-section cta-section">
        <div className="cta-box">
          <h3>Think You've Been Targeted?</h3>
          <p>Don't feel embarrassed — scammers are very convincing. Get help now:</p>
          <Link to="/emergency" className="btn-emergency">
            View Emergency Contacts
          </Link>
        </div>
      </section>
    </div>
  );
}

export default ScamDetail;
