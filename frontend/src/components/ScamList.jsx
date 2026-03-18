/**
 * ScamList.jsx — Displays all scam types in a browseable grid.
 *
 * This is a dedicated page for browsing all scam categories.
 * It's similar to the scam grid on the Dashboard, but this is a
 * full page with more details and filtering options.
 *
 * COMPONENT REUSABILITY:
 *   You might notice this looks similar to the scam grid in Dashboard.jsx.
 *   In a larger app, we'd extract the scam card into its own component
 *   (ScamCard.jsx) and reuse it in both places. For now, keeping it simple
 *   helps with learning — you can see the full code in one place.
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:8000";

function ScamList() {
  // State for scam data
  const [scams, setScams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Emoji mapping for scam icons
  const iconMap = {
    phone: "📞",
    mail: "📧",
    monitor: "💻",
    heart: "💕",
    shield: "🏥",
    users: "👨‍👩‍👧‍👦",
  };

  // Fetch all scams from the API
  useEffect(() => {
    async function fetchScams() {
      try {
        const response = await fetch(`${API_URL}/api/scams`);
        if (response.ok) {
          const data = await response.json();
          setScams(data.scams);
        }
      } catch (err) {
        console.error("Failed to fetch scams:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchScams();
  }, []);

  if (loading) {
    return (
      <div className="scam-list-page">
        <p className="loading-text">Loading scam types...</p>
      </div>
    );
  }

  return (
    <div className="scam-list-page">
      {/* Page header */}
      <header className="page-header">
        <h1 className="page-title">Common Scam Types</h1>
        <p className="page-subtitle">
          Click on any scam type to learn the warning signs and how to protect
          yourself. Knowledge is your best defense!
        </p>
      </header>

      {/* Grid of scam cards */}
      <div className="scam-grid">
        {scams.map((scam) => (
          <Link
            to={`/scams/${scam.id}`}
            key={scam.id}
            className="scam-card"
          >
            <div className="scam-card-icon">
              {iconMap[scam.icon] || "⚠️"}
            </div>
            <h3 className="scam-card-title">{scam.title}</h3>
            <p className="scam-card-summary">{scam.summary}</p>
            <span className={`severity-badge severity-${scam.severity}`}>
              {scam.severity.toUpperCase()} RISK
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default ScamList;
