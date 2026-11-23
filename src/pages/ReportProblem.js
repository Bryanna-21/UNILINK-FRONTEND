import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import env from "../config/env";
import feedbackService, { FEEDBACK_MAX, FEEDBACK_MIN } from "../services/feedbackService";
import "../styles/pages/settings.css";
import "../styles/pages/feedback.css";

// Report a problem, or send an idea. The report carries the website version, the browser and the page you came from;
// the note on the form says so.
const CATEGORIES = [
  { key: "bug", label: "Something is broken", hint: "What happened, and what did you expect?" },
  { key: "idea", label: "An idea", hint: "What would make UniLink better for you?" },
  { key: "other", label: "Something else", hint: "Tell us what is on your mind." },
];

// The page the person was on (passed as ?from=...), cleaned the same way the server cleans it.
const cleanScreen = (value) => (typeof value === "string" && /^[\w\-/[\]().: ]{1,80}$/.test(value.trim()) ? value.trim() : "settings");

export default function ReportProblem() {
  const { search } = useLocation();
  const [category, setCategory] = useState("bug");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState(null);

  const length = message.trim().length;
  const tooShort = length < FEEDBACK_MIN;
  const hint = CATEGORIES.find((c) => c.key === category)?.hint || "";

  const submit = async (event) => {
    event.preventDefault();
    if (sending || tooShort) return;
    setSending(true);
    setError("");
    try {
      const result = await feedbackService.send({
        category,
        message: message.trim(),
        context: {
          platform: "web",
          appVersion: String(env.APP_VERSION || ""),
          screen: cleanScreen(new URLSearchParams(search).get("from")),
          userAgent: String(navigator.userAgent || "").slice(0, 200),
        },
      });
      setReference(result.reference || "sent");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not send your report. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="settings-page report-page">
      <h2>Report a problem</h2>

      {reference ? (
        <div className="report-done" role="status">
          <h3>Thank you</h3>
          <p>We have received your report and the UniLink team will read it. If you write to us about it, quote this reference:</p>
          {reference !== "sent" ? <p className="report-ref">{reference}</p> : null}
          <Link className="get-app-download-btn" to="/settings">
            Back to settings
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="report-form">
          <p className="report-sub">Tell us what went wrong, or what you would like us to build. We read every one.</p>

          <div className="report-chips" role="radiogroup" aria-label="What kind of report is this?">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={c.key === category}
                className={`report-chip${c.key === category ? " report-chip--on" : ""}`}
                onClick={() => setCategory(c.key)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <label htmlFor="report-message" className="report-label">
            Describe it
          </label>
          <textarea
            id="report-message"
            className="report-text"
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, FEEDBACK_MAX))}
            placeholder={hint}
            rows={7}
            maxLength={FEEDBACK_MAX}
          />
          <div className="report-count">
            {length}/{FEEDBACK_MAX}
            {length > 0 && tooShort ? `  ·  at least ${FEEDBACK_MIN} characters` : ""}
          </div>

          <p className="report-note">
            Your report includes your account, the website version, your browser and the page you came from (so we can find the problem).
            Please do not write passwords or other private details in it.
          </p>
          {error ? (
            <p className="report-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="report-send" disabled={tooShort || sending}>
            {sending ? "Sending..." : "Send report"}
          </button>
        </form>
      )}
    </div>
  );
}
