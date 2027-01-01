import { useEffect, useState } from "react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

export default function FinancialSupport() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/opportunities")
      .then((r) => setItems(r.data.data || []))
      .catch((e) => setError(getErrorMessage(e, "Could not load financial support.")));
  }, []);
  return (
    <div>
      <h1>Financial support</h1>
      {error && <p role="alert">{error}</p>}
      {!items ? !error && <p>Loading…</p> : !items.length ? <p>Nothing is listed yet.</p> : items.map((o) => (
        <div key={o._id || o.id || o.title} className="sh-nav-card">
          <strong>{o.title}</strong>
          <p>{[o.type, o.provider, o.universityName, o.amountText].filter(Boolean).join(" · ")}</p>
          {o.description && <p>{o.description}</p>}
          {o.eligibility && <p>Who can apply: {o.eligibility}</p>}
          {o.deadline && <p>Deadline: {new Date(o.deadline).toLocaleDateString()}</p>}
          {/^https?:\/\//i.test(o.link || "") && <a href={o.link} target="_blank" rel="noreferrer">Open application page</a>}
        </div>
      ))}
    </div>
  );
}
