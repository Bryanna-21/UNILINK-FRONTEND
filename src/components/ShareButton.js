import { useState } from "react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

export default function ShareButton({ postId }) {
  const [info, setInfo] = useState("");
  const [link, setLink] = useState("");
  const share = async () => {
    try {
      const { token, joined } = (await api.post(`/share/posts/${postId}`)).data.data;
      setLink(`${window.location.origin}/s/${token}`);
      setInfo(`${joined} joined from this page. Anyone with the link can see the first two pages.`);
    } catch (e) {
      setInfo(getErrorMessage(e, "Could not create the link."));
    }
  };
  const off = async () => {
    try { await api.delete(`/share/posts/${postId}`); setLink(""); setInfo("Link switched off."); }
    catch (e) { setInfo(getErrorMessage(e, "Could not switch it off.")); }
  };
  return (
    <div>
      <button type="button" className="list-btn" onClick={share}>Share outside UniLink</button>
      {link && <p><input readOnly aria-label="Share link" value={link} onFocus={(e) => e.target.select()} style={{ width: "100%" }} /><a href={`https://wa.me/?text=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>{" · "}<button type="button" className="list-btn" onClick={off}>Turn link off</button></p>}
      {info && <p role="status">{info}</p>}
    </div>
  );
}
