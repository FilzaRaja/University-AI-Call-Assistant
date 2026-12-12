import { useEffect, useState } from "react";
import { getLoginHistory } from "../api/authService";

function loadUser() {
  try {
    const raw = localStorage.getItem("ist_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitials(name) {
  const parts = (name || "User").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const formatLoginTime = (timestamp) => {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-PK", {
    timeZone: "Asia/Karachi",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const formatLoginDate = (timestamp) => {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function UserProfile() {
  const user = loadUser();
  const currentUser = user || {};
  const isSuperAdmin = currentUser.role === "superadmin";

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    getLoginHistory()
      .then(setHistory)
      .catch((err) => setHistoryError(err.message))
      .finally(() => setHistoryLoading(false));
  }, []);

  if (!user) return null;

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ color: "var(--text-primary)", marginTop: 0 }}>User Profile</h2>

      {!isSuperAdmin && (
        <p style={{ color: "var(--text-secondary)", marginTop: 0 }}>
          Your profile is read-only. Contact a super admin to update your details.
        </p>
      )}

      <div style={{ textAlign: "center", marginBottom: "28px" }}>
        <div className="ist-card" style={{ display: "inline-block", padding: "32px 48px" }}>
          {user.profilePic ? (
            <img
              src={user.profilePic}
              alt="Profile"
              style={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                objectFit: "cover",
                border: "3px solid var(--accent-primary)",
              }}
            />
          ) : (
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #0a2558 0%, #0f3478 100%)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "2rem",
                fontWeight: 700,
                margin: "0 auto",
              }}
            >
              {getInitials(user.name)}
            </div>
          )}

          <p style={{ margin: "20px 0 8px", fontSize: "1.25rem", fontWeight: 600, color: "var(--text-primary)" }}>
            {user.name || "—"}
          </p>
          <p style={{ margin: "0 0 6px", color: "var(--text-secondary)" }}>{user.email || "—"}</p>
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>
            <strong style={{ color: "var(--accent-primary)" }}>Role:</strong>{" "}
            {user.role ? String(user.role).replace(/^\w/, (c) => c.toUpperCase()) : "—"}
          </p>
        </div>
      </div>

      <div className="ist-card" style={{ padding: "24px" }}>
        <h3 style={{ margin: "0 0 16px", color: "var(--text-primary)", fontWeight: 700 }}>Login History</h3>

        {historyLoading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading login history…</p>
        ) : historyError ? (
          <p style={{ color: "var(--danger)" }}>{historyError}</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="ist-table login-history-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr>
                  <th style={{ width: "60px" }}>#</th>
                  <th>Date</th>
                  <th style={{ width: "140px" }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center", padding: "24px", color: "var(--text-muted)", fontStyle: "italic" }}>
                      No login history available.
                    </td>
                  </tr>
                ) : (
                  history.map((row, index) => (
                    <tr key={row.id ?? index}>
                      <td>{index + 1}</td>
                      <td>{formatLoginDate(row.login_at)}</td>
                      <td>{formatLoginTime(row.login_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserProfile;
