import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../styles/pages/download.css";

export default function Terms() {
  const [terms, setTerms] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    api.get("/legal/terms").then((r) => setTerms(r.data.data)).catch(() => setFailed(true));
  }, []);
  return (
    <div className="dl-page"><div className="dl-wrap legal"><div className="dl-card">
      {failed ? <p role="alert">The Terms could not be loaded. Please try again.</p> : !terms ? <p>Loading…</p> : (
        <>
          <h1>{terms.title}</h1>
          <p>Version {terms.version} (draft)</p>
          {terms.sections.map((s) => (
            <section key={s.title}><h2>{s.title}</h2>{s.paragraphs.map((p) => <p key={p}>{p}</p>)}</section>
          ))}
        </>
      )}
      <p><Link to="/privacy">Privacy Notice</Link></p>
    </div></div></div>
  );
}
