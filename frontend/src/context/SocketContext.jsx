import { useEffect, useMemo } from "react";
import { io } from "socket.io-client";
import { SocketContext } from "./contexts";
import { useAuth } from "./hooks";
import { SOCKET_URL } from "../config";

// One live connection per login. It follows the token, so logging in starts
// it and logging out closes it, with no page reload needed.
export function SocketProvider({ children }) {
  const { token } = useAuth();

  const socket = useMemo(
    () => (token ? io(SOCKET_URL, { auth: { token }, autoConnect: false }) : null),
    [token]
  );

  useEffect(() => {
    if (!socket) return;
    socket.connect();
    return () => socket.disconnect();
  }, [socket]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}
