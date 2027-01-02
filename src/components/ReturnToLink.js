import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const KEY = "unilink_return";

// Someone who opens a post or profile link while signed out lands there after signing in.
export default function ReturnToLink() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    try {
      if (!isAuthenticated) {
        if (/^\/(post|user)\/[a-f0-9]{24}$/i.test(pathname)) sessionStorage.setItem(KEY, pathname);
        return;
      }
      const wanted = sessionStorage.getItem(KEY);
      if (!wanted) return;
      sessionStorage.removeItem(KEY);
      if (wanted !== pathname) navigate(wanted);
    } catch {
      // storage unavailable: sign-in still works, without the return trip
    }
  }, [isAuthenticated, pathname, navigate]);
  return null;
}
