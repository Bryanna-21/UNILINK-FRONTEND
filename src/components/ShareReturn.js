import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { SHARE_KEY } from "../pages/SharedPage";

// After signing up from a shared page, go back to it.
export default function ShareReturn() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!isAuthenticated) return;
    let token = null;
    try { token = localStorage.getItem(SHARE_KEY); localStorage.removeItem(SHARE_KEY); } catch { return; }
    if (!token) return;
    api.post(`/share/${token}/joined`).catch(() => {});
    navigate(`/s/${token}`);
  }, [isAuthenticated, navigate]);
  return null;
}
