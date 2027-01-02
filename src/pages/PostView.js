import LinkActions from "../components/LinkActions";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import ShareButton from "../components/ShareButton";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import CommentsSheet from "../components/campus/CommentsSheet";

export default function PostView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");
  const [showComments, setShowComments] = useState(false);

  const load = useCallback(() => {
    api.get(`/posts/${id}`)
      .then((r) => setPost(r.data.data))
      .catch((e) => { setPost(null); setError(e.response?.data?.message || "This post could not be loaded."); });
  }, [id]);
  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <button type="button" className="list-btn" onClick={() => navigate(-1)}>Back</button>
      {!post ? <p role={error ? "alert" : undefined}>{error || "Loading…"}</p> : (
        <>
          <PostCard post={post} refresh={load} />
          <LinkActions path={`/post/${id}`} />
          {post.userId === user?.id && <ShareButton postId={post._id} />}
          <button type="button" className="list-btn" onClick={() => setShowComments(true)}>Comments</button>
          {showComments && <CommentsSheet post={post} onClose={() => setShowComments(false)} onCountChange={() => {}} />}
        </>
      )}
    </div>
  );
}
