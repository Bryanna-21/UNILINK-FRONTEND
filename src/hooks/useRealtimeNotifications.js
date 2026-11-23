import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import LiveToast from "../components/LiveToast";
import { startRealtime } from "../services/realtime";
import userNotificationService from "../services/userNotificationService";
import { publish } from "../utils/liveBus";
import { resolveWebLink } from "../utils/notificationLinks";
import {
  copyForMessage,
  copyForNotification,
  isInThread,
  parseCountEvent,
  parseMessageEvent,
  parseNotificationEvent,
} from "../utils/realtimeEvents";

// The notifications page is for students and lecturers only.
const LIVE_ROLES = ["student", "lecturer"];

// Mounted once in the main layout. While the page is open and someone is signed in, notifications arrive live: the bell
// badge moves, the Notifications page refreshes, and a small toast appears. A sign-out ends the connection (and the
// server also ends it on "sign out of all devices").
export default function useRealtimeNotifications(user) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const userId = user?.id || user?._id;
  const role = user?.role;

  useEffect(() => {
    if (!userId || !LIVE_ROLES.includes(role)) return undefined;
    let cancelled = false;

    // The server's own numbers, on connect and reconnect, so a missed event never leaves a wrong badge. A dead session
    // shows up here as a 401, which signs the person out the usual way.
    const refreshCounts = async () => {
      try {
        const res = await userNotificationService.getMyNotifications();
        const parsed = parseCountEvent({ unreadCount: res?.unreadCount, counts: res?.counts });
        if (parsed && !cancelled) publish("count", parsed);
      } catch (error) {
        // Live is a bonus: a failed refresh is not worth bothering anyone about.
      }
    };

    const show = (id, copy, route) =>
      toast(
        (t) => (
          <LiveToast
            title={copy.title}
            body={copy.body}
            onOpen={() => {
              toast.dismiss(t.id);
              if (route) navigateRef.current(route);
            }}
          />
        ),
        { id, duration: 5000 }
      );

    const stop = startRealtime({
      onConnect: refreshCounts,
      onDisconnect: (reason) => {
        if (reason === "io server disconnect") refreshCounts();
      },
      onNotification: (raw) => {
        const n = parseNotificationEvent(raw);
        if (!n) return;
        publish("notification", n);
        if (pathRef.current.startsWith("/notifications-me")) return; // the list refreshes itself
        show(n.id || undefined, copyForNotification(n), resolveWebLink(n.link));
      },
      onCount: (raw) => {
        const c = parseCountEvent(raw);
        if (c) publish("count", c);
      },
      onMessage: (raw) => {
        const m = parseMessageEvent(raw);
        if (!m) return;
        publish("message", m);
        if (isInThread(pathRef.current, m.conversationId)) return;
        show(`msg-${m.messageId}`, copyForMessage(m), `/messages/${m.conversationId}`);
      },
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [userId, role]);
}
