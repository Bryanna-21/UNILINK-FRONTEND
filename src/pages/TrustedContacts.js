import { useEffect, useState } from "react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

export const MAX_CONTACTS = 5; // the same limit as the app
const EMPTY = { name: "", phone: "", relationship: "" };

export default function TrustedContacts() {
  const [contacts, setContacts] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/profile/trusted-contacts")
      .then((r) => setContacts(r.data.data || []))
      .catch((e) => setError(getErrorMessage(e, "Could not load your trusted contacts.")));
  }, []);

  const run = async (request, fallback) => {
    setBusy(true);
    setError("");
    try {
      const r = await request();
      setContacts(r.data.data || []);
      return true;
    } catch (e) {
      setError(getErrorMessage(e, fallback));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (event) => {
    event.preventDefault();
    const body = { name: form.name.trim(), phone: form.phone.trim(), relationship: form.relationship.trim() || undefined };
    if (!body.name || body.phone.replace(/\D/g, "").length < 7) {
      setError("Enter a name and a full phone number.");
      return;
    }
    if (await run(() => api.post("/profile/trusted-contacts", body), "Could not save this contact.")) setForm(EMPTY);
  };

  const remove = (c) => {
    if (window.confirm(`Remove ${c.name} from your trusted contacts?`)) {
      run(() => api.delete(`/profile/trusted-contacts/${c._id}`), "Could not remove this contact.");
    }
  };

  const field = (key, label, type = "text") => (
    <input className="input-field" type={type} aria-label={label} placeholder={label} value={form[key]} maxLength={80} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  );

  return (
    <div>
      <h1>Trusted contacts</h1>
      <p>When you send an SOS, UniLink tries to text these people. Delivery is not guaranteed, so call for help if you can.</p>
      {error && <p role="alert">{error}</p>}
      {contacts === null ? !error && <p>Loading…</p> : (
        <>
          {!contacts.length && <p>No trusted contacts yet.</p>}
          {contacts.map((c) => (
            <div key={c._id} className="sh-nav-card">
              <strong>{c.name}</strong>
              <p>{c.phone}{c.relationship ? ` · ${c.relationship}` : ""}</p>
              <button type="button" className="list-btn" disabled={busy} onClick={() => remove(c)}>Remove</button>
            </div>
          ))}
          {contacts.length >= MAX_CONTACTS ? <p>You have the maximum of {MAX_CONTACTS} contacts.</p> : (
            <form onSubmit={add}>
              {field("name", "Name")}
              {field("phone", "Phone number", "tel")}
              {field("relationship", "Relationship (optional)")}
              <button type="submit" className="list-btn" disabled={busy}>Add contact</button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
