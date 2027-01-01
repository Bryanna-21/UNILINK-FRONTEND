import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export const SHARE_KEY = "unilink_share";

export default function SharedPage() {
  const { token } = useParams();
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get(`/share/${token}${isAuthenticated ? "/full" : ""}`)
      .then((r) => setData(r.data.data))
      .catch(() => setError("This link is no longer available."));
  }, [token, isAuthenticated]);
  const remember = () => { try { localStorage.setItem(SHARE_KEY, token); } catch { /* private mode */ } };
  if (!data) return <p role={error ? "alert" : undefined} style={{ padding: 20 }}>{error || "Loading…"}</p>;
  const more = data.totalPages - data.pages.length;
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: 16 }}>
      <h1>{data.title}</h1>
      <p>Shared by {data.author} on UniLink</p>
      {data.pages.map((url, i) => <img key={url} src={url} alt={`Page ${i + 1}`} style={{ width: "100%", marginBottom: 8 }} />)}
      {!isAuthenticated && (
        <p>
          <Link className="list-btn" to="/register" onClick={remember}>{more > 0 ? `Join to read ${more} more page${more > 1 ? "s" : ""}` : "Join UniLink"}</Link>{" "}
          <Link to="/login" onClick={remember}>I have an account</Link>
        </p>
      )}
    </main>
  );
}
