import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaGithub, FaLinkedin, FaCode, FaFire, FaTerminal, FaCommentDots } from "react-icons/fa";
import { MdCheckCircle, MdChevronRight } from "react-icons/md";
import api, { errorMessage } from "../api";
import { useAuth, useSocket } from "../context/hooks";
import NotificationBell from "../components/NotificationBell";

const GREETINGS = {
  hackathon: "Hi fellow hackathon participants 👋",
  research: "Hi fellow researchers 🔬",
  project: "Hi project builders 🛠️",
  quiz: "Hi quiz enthusiasts 🧠",
};

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

function Matches() {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [pending, setPending] = useState({}); // userId -> true while sending
  const [cardErrors, setCardErrors] = useState({}); // userId -> message

  const loadMatches = useCallback(async () => {
    try {
      const res = await api.get("/match");
      setMatches(res.data);
      setLoadError("");
    } catch (err) {
      setLoadError(errorMessage(err, "Couldn't load your matches."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  // A request or an acceptance changes who you can chat with: refresh.
  useEffect(() => {
    if (!socket) return;
    socket.on("new_notification", loadMatches);
    return () => socket.off("new_notification", loadMatches);
  }, [socket, loadMatches]);

  const setConnection = (id, connection) =>
    setMatches((list) => list.map((m) => (m._id === id ? { ...m, connection } : m)));

  const connect = async (match) => {
    setPending((p) => ({ ...p, [match._id]: true }));
    setCardErrors((e) => ({ ...e, [match._id]: "" }));
    try {
      await api.post("/requests", { toUser: match._id });
      setConnection(match._id, { status: "sent" });
    } catch (err) {
      setCardErrors((e) => ({ ...e, [match._id]: errorMessage(err, "Couldn't send the request.") }));
      if (err.response?.status === 409) loadMatches();
    } finally {
      setPending((p) => ({ ...p, [match._id]: false }));
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const availability = user?.availability;

  return (
    <div style={containerStyle}>
      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 1 }}>
        <div style={headerCard}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div style={profilePill}>{initials(user?.name)}</div>
            <div style={{ minWidth: 0 }}>
              <div style={headerName}>{user?.name || "You"}</div>
              <div style={{ fontSize: 13, color: "#9ca3af", textTransform: "capitalize" }}>
                {availability || "Looking for collaborators"}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
            <NotificationBell />
            <button type="button" onClick={handleLogout} style={logoutButtonStyle}>
              Log out
            </button>
          </div>
        </div>

        <header style={{ marginBottom: "40px" }}>
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={statusBadge}>
              <span style={pulseDot} /> IDEA · CODE · PARTICIPATE
            </div>
            <h1 style={titleStyle}>{GREETINGS[availability] || "Hi collaborators 👋"}</h1>
            <p style={subtitleStyle}>Matches curated for your {availability || "collaboration"} goals.</p>
          </motion.div>
        </header>

        {loading ? (
          <div style={{ color: "#9ca3af", fontWeight: 600 }}>Finding your matches…</div>
        ) : loadError ? (
          <div style={emptyCard}>
            <p style={{ marginBottom: 14 }}>{loadError}</p>
            <button type="button" onClick={() => { setLoading(true); loadMatches(); }} style={actionButtonStyle}>
              Try again
            </button>
          </div>
        ) : matches.length === 0 ? (
          <div style={emptyCard}>
            <h2 style={{ fontSize: 20, marginBottom: 8, color: "#f8fafc" }}>No matches yet</h2>
            <p style={{ color: "#94a3b8", maxWidth: 460 }}>
              A match is someone in the {availability || "same"} pool who has a skill you're looking for and
              is looking for one of yours. Check back as more people join.
            </p>
          </div>
        ) : (
          <div style={gridStyle}>
            <AnimatePresence>
              {matches.map((m, i) => (
                <motion.div
                  key={m._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(i, 10) * 0.05 }}
                  style={cardStyle}
                >
                  <div style={cardHeaderAlt}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", minWidth: 0 }}>
                      <div style={avatarCircle}>{initials(m.name)}</div>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={nameStyle}>{m.name}</h3>
                        <div style={matchScore} title="How well your skills and theirs cover what each of you is looking for">
                          <FaFire /> {m.compatibility}% compatibility
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={skillBox}>
                    <div style={skillLabel}>
                      <FaTerminal /> CORE STACK
                    </div>
                    <div style={skillContainerStyle}>
                      {m.skills.map((skill) => (
                        <span key={skill} style={pillStyle}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={footerStyle}>
                    <div style={socialGroupStyle}>
                      {m.portfolio?.github && <SocialIcon icon={<FaGithub />} url={m.portfolio.github} label="GitHub" />}
                      {m.portfolio?.linkedin && (
                        <SocialIcon icon={<FaLinkedin />} url={m.portfolio.linkedin} color="#0a66c2" label="LinkedIn" />
                      )}
                      {(m.portfolio?.codingProfile || m.portfolio?.leetcode) && (
                        <SocialIcon
                          icon={<FaCode />}
                          url={m.portfolio.codingProfile || m.portfolio.leetcode}
                          color="#10b981"
                          label="Coding profile"
                        />
                      )}
                    </div>

                    <ConnectionAction
                      match={m}
                      busy={Boolean(pending[m._id])}
                      onConnect={() => connect(m)}
                    />
                  </div>

                  {cardErrors[m._id] && (
                    <p role="alert" style={cardError}>
                      {cardErrors[m._id]}
                    </p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

function ConnectionAction({ match, busy, onConnect }) {
  const { status, conversationId, token } = match.connection || {};

  if (status === "connected") {
    return (
      <Link to={`/chat/${conversationId}`} style={{ ...chatButton, textDecoration: "none" }}>
        <FaCommentDots style={{ marginRight: 8 }} />
        Chat
      </Link>
    );
  }
  if (status === "received") {
    return (
      <Link to={`/request/${token}`} style={{ ...actionButtonStyle, textDecoration: "none" }}>
        Respond <MdChevronRight />
      </Link>
    );
  }
  if (status === "sent") {
    return (
      <span style={sentButtonStyle}>
        <MdCheckCircle /> Requested
      </span>
    );
  }
  return (
    <button type="button" disabled={busy} onClick={onConnect} style={actionButtonStyle}>
      {busy ? "Sending…" : <>Connect <MdChevronRight /></>}
    </button>
  );
}

const SocialIcon = ({ icon, url, label, color = "#94a3b8" }) => (
  <a href={url} target="_blank" rel="noreferrer noopener" aria-label={label} title={label} style={{ color, fontSize: "1.15rem", display: "flex" }}>
    {icon}
  </a>
);

/** STYLES **/
const containerStyle = { minHeight: "100vh", padding: "clamp(20px, 6vw, 72px) clamp(16px, 4vw, 40px)", backgroundColor: "#0b0d0f", backgroundImage: "radial-gradient(at 0% 0%, rgba(99,102,241,0.06) 0, transparent 40%)", color: "#eef2f6" };
const headerCard = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.02)", padding: "12px 16px", borderRadius: 14, marginBottom: 28, border: "1px solid rgba(255,255,255,0.06)" };
const headerName = { fontSize: 17, fontWeight: 800, color: "#f8fafc", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };
const profilePill = { width: 44, height: 44, flexShrink: 0, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#157a43,#34d399)", color: "#061117", fontWeight: 800 };
const avatarCircle = { width: 48, height: 48, flexShrink: 0, borderRadius: 12, background: "#1f2933", color: "#e6edf3", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 };
const cardHeaderAlt = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 };
const chatButton = { padding: "8px 14px", background: "linear-gradient(90deg,#86efac,#34d399)", color: "#042014", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center" };
const statusBadge = { display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(34,197,94,0.08)", padding: "6px 12px", borderRadius: "20px", fontSize: "10px", fontWeight: 800, letterSpacing: "1px", color: "#6ee7b7", border: "1px solid rgba(34,197,94,0.18)", marginBottom: "16px" };
const pulseDot = { height: "6px", width: "6px", backgroundColor: "#10b981", borderRadius: "50%", boxShadow: "0 0 8px rgba(16,185,129,0.9)" };
const titleStyle = { fontSize: "clamp(1.8rem, 5vw, 2.8rem)", fontWeight: 800, marginBottom: "12px", letterSpacing: "-1px", lineHeight: 1.15, color: "#f8fafc" };
const subtitleStyle = { color: "#9ae6b4", fontSize: "1.05rem", maxWidth: "500px" };
const gridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))", gap: "20px" };
const cardStyle = { background: "#0f172a", border: "1px solid rgba(255, 255, 255, 0.06)", borderRadius: "20px", padding: "22px", display: "flex", flexDirection: "column", justifyContent: "space-between" };
const emptyCard = { ...cardStyle, padding: "28px", color: "#e5e7eb", alignItems: "flex-start" };
const nameStyle = { fontSize: "1.2rem", fontWeight: 700, color: "#fff", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
const matchScore = { fontSize: "12px", color: "#86efac", fontWeight: 600, marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" };
const skillBox = { background: "rgba(34,197,94,0.03)", padding: "14px", borderRadius: "12px", marginBottom: "20px" };
const skillLabel = { display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px", color: "#64748b", fontSize: "11px", fontWeight: 700, letterSpacing: "1px" };
const skillContainerStyle = { display: "flex", flexWrap: "wrap", gap: "6px" };
const pillStyle = { background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.12)", padding: "4px 10px", borderRadius: "6px", fontSize: "12px", fontWeight: 600, color: "#cbd5e1" };
const footerStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 };
const actionButtonStyle = { padding: "8px 16px", background: "#e6edf3", color: "#0b1220", border: "none", borderRadius: "10px", fontWeight: 700, fontSize: "13px", display: "flex", alignItems: "center", gap: 2 };
const sentButtonStyle = { padding: "8px 14px", background: "rgba(34,197,94,0.1)", color: "#6ee7b7", border: "1px solid rgba(34,197,94,0.2)", borderRadius: "10px", fontSize: "13px", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 };
const socialGroupStyle = { display: "flex", gap: "14px" };
const logoutButtonStyle = { background: "rgba(255,255,255,0.06)", color: "#e5e7eb", border: "1px solid rgba(255,255,255,0.1)", padding: "8px 14px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, whiteSpace: "nowrap" };
const cardError = { color: "#f87171", fontSize: "12px", marginTop: 12 };

export default Matches;
