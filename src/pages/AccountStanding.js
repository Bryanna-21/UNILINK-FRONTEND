import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

export default function AccountStanding() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [text, setText] = useState({});

  const load = useCallback(() => {
    api.get("/safety/me/standing")
      .then((r) => setData(r.data.data))
      .catch((e) => setError(e.response?.data?.message || "Could not load your account standing."));
  }, []);
  useEffect(() => { load(); }, [load]);

  const appeal = async (action) => {
    setError("");
    try {
      await api.post(`/safety/actions/${action.id}/appeal`, { statement: (text[action.id] || "").trim() });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not send your appeal.");
    }
  };

  return (
    <div>
      <h1>Account standing</h1>
      {error && <p role="alert">{error}</p>}
      {!data ? !error && <p>Loading…</p> : !data.actions?.length ? <p>No actions have been taken on your account.</p> : data.actions.map((a) => (
        <div key={a.id} className="sh-nav-card">
          <strong>{a.label}</strong>
          <p>{a.reason}</p>
          <p>Status: {a.status}{a.expiresAt ? `, until ${new Date(a.expiresAt).toLocaleDateString()}` : ""}</p>
          {a.appeal && <p>Appeal: {String(a.appeal.status).replace("_", " ")}</p>}
          {!a.appeal && a.canAppeal && (
            <>
              <textarea aria-label="Your appeal" placeholder="Why should this be reconsidered?" value={text[a.id] || ""} onChange={(e) => setText({ ...text, [a.id]: e.target.value })} />
              <button type="button" className="list-btn" disabled={!(text[a.id] || "").trim()} onClick={() => appeal(a)}>Send appeal</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
