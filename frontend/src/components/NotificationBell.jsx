import { useState, useEffect, useRef } from "react";
import { FaBell } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useSocket } from "../context/hooks";

function NotificationBell() {
  const socket = useSocket();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  // Pending requests already waiting in the database
  useEffect(() => {
    let cancelled = false;
    api
      .get("/requests/incoming")
      .then((res) => {
        if (cancelled) return;
        const pending = res.data.map((req) => ({
          id: req._id,
          title: "Team request",
          body: `${req.fromUser.name} wants to collaborate.`,
          url: `/request/${req.token}`,
        }));
        setNotifications((current) => mergeById(current, pending));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // New ones, live
  useEffect(() => {
    if (!socket) return;
    const add = (data) => setNotifications((current) => mergeById([data], current));
    socket.on("new_notification", add);
    return () => socket.off("new_notification", add);
  }, [socket]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    setOpen((v) => !v);
    // Browsers only allow the permission prompt after a click
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  };

  const openNotification = (notification) => {
    setOpen(false);
    setNotifications((current) => current.filter((n) => n.id !== notification.id));
    if (notification.url) navigate(notification.url);
  };

  const count = notifications.length;

  return (
    <div ref={rootRef} style={{ position: "relative", zIndex: 1000 }}>
      <button
        type="button"
        onClick={toggle}
        aria-label={count ? `Notifications, ${count} new` : "Notifications"}
        aria-expanded={open}
        style={bellButton}
      >
        <FaBell size={20} color={count ? "#818cf8" : "#94a3b8"} />
        {count > 0 && <span style={badgeStyle}>{count > 9 ? "9+" : count}</span>}
      </button>

      {open && (
        <div style={dropdownStyle}>
          <div style={dropdownHeader}>Notifications</div>
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            {count === 0 ? (
              <div style={{ ...itemStyle, cursor: "default", opacity: 0.6 }}>No new requests</div>
            ) : (
              notifications.map((n) => (
                <button key={n.id} type="button" className="notif-item" style={itemStyle} onClick={() => openNotification(n)}>
                  <div style={{ fontSize: "13px", fontWeight: 600, color: "#fff" }}>{n.title}</div>
                  <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "2px" }}>{n.body}</div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function mergeById(first, second) {
  const seen = new Set();
  return [...first, ...second].filter((n) => {
    const key = n.id || n.url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const bellButton = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  padding: "8px",
  background: "transparent",
  border: "none",
  borderRadius: "10px",
};

const badgeStyle = {
  position: "absolute",
  top: "2px",
  right: "0px",
  minWidth: "18px",
  height: "18px",
  padding: "0 4px",
  background: "#ef4444",
  color: "#fff",
  borderRadius: "999px",
  fontSize: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: "bold",
  border: "2px solid #0b0d0f",
};

const dropdownStyle = {
  position: "absolute",
  top: "100%",
  right: 0,
  width: "min(280px, calc(100vw - 32px))",
  background: "#1e293b",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.1)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
  marginTop: "12px",
  color: "#e2e8f0",
  textAlign: "left",
  overflow: "hidden",
};

const dropdownHeader = {
  padding: "12px",
  borderBottom: "1px solid rgba(255,255,255,0.1)",
  fontWeight: "bold",
  fontSize: "14px",
};

const itemStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  textAlign: "left",
  color: "inherit",
  background: "transparent",
  border: "none",
  borderBottom: "1px solid rgba(255,255,255,0.05)",
};

export default NotificationBell;
