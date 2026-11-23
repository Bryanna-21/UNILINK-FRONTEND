import { io } from "socket.io-client";
import env from "../config/env";

// ONE live connection for the page while someone is signed in. (MessageThread keeps its own short-lived connection for
// typing indicators; the shared services/socket.js is not used here, so nothing else can disconnect this one.)
// Returns a stop() function. Does nothing when there is no token.
export function startRealtime({ onConnect, onDisconnect, onNotification, onCount, onMessage }) {
  let token = null;
  try {
    token = localStorage.getItem("token");
  } catch (error) {
    token = null;
  }
  if (!token) return () => {};

  const socket = io(env.SOCKET_URL, {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 30000,
  });

  if (onConnect) socket.on("connect", onConnect);
  if (onDisconnect) socket.on("disconnect", onDisconnect);
  if (onNotification) socket.on("notification:new", onNotification);
  if (onCount) socket.on("notification:count", onCount);
  if (onMessage) socket.on("message:new", onMessage);

  return () => {
    socket.removeAllListeners();
    socket.disconnect();
  };
}
