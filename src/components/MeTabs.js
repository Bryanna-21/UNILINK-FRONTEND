import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { postThumb } from "../utils/postThumb";

const get = async (url) => (await api.get(url)).data?.data;
const isVideo = (p) => p.media?.some((m) => m.type === "video");

// The same sections as the app's Me tab.
const TABS = {
  Posts: (id) => get(`/posts/user/${id}`),
  Reels: async (id) => ((await get(`/posts/user/${id}`)) || []).filter(isVideo),
  Reshared: (id) => get(`/posts/user/${id}/reshares`),
  Liked: () => get("/posts/liked"),
  Hidden: () => get("/posts/hidden"),
  Followers: (id) => get(`/follow/${id}/followers`),
  Following: (id) => get(`/follow/${id}/following`),
  Achievements: () => get("/profile/achievements"),
};
const PEOPLE = ["Followers", "Following"];

export default function MeTabs({ userId }) {
  const [tab, setTab] = useState("Posts");
  const [state, setState] = useState({ tab: "", items: [], error: false });
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    get(`/profile/summary/${userId}`).then(setCounts).catch(() => {});
  }, [userId]);

  const load = useCallback(() => {
    let live = true;
    TABS[tab](userId)
      .then((d) => live && setState({ tab, items: Array.isArray(d) ? d : [], error: false }))
      .catch(() => live && setState({ tab, items: [], error: true }));
    return () => { live = false; };
  }, [tab, userId]);
  useEffect(() => load(), [load]);

  const unhide = async (id) => {
    await api.delete(`/posts/hidden/${id}`);
    load();
  };

  const loading = state.tab !== tab;
  let body;
  if (loading) body = <p>Loading…</p>;
  else if (state.error) body = <p role="alert">Could not load this. Try again.</p>;
  else if (!state.items.length) body = <p>Nothing here yet.</p>;
  else if (PEOPLE.includes(tab)) {
    body = state.items.map((u) => (
      <Link key={u._id} to={`/user/${u._id}`} className="sh-nav-card me-menu-item"><strong>{u.name}</strong><span>{u.username ? `@${u.username}` : ""}</span></Link>
    ));
  } else if (tab === "Achievements") {
    body = state.items.map((a) => <div key={a._id} className="sh-nav-card"><strong>{a.title}</strong><p>{a.description}</p></div>);
  } else {
    body = (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
        {state.items.map((p) => {
          const thumb = postThumb(p.media);
          const label = p.title || p.content || p.media?.[0]?.originalName || "Post";
          const tile = (
            <div style={{ aspectRatio: "3 / 4", overflow: "hidden", position: "relative", border: "1px solid var(--border, #8884)" }}>
              {thumb ? <img src={thumb} alt={label} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <p style={{ padding: 8, overflowWrap: "anywhere" }}>{label}</p>}
              {isVideo(p) && <span aria-label="Video" style={{ position: "absolute", top: 4, right: 6 }}>▶</span>}
            </div>
          );
          return (
            <div key={p._id}>
              {tab === "Hidden" ? tile : <Link to={`/post/${p._id}`}>{tile}</Link>}
              {tab === "Hidden" && <button type="button" className="list-btn" onClick={() => unhide(p._id)}>Unhide</button>}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {counts && <p><strong>{counts.postsCount ?? 0}</strong> posts · <strong>{counts.followersCount ?? 0}</strong> followers · <strong>{counts.followingCount ?? 0}</strong> following</p>}
      <div role="tablist" style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "12px 0" }}>
        {Object.keys(TABS).map((name) => (
          <button key={name} type="button" role="tab" aria-selected={tab === name} className="list-btn" style={{ opacity: tab === name ? 1 : 0.6 }} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>
      {body}
    </>
  );
}
