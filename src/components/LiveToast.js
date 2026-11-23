import React from "react";

// The body of a live notification toast: click it to open what it is about.
export default function LiveToast({ title, body, onOpen }) {
  return (
    <button type="button" className="live-toast" onClick={onOpen} aria-label={`${title}. ${body || ""} Open`}>
      <strong className="live-toast-title">{title}</strong>
      {body ? <span className="live-toast-body">{body}</span> : null}
    </button>
  );
}
