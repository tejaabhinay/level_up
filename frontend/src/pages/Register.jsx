import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SkillSelector from "../components/SkillSelector";
import AvailabilitySelect from "../components/AvailabilitySelect.jsx";
import TextInput from "../components/TextInput.jsx";
import InteractiveBackground from "../components/InteractiveBackground";
import ComplimentPopup from "../components/ComplimentPopup";
import SkillCinematic from "../components/SkillCinematic";
import DnaBackground from "../components/DnaBackground";
import api, { errorMessage } from "../api";
import { useAuth } from "../context/hooks";

const SKILLS_BY_AVAILABILITY = {
  hackathon: ["frontend", "backend", "database", "ml", "design", "management", "presentation"],
  project: ["frontend", "backend", "database", "ml", "design", "management"],
  research: [
    "literature review",
    "paper reading",
    "data analysis",
    "statistical methods",
    "critical thinking",
    "experiment design",
    "scientific writing",
    "domain knowledge",
  ],
  quiz: ["logical reasoning", "concept clarity", "quick thinking", "communication"],
};

const COMPLIMENTS = [
  "Great to have you here,",
  "Good to see you,",
  "Welcome — let’s build something real,",
  "This feels like a strong start,",
  "You’re in the right place,",
  "Nice choice joining LEVEL_UP,",
  "Looks like you’re ready to collaborate,",
  "Let’s find the right team for you,",
];

const toggle = (list, item) =>
  list.includes(item) ? list.filter((s) => s !== item) : [...list, item];

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [cinematic, setCinematic] = useState(null);
  const [compliment, setCompliment] = useState("");
  const [greetedName, setGreetedName] = useState("");
  const cinematicTimer = useRef(0);
  const complimentTimer = useRef(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [availability, setAvailability] = useState("");
  const [skills, setSkills] = useState([]);
  const [lookingFor, setLookingFor] = useState([]);
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [codingProfile, setCodingProfile] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const availableSkills = SKILLS_BY_AVAILABILITY[availability] || [];

  // Each event type has its own skill list, so a new choice starts fresh
  const changeAvailability = (value) => {
    setAvailability(value);
    setSkills([]);
    setLookingFor([]);
    setCinematic(null);
  };

  const toggleSkill = (skill) => {
    const adding = !skills.includes(skill);
    setSkills(toggle(skills, skill));

    // the little cinematic plays when a skill is picked, not unpicked
    if (adding) {
      clearTimeout(cinematicTimer.current);
      setCinematic(skill);
      cinematicTimer.current = setTimeout(() => setCinematic(null), 1200);
    }
  };

  const greet = () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === greetedName) return;
    setGreetedName(trimmed);

    const opener = COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)];
    setCompliment(`${opener} ${trimmed} 🚀`);
    clearTimeout(complimentTimer.current);
    complimentTimer.current = setTimeout(() => setCompliment(""), 2500);
  };

  const missing = () => {
    if (!name.trim()) return "Enter your name.";
    if (!email.trim()) return "Enter your email.";
    if (password.length < 8) return "Use a password of at least 8 characters.";
    if (!github.trim() || !linkedin.trim()) return "GitHub and LinkedIn profiles are required.";
    if (!availability) return "Pick what you're available for.";
    if (!skills.length) return "Pick at least one of your skills.";
    if (!lookingFor.length) return "Pick at least one skill you're looking for.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = missing();
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await api.post("/users/register", {
        name: name.trim(),
        email: email.trim(),
        password,
        availability,
        skills,
        lookingFor,
        portfolio: {
          github: github.trim(),
          linkedin: linkedin.trim(),
          codingProfile: codingProfile.trim() || undefined,
        },
      });

      login(res.data.token, res.data.user);
      navigate("/intro", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Registration failed. Please try again."));
      setBusy(false);
    }
  };

  return (
    <>
      <ComplimentPopup message={compliment} visible={Boolean(compliment)} />
      <SkillCinematic effect={cinematic} trigger={cinematic !== null} />

      <InteractiveBackground />
      <DnaBackground />

      <div style={page}>
        <div style={card}>
          <h1 style={title}>LEVEL_UP</h1>
          <p style={subtitle}>Find teammates whose skills complete yours.</p>

          <form onSubmit={handleSubmit} noValidate>
            <TextInput
              label="Name"
              value={name}
              placeholder="Enter your name"
              autoComplete="name"
              onChange={setName}
              onBlur={greet}
            />
            <TextInput
              label="Email"
              type="email"
              value={email}
              placeholder="you@example.com"
              autoComplete="email"
              onChange={setEmail}
            />
            <TextInput
              label="Password"
              type="password"
              value={password}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              onChange={setPassword}
            />
            <TextInput
              label="GitHub profile *"
              value={github}
              placeholder="https://github.com/username"
              inputMode="url"
              autoComplete="url"
              onChange={setGithub}
            />
            <TextInput
              label="LinkedIn profile *"
              value={linkedin}
              placeholder="https://linkedin.com/in/username"
              inputMode="url"
              onChange={setLinkedin}
            />
            <TextInput
              label="Coding profile (optional)"
              value={codingProfile}
              placeholder="LeetCode / CodeChef / Coding Ninjas link"
              inputMode="url"
              onChange={setCodingProfile}
            />

            <AvailabilitySelect value={availability} onChange={changeAvailability} />

            {availability ? (
              <>
                <SkillSelector
                  title="Your skills"
                  skills={availableSkills}
                  selectedSkills={skills}
                  onToggle={toggleSkill}
                />
                <SkillSelector
                  title="Looking for"
                  skills={availableSkills}
                  selectedSkills={lookingFor}
                  onToggle={(skill) => setLookingFor(toggle(lookingFor, skill))}
                  animate={false}
                />
              </>
            ) : (
              <p style={hint}>Pick an event type to choose your skills and the skills you need.</p>
            )}

            {error && (
              <p role="alert" style={errorText}>
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} style={submit}>
              {busy ? "Creating your account…" : "Register"}
            </button>
          </form>

          <p style={footer}>
            Already registered?{" "}
            <Link to="/login" style={{ color: "#818cf8", fontWeight: 600 }}>
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

const page = {
  position: "relative",
  zIndex: 2,
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "40px 16px",
  pointerEvents: "none",
};

const card = {
  pointerEvents: "auto",
  // A solid-ish card instead of backdrop blur: blurring a canvas that
  // animates every frame is expensive and made the page stutter.
  background: "rgba(15, 23, 42, 0.86)",
  borderRadius: "24px",
  padding: "clamp(24px, 5vw, 40px)",
  width: "min(440px, 100%)",
  color: "#e5e7eb",
  border: "1px solid rgba(255,255,255,0.08)",
  boxShadow: "0 0 40px rgba(99,102,241,0.25), inset 0 0 0 1px rgba(255,255,255,0.03)",
};

const title = {
  textAlign: "center",
  color: "#e0e7ff",
  letterSpacing: "3px",
  fontWeight: 700,
  fontSize: "26px",
};

const subtitle = {
  textAlign: "center",
  color: "#94a3b8",
  fontSize: "14px",
  margin: "6px 0 24px",
};

const hint = { fontSize: "13px", color: "#94a3b8", marginTop: "4px" };

const errorText = { color: "#f87171", fontSize: "13px", marginTop: "16px" };

const submit = {
  width: "100%",
  padding: "12px",
  background: "#4f46e5",
  color: "#fff",
  border: "none",
  borderRadius: "10px",
  fontWeight: 600,
  marginTop: "20px",
};

const footer = {
  marginTop: "20px",
  fontSize: "14px",
  opacity: 0.85,
  textAlign: "center",
};

export default Register;
