import { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DeleteAccountCard() {
  const auth = useAuth();
  const [password, setPassword] = useState("");
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const remove = async () => {
    setBusy(true); setError("");
    try {
      await api.delete("/profile/me", { data: { password } });
      auth?.logout();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete the account.");
      setBusy(false);
    }
  };
  return (
    <section className="delete-account" style={{ marginTop: 24 }}>
      <h2>Delete my account</h2>
      <p>This cannot be undone. Posts and messages remain, shown as “Deleted User”.</p>
      <input className="input-field" type="password" aria-label="Your password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <label style={{ display: "block", margin: "8px 0" }}><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /> I understand</label>
      {error && <p role="alert">{error}</p>}
      <button type="button" className="get-app-download-btn" disabled={!password || !sure || busy} onClick={remove}>Delete account</button>
    </section>
  );
}
