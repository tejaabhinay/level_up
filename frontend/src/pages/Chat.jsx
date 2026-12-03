import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MdDone, MdDoneAll } from "react-icons/md";
import { FaArrowLeft } from "react-icons/fa";
import api, { errorMessage } from "../api";
import { useAuth, useSocket } from "../context/hooks";

const senderId = (message) => message.sender?._id ?? message.sender;

// Messages can arrive twice (the API reply and the live echo): keep one.
const addMessage = (list, message) =>
  list.some((m) => m._id === message._id) ? list : [...list, message];

function Chat() {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const socket = useSocket();

  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const bottomRef = useRef(null);

  const myId = user?._id;

  // History, straight from the API: it does not wait for the live connection
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get(`/chat/conversation/${conversationId}`),
      api.get(`/chat/messages/${conversationId}`),
    ])
      .then(([convRes, msgRes]) => {
        if (cancelled) return;
        setConversation(convRes.data);
        setMessages(msgRes.data);
        setLoadError("");
      })
      .catch((err) => {
        if (!cancelled) setLoadError(errorMessage(err, "Couldn't open this chat."));
      });
    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  // Live updates
  useEffect(() => {
    if (!socket) return;

    const join = () => socket.emit("joinConversation", conversationId);
    const onMessage = (message) => {
      if (String(message.conversation) === conversationId) {
        setMessages((list) => addMessage(list, message));
      }
    };
    const onSeen = ({ conversationId: id, messageIds }) => {
      if (id !== conversationId) return;
      setMessages((list) => list.map((m) => (messageIds.includes(m._id) ? { ...m, seen: true } : m)));
    };

    if (socket.connected) join();
    socket.on("connect", join); // rejoin after a reconnect
    socket.on("receiveMessage", onMessage);
    socket.on("messageSeen", onSeen);

    return () => {
      socket.emit("leaveConversation", conversationId);
      socket.off("connect", join);
      socket.off("receiveMessage", onMessage);
      socket.off("messageSeen", onSeen);
    };
  }, [conversationId, socket]);

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  // Tell the other person their messages were read
  const unseenFromThem = useMemo(
    () => messages.filter((m) => senderId(m) !== myId && !m.seen).length,
    [messages, myId]
  );
  useEffect(() => {
    if (!unseenFromThem) return;
    api.patch(`/chat/messages/${conversationId}/seen`).catch(() => {});
  }, [conversationId, unseenFromThem]);

  const send = async (e) => {
    e.preventDefault();
    const content = input.trim();
    if (!content || sending) return;

    setSending(true);
    setSendError("");
    try {
      const res = await api.post("/chat/messages", { conversationId, content });
      setMessages((list) => addMessage(list, res.data));
      setInput("");
    } catch (err) {
      // the typed text stays in the box so nothing is lost
      setSendError(errorMessage(err, "Message not sent. Try again."));
    } finally {
      setSending(false);
    }
  };

  const other = conversation?.participants?.find((p) => p._id !== myId);
  const otherName = other?.name || "Chat";
  const initials = otherName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (loadError) {
    return (
      <div style={chatPage}>
        <div style={{ ...chatHeader, flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
          <p style={{ color: "#e5e7eb" }}>{loadError}</p>
          <Link to="/matches" style={{ color: "#818cf8", fontWeight: 600 }}>
            Back to your matches
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={chatPage}>
      <div style={chatHeader}>
        <Link to="/matches" style={backLink} aria-label="Back to matches">
          <FaArrowLeft />
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <div style={headerAvatar}>{initials || "…"}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {otherName}
            </div>
            {other?.skills?.length > 0 && (
              <div style={{ fontSize: 12, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {other.skills.join(" · ")}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16, maxWidth: 820, width: "100%" }}>
        <div style={messageContainer} aria-live="polite">
          {conversation && messages.length === 0 && (
            <p style={{ color: "#64748b", textAlign: "center", marginTop: 40 }}>
              You're connected. Say hi and plan your next build!
            </p>
          )}

          {messages.map((m) => {
            const isMine = senderId(m) === myId;
            const time = new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            return (
              <div key={m._id} style={{ display: "flex", justifyContent: isMine ? "flex-end" : "flex-start", marginBottom: 12 }}>
                {!isMine && <div style={smallAvatar}>{initials.slice(0, 1)}</div>}
                <div style={{ maxWidth: "78%", display: "flex", flexDirection: "column", alignItems: isMine ? "flex-end" : "flex-start" }}>
                  <div
                    style={{
                      background: isMine ? "linear-gradient(90deg,#4f46e5,#6366f1)" : "#1e293b",
                      padding: "10px 16px",
                      borderRadius: isMine ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                      color: "#fff",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {m.content}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 10, color: "#94a3b8" }}>
                    {time}
                    {isMine &&
                      (m.seen ? (
                        <MdDoneAll style={{ color: "#34d399" }} aria-label="Seen" />
                      ) : (
                        <MdDone aria-label="Sent" />
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form style={composer} onSubmit={send}>
          <label htmlFor="chat-input" className="visually-hidden">
            Message
          </label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message…"
            autoComplete="off"
            maxLength={2000}
            style={composerInput}
          />
          <button type="submit" disabled={!input.trim() || sending} style={composerButton}>
            {sending ? "…" : "Send"}
          </button>
        </form>
        {sendError && (
          <p role="alert" style={{ color: "#f87171", fontSize: 13, marginTop: 8 }}>
            {sendError}
          </p>
        )}
      </div>
    </div>
  );
}

// STYLES
const chatPage = {
  padding: "clamp(12px, 3vw, 20px)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  minHeight: "100vh",
  background: "linear-gradient(180deg,#020617,#000)",
};

const chatHeader = {
  width: "100%",
  maxWidth: 820,
  display: "flex",
  alignItems: "center",
  gap: 16,
  padding: "12px 20px",
  borderRadius: "16px",
  background: "rgba(15, 23, 42, 0.9)",
  border: "1px solid rgba(255,255,255,0.05)",
};

const backLink = { color: "#94a3b8", fontSize: "20px", textDecoration: "none", display: "flex" };

const headerAvatar = {
  width: 44,
  height: 44,
  flexShrink: 0,
  borderRadius: "12px",
  background: "linear-gradient(135deg,#4f46e5,#6366f1)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 800,
  fontSize: "18px",
};

const messageContainer = {
  padding: "20px",
  borderRadius: "16px",
  background: "rgba(15, 23, 42, 0.4)",
  height: "calc(100vh - 220px)",
  minHeight: 280,
  overflowY: "auto",
  border: "1px solid rgba(255,255,255,0.03)",
};

const smallAvatar = {
  width: 32,
  height: 32,
  flexShrink: 0,
  borderRadius: "50%",
  background: "#334155",
  color: "#e2e8f0",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginRight: 8,
  fontSize: "12px",
  fontWeight: "bold",
};

const composer = {
  display: "flex",
  gap: 12,
  marginTop: 16,
  width: "100%",
};

const composerInput = {
  flex: 1,
  minWidth: 0,
  padding: "14px 18px",
  borderRadius: "12px",
  background: "#0f172a",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.1)",
  fontSize: "15px",
};

const composerButton = {
  padding: "0 24px",
  borderRadius: "12px",
  background: "#4f46e5",
  color: "#fff",
  border: "none",
  fontWeight: 700,
};

export default Chat;
