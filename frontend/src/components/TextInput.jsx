function TextInput({ label, value, onChange, onBlur, ...inputProps }) {
  return (
    <label style={{ display: "block", marginBottom: "13px", color: "#c7d2fe", fontSize: "14px" }}>
      <span>{label}</span>
      <input
        {...inputProps}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        style={{
          display: "block",
          width: "100%",
          padding: "12px",
          marginTop: "6px",
          borderRadius: "8px",
          border: "1px solid rgba(255,255,255,0.15)",
          background: "rgba(255,255,255,0.08)",
          color: "#e5e7eb",
          fontSize: "15px",
        }}
      />
    </label>
  );
}

export default TextInput;
