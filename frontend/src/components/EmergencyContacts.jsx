/**
 * EmergencyContacts.jsx — Shows important phone numbers and resources.
 *
 * This is a critical page — if someone has been scammed or suspects a scam,
 * they need to know who to call. We display real, verified contact information
 * for organizations that help victims of scams.
 *
 * DESIGN DECISIONS:
 *   - Large, easy-to-read text (seniors may have vision issues)
 *   - Phone numbers are clickable (tel: links work on mobile devices)
 *   - Encouraging, non-judgmental tone (many scam victims feel embarrassed)
 *   - Most important contacts shown first
 */

import { useState, useEffect } from "react";

const API_URL = "http://localhost:8000";

function EmergencyContacts() {
  // State for contacts data
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch emergency contacts from the API
  useEffect(() => {
    async function fetchContacts() {
      try {
        const response = await fetch(`${API_URL}/api/emergency-contacts`);
        if (response.ok) {
          const data = await response.json();
          setContacts(data.contacts);
        }
      } catch (err) {
        console.error("Failed to fetch contacts:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchContacts();
  }, []);

  if (loading) {
    return (
      <div className="emergency-page">
        <p className="loading-text">Loading contacts...</p>
      </div>
    );
  }

  return (
    <div className="emergency-page">
      {/* Page header with reassuring message */}
      <header className="page-header">
        <h1 className="page-title">
          <span role="img" aria-label="phone">
            📞
          </span>{" "}
          Emergency Contacts & Resources
        </h1>
        <p className="page-subtitle">
          If you think you've been scammed, don't feel embarrassed — it happens
          to millions of people every year. These organizations are here to help.
        </p>
      </header>

      {/* Urgent message banner */}
      <div className="urgent-banner">
        <h2>If you are in immediate danger, call 911</h2>
      </div>

      {/* Contact cards */}
      <div className="contacts-grid">
        {contacts.map((contact, index) => (
          <div key={index} className="contact-card">
            {/* Organization name */}
            <h3 className="contact-name">{contact.name}</h3>

            {/* What they do */}
            <p className="contact-description">{contact.description}</p>

            {/* Phone number — clickable on mobile devices */}
            {/*
              The "tel:" protocol makes phone numbers clickable on phones.
              When clicked on a smartphone, it opens the phone dialer.

              .replace(/[^0-9]/g, "") removes all non-digit characters
              from the phone number (hyphens, spaces, parentheses) so the
              tel: link works correctly. The display still shows the
              formatted number.
            */}
            {contact.phone && (
              <a
                href={`tel:${contact.phone.replace(/[^0-9]/g, "")}`}
                className="contact-phone"
              >
                {contact.phone}
              </a>
            )}

            {/* Website link */}
            {/*
              target="_blank" opens in a new tab
              rel="noopener noreferrer" is a SECURITY best practice —
              it prevents the new page from accessing our page's window object
            */}
            {contact.website && (
              <a
                href={contact.website}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-website"
              >
                Visit Website
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Additional help section */}
      <section className="additional-help">
        <h2>What To Do If You've Been Scammed</h2>
        {/*
          <ol> is an "ordered list" — items are numbered (1, 2, 3...)
          <ul> would be an "unordered list" — items have bullet points
          We use <ol> here because the steps should be followed in order.
        */}
        <ol className="steps-list">
          <li>
            <strong>Don't send any more money.</strong> Stop all contact with
            the scammer immediately.
          </li>
          <li>
            <strong>Contact your bank.</strong> If you shared financial
            information, call your bank right away to protect your accounts.
          </li>
          <li>
            <strong>Report the scam.</strong> Use the contacts above to file a
            report. This helps protect others.
          </li>
          <li>
            <strong>Talk to someone you trust.</strong> A family member, friend,
            or counselor can help you figure out next steps.
          </li>
          <li>
            <strong>Change your passwords.</strong> If you shared any login
            information, change those passwords immediately.
          </li>
        </ol>
      </section>
    </div>
  );
}

export default EmergencyContacts;
