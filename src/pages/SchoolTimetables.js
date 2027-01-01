import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

export default function SchoolTimetables() {
  const { id } = useParams();
  return id ? <Detail id={id} key={id} /> : <List />;
}

function List() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/school-timetables")
      .then((r) => setItems(r.data.data || []))
      .catch((e) => setError(getErrorMessage(e, "Could not load timetables.")));
  }, []);
  return (
    <div>
      <h1>School timetable</h1>
      {error && <p role="alert">{error}</p>}
      {!items ? !error && <p>Loading…</p> : !items.length ? <p>No timetable has been published for you yet.</p> : items.map((t) => (
        <Link key={t.id} to={`/school-timetables/${t.id}`} className="sh-nav-card me-menu-item">
          <strong>{t.title}</strong>
          <span>{t.term} · {t.status}{t.windowOpen && !t.myVote ? " · your response is needed" : ""}</span>
        </Link>
      ))}
    </div>
  );
}

function Detail({ id }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.get(`/school-timetables/${id}`);
      setData(r.data.data);
    } catch (e) {
      setError(getErrorMessage(e, "Could not load this timetable."));
    }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const send = async (request, after) => {
    setBusy(true);
    setError("");
    try {
      await request();
      after?.();
      await load();
    } catch (e) {
      setError(getErrorMessage(e, "That could not be saved."));
    } finally {
      setBusy(false);
    }
  };
  const vote = (choice) => {
    if (choice === "object" && !reason.trim()) return setError("An objection needs a reason.");
    return send(() => api.put(`/school-timetables/${id}/vote`, { vote: choice, reason: reason.trim() }));
  };

  if (!data) return <p role={error ? "alert" : undefined}>{error || "Loading…"}</p>;
  return (
    <div>
      <Link to="/school-timetables">All timetables</Link>
      <h1>{data.title}</h1>
      <p>{data.term} · version {data.version} · {data.status}</p>
      {error && <p role="alert">{error}</p>}
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead><tr>{["Day", "Time", "Unit", "Lecturer", "Room"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {(data.entries || []).map((e, i) => (
              <tr key={i}><td>{e.day}</td><td>{e.start}–{e.end}</td><td>{e.unitCode} {e.unitName}</td><td>{e.lecturer}</td><td>{e.room}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.myVote && <p>You {data.myVote.vote === "approve" ? "approved" : "objected to"} this timetable.</p>}
      {data.windowOpen && (
        <>
          <textarea aria-label="Reason for objecting" placeholder="Reason (needed to object)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button type="button" className="list-btn" disabled={busy} onClick={() => vote("approve")}>Approve</button>
          <button type="button" className="list-btn" disabled={busy} onClick={() => vote("object")}>Object</button>
        </>
      )}
      <h2>Comments</h2>
      {(data.comments || []).map((c) => <p key={c.id}><strong>{c.userName}</strong> ({c.role}): {c.text}</p>)}
      {data.windowOpen && (
        <>
          <textarea aria-label="Your comment" placeholder="Suggest a change" value={comment} onChange={(e) => setComment(e.target.value)} />
          <button type="button" className="list-btn" disabled={busy || !comment.trim()} onClick={() => send(() => api.post(`/school-timetables/${id}/comments`, { text: comment.trim() }), () => setComment(""))}>Send comment</button>
        </>
      )}
    </div>
  );
}
