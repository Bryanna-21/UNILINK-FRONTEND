import { useState } from "react";

// Copy, WhatsApp and open-in-app for a post or profile.
export default function LinkActions({ path }) {
  const [note, setNote] = useState("");
  const url = `${window.location.origin}${path}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied.");
    } catch {
      setNote(url);
    }
  };
  return (
    <p>
      <button type="button" className="list-btn" onClick={copy}>Copy link</button>{" "}
      <a href={`https://wa.me/?text=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>{" · "}
      <a href={`unilink:/${path}`}>Open in app</a>
      {note && <span role="status"> {note}</span>}
    </p>
  );
}
