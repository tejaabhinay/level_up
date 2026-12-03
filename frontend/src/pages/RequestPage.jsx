import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaGithub, FaLinkedin, FaCode } from "react-icons/fa";
import api, { errorMessage } from "../api";

function RequestPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/requests/token/${token}`)
      .then((res) => !cancelled && setRequest(res.data))
      .catch((err) => !cancelled && setError(errorMessage(err, "Unable to load this request.")));
    return () => {
      cancelled = true;
    };
  }, [token]);

  const answer = async (status) => {
    setBusy(status);
    setError("");
    try {
      const res = await api.patch(`/requests/${request._id}`, { status });
      if (status === "accepted" && res.data.conversationId) {
        navigate(`/chat/${res.data.conversationId}`, { replace: true });
      } else {
        navigate("/matches", { replace: true });
      }
    } catch (err) {
      setError(errorMessage(err, "Couldn't answer this request."));
      setBusy("");
    }
  };

  if (!request) {
    return (
      <div style={page}>
        <div style={card}>
          {error ? (
            <>
              <p style={{ marginBottom: 16 }}>{error}</p>
              <Link to="/matches" style={{ color: "#818cf8", fontWeight: 600 }}>
                Back to your matches
              </Link>
            </>
          ) : (
            <p style={{ opacity: 0.8 }}>Loading request…</p>
          )}
        </div>
      </div>
    );
  }

  const { fromUser } = request;
  const links = [
    fromUser.portfolio?.github && { url: fromUser.portfolio.github, icon: <FaGithub />, label: "GitHub" },
    fromUser.portfolio?.linkedin && { url: fromUser.portfolio.linkedin, icon: <FaLinkedin />, label: "LinkedIn" },
    fromUser.portfolio?.codingProfile && { url: fromUser.portfolio.codingProfile, icon: <FaCode />, label: "Coding profile" },
  ].filter(Boolean);

  return (
    <div style={page}>
      <div style={card}>
        <h1 style={{ color: "#e0e7ff", fontSize: "22px", lineHeight: 1.3 }}>
          {fromUser.name} wants to collaborate 🚀
        </h1>

        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 16 }}>
          {fromUser.skills.map((skill) => (
            <span key={skill} style={pill}>
              {skill}
            </span>
          ))}
        </div>

        {links.length > 0 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 16, fontSize: 20 }}>
            {links.map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noreferrer noopener" aria-label={l.label} title={l.label} style={{ color: "#cbd5e1", display: "flex" }}>
                {l.icon}
              </a>
            ))}
          </div>
        )}

        {error && (
          <p role="alert" style={{ color: "#f87171", fontSize: 13, marginTop: 16 }}>
            {error}
          </p>
        )}

        <div style={{ marginTop: 24 }}>
          <button type="button" disabled={Boolean(busy)} onClick={() => answer("accepted")} style={{ ...button, background: "#22c55e", color: "#04130a", marginBottom: 10 }}>
            {busy === "accepted" ? "Accepting…" : "Accept and start chatting"}
          </button>
          <button type="button" disabled={Boolean(busy)} onClick={() => answer("rejected")} style={{ ...button, background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.35)" }}>
            {busy === "rejected" ? "Declining…" : "Decline"}
          </button>
        </div>
      </div>
    </div>
  );
}

const page = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #020617, #000)",
  color: "#e5e7eb",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "24px 16px",
};

const card = {
  background: "rgba(15, 23, 42, 0.85)",
  border: "1px solid rgba(255,255,255,0.08)",
  padding: "30px",
  borderRadius: "18px",
  width: "min(400px, 100%)",
  textAlign: "center",
};

const pill = {
  background: "rgba(99,102,241,0.12)",
  border: "1px solid rgba(99,102,241,0.25)",
  padding: "4px 10px",
  borderRadius: "999px",
  fontSize: "12px",
  color: "#c7d2fe",
};

const button = {
  width: "100%",
  padding: "11px",
  border: "none",
  borderRadius: "10px",
  fontWeight: 700,
};

export default RequestPage;
