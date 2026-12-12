function Toast({ message, type = "info", onClose }) {
  if (!message) return null;
  const bg =
    type === "success" ? "#2e7d32" : type === "error" ? "#c62828" : "#0a2558";
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 10000,
        background: bg,
        color: "#fff",
        padding: "14px 20px",
        borderRadius: "8px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        maxWidth: 360,
      }}
    >
      <span style={{ flex: 1 }}>{message}</span>
      <button
        type="button"
        onClick={onClose}
        style={{
          background: "transparent",
          border: "none",
          color: "#fff",
          cursor: "pointer",
          fontSize: "1.1rem",
        }}
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;
