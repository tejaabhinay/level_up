function AvailabilitySelect({ value, onChange }) {
  return (
    <label style={{ display: "block", marginTop: "4px", marginBottom: "6px" }}>
      <span style={{ display: "block", color: "#c7d2fe", fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>
        Available for
      </span>
      <span style={{ position: "relative", display: "block" }}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            padding: "12px 40px 12px 12px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(30,41,59,0.9)",
            color: value ? "#e5e7eb" : "#94a3b8",
            fontSize: "15px",
            appearance: "none",
            WebkitAppearance: "none",
            MozAppearance: "none",
          }}
        >
          <option value="">Select an event type</option>
          <option value="hackathon">Hackathon</option>
          <option value="project">Project</option>
          <option value="research">Research</option>
          <option value="quiz">Quiz</option>
        </select>
        {/* appearance:none hides the native arrow, so draw one */}
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
        >
          <path d="M6 9l6 6 6-6" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </label>
  );
}

export default AvailabilitySelect;
