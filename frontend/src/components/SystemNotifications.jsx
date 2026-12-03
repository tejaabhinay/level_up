import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../context/hooks";

// While the tab is in the background, team requests also show up as a
// system notification (if the user allowed them from the bell). In the
// foreground the bell's badge is enough.
function SystemNotifications() {
  const socket = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket || !("Notification" in window)) return;

    const show = (data) => {
      if (!document.hidden || Notification.permission !== "granted") return;
      const notification = new Notification(data.title, { body: data.body, icon: "/favicon.svg" });
      notification.onclick = () => {
        window.focus();
        if (data.url) navigate(data.url);
        notification.close();
      };
    };

    socket.on("new_notification", show);
    return () => socket.off("new_notification", show);
  }, [socket, navigate]);

  return null;
}

export default SystemNotifications;
