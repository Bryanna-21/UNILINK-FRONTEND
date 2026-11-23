import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import configService from "../services/configService";
import "../styles/pages/settings.css";
import "../styles/pages/feedback.css";

// What we are working on. The list comes from the server (GET /api/config), so it can change without a new release.
const ICONS = {
  call: "📞",
  mic: "🎙️",
  "alert-circle": "🚨",
  notifications: "🔔",
  image: "🖼️",
  "document-text": "📄",
  people: "👥",
};

export default function ComingSoon() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    configService
      .getComingSoon()
      .then((list) => {
        if (!cancelled) setItems(list);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load the list. Please refresh the page to try again.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="settings-page coming-page">
      <h2>Coming soon</h2>
      <p className="report-sub">What we are working on next. Nothing here is promised for a particular date.</p>

      {items === null && !error ? <p className="coming-empty">Loading...</p> : null}
      {error ? (
        <p className="report-error" role="alert">
          {error}
        </p>
      ) : null}
      {items && items.length === 0 ? <p className="coming-empty">Nothing to announce right now.</p> : null}

      <ul className="coming-list">
        {(items || []).map((item) => (
          <li key={item.key} className="coming-card">
            <span className="coming-icon" aria-hidden="true">
              {ICONS[item.icon] || "✨"}
            </span>
            <div className="coming-body">
              <h3>{item.title}</h3>
              {item.description ? <p>{item.description}</p> : null}
              {item.eta ? <span className="coming-eta">{item.eta}</span> : null}
            </div>
          </li>
        ))}
      </ul>

      <Link className="coming-link" to="/settings/report-problem?from=coming-soon">
        Have an idea? Tell us
      </Link>
    </div>
  );
}
