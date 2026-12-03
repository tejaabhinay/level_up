import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/hooks";

// Only follow redirects inside this app ("/matches"), never to another site.
const safeRedirect = (value) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "/matches";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const res = await api.post("/auth/login", { email: email.trim(), password });
      login(res.data.token, res.data.user);
      navigate(safeRedirect(params.get("redirect")), { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Login failed. Try again."));
      setBusy(false);
    }
  };

  return (
    <div style={page}>
      <form onSubmit={handleLogin} style={card} noValidate>
        <h1 style={{ fontSize: "24px", marginBottom: "6px", color: "#e0e7ff" }}>Welcome back</h1>
        <p style={{ fontSize: "14px", opacity: 0.75, marginBottom: "22px" }}>
          Log in to see your matches and chats.
        </p>

        <label style={label}>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={input}
          />
        </label>

        <label style={label}>
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={input}
          />
        </label>

        {error && (
          <p role="alert" style={{ color: "#f87171", fontSize: "13px", marginBottom: "6px" }}>
            {error}
          </p>
        )}

        <button type="submit" disabled={busy || !email || !password} style={button}>
          {busy ? "Logging in…" : "Log in"}
        </button>

        <p style={{ marginTop: "18px", fontSize: "14px", textAlign: "center", opacity: 0.85 }}>
          New here?{" "}
          <Link to="/" style={{ color: "#818cf8", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
        <p style={{ marginTop: "10px", fontSize: "12px", textAlign: "center", opacity: 0.55 }}>
          Registered before passwords were added? The password you enter now becomes yours.
        </p>
      </form>
    </div>
  );
}

const page = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #020617, #000)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "24px 16px",
  color: "#e5e7eb",
};

const card = {
  background: "rgba(15, 23, 42, 0.85)",
  padding: "30px",
  borderRadius: "16px",
  width: "min(360px, 100%)",
  border: "1px solid rgba(255,255,255,0.08)",
  boxShadow: "0 0 30px rgba(99,102,241,0.2)",
};

const label = { display: "block", fontSize: "14px", color: "#c7d2fe", marginBottom: "14px" };

const input = {
  display: "block",
  width: "100%",
  marginTop: "6px",
  padding: "11px 12px",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.15)",
  background: "rgba(255,255,255,0.08)",
  color: "#e5e7eb",
};

const button = {
  width: "100%",
  padding: "11px",
  marginTop: "8px",
  background: "#4f46e5",
  color: "#fff",
  border: "none",
  borderRadius: "10px",
  fontWeight: 600,
};

export default Login;
