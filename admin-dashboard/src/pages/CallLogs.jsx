import { useCallback, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { getCallLogs } from "../api/callService";
import Toast from "../components/Toast";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

const FILTERS = [
  { id: "all", label: "All Calls" },
  { id: "recent", label: "Most Recent" },
  { id: "escalated", label: "Escalated" },
  { id: "non-escalated", label: "Non-Escalated" },
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
];

function parseDateTime(value) {
  if (!value) return null;
  const d = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDateTime(value) {
  const d = parseDateTime(value);
  if (!d) return "—";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatDuration(duration, start, end) {
  if (duration != null && !Number.isNaN(Number(duration))) {
    const totalSec = Math.floor(Number(duration));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const sec = totalSec % 60;
    if (h > 0) return `${h}h ${m}m ${sec}s`;
    if (m > 0) return `${m}m ${sec}s`;
    return `${sec}s`;
  }
  const s = parseDateTime(start);
  const e = parseDateTime(end);
  if (!s || !e) return "—";
  const diffMs = e - s;
  if (diffMs < 0) return "—";
  const totalSec = Math.floor(diffMs / 1000);
  const m = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function normalizeCall(raw) {
  return {
    session_id: raw.session_id || raw.call_id || "",
    start_time: raw.start_time || raw.started_at || "",
    end_time: raw.end_time || raw.ended_at || "",
    duration: raw.duration ?? raw.duration_s ?? null,
    escalated: Boolean(raw.escalated),
    phone_number: raw.phone_number || null,
    first_snippet: raw.first_snippet || raw.transcript_snippet || "",
    escalation_snippet: raw.escalation_snippet || "",
  };
}

function isToday(dateStr) {
  const d = parseDateTime(dateStr);
  if (!d) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function isThisWeek(dateStr) {
  const d = parseDateTime(dateStr);
  if (!d) return false;
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  return d >= weekAgo && d <= now;
}

function SnippetCell({ row }) {
  if (row.escalated) {
    const text = row.escalation_snippet || row.first_snippet || "—";
    return (
      <span title="Showing the question that triggered escalation">
        <em style={{ color: "var(--text-muted)", fontStyle: "italic" }}>Last Q: </em>
        &quot;{text}&quot;
      </span>
    );
  }
  return row.first_snippet || "—";
}

function Spinner() {
  return (
    <div
      style={{
        width: 40,
        height: 40,
        border: "4px solid var(--border-color)",
        borderTopColor: "var(--accent-primary)",
        borderRadius: "50%",
        animation: "call-logs-spin 0.8s linear infinite",
      }}
    />
  );
}

function CallLogs() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [toast, setToast] = useState("");

  const fetchLogs = useCallback(async () => {
    try {
      const data = await getCallLogs();
      setSessions((Array.isArray(data) ? data : []).map(normalizeCall));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    const poll = setInterval(fetchLogs, 20000);
    return () => clearInterval(poll);
  }, [fetchLogs]);

  useEffect(() => {
    let socket;
    try {
      socket = io(API_BASE, { transports: ["websocket", "polling"] });
      socket.on("call_ended", (newCall) => {
        const record = normalizeCall(newCall);
        setSessions((prev) => {
          if (prev.some((s) => s.session_id === record.session_id)) return prev;
          return [record, ...prev];
        });
        setToast("New call recorded");
      });
    } catch {
      /* polling fallback */
    }
    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  const filtered = useMemo(() => {
    let rows = [...sessions];

    if (activeFilter === "escalated") rows = rows.filter((r) => r.escalated);
    else if (activeFilter === "non-escalated") rows = rows.filter((r) => !r.escalated);
    else if (activeFilter === "today") rows = rows.filter((r) => isToday(r.start_time));
    else if (activeFilter === "week") rows = rows.filter((r) => isThisWeek(r.start_time));

    rows.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));

    return rows;
  }, [sessions, activeFilter]);

  const filterCount = (filterId) => {
    if (filterId === "all") return sessions.length;
    if (filterId === "recent") return sessions.length;
    if (filterId === "escalated") return sessions.filter((r) => r.escalated).length;
    if (filterId === "non-escalated") return sessions.filter((r) => !r.escalated).length;
    if (filterId === "today") return sessions.filter((r) => isToday(r.start_time)).length;
    if (filterId === "week") return sessions.filter((r) => isThisWeek(r.start_time)).length;
    return 0;
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ color: "var(--text-primary)", marginTop: 0 }}>Call Logs</h2>

      {error && (
        <div className="ist-alert ist-alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="ist-card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 16 }}>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`filter-pill${activeFilter === f.id ? " active" : ""}`}
              onClick={() => setActiveFilter(f.id)}
            >
              {f.label} ({filterCount(f.id)})
            </button>
          ))}
          <button
            type="button"
            className="ist-btn-primary"
            onClick={() => { setLoading(true); fetchLogs(); }}
            disabled={loading}
            style={{ marginLeft: "auto" }}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: 48 }}>
            <Spinner />
            <p style={{ marginTop: 16, color: "var(--text-secondary)" }}>Loading call logs…</p>
          </div>
        ) : filtered.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontStyle: "italic", margin: 0 }}>
            {activeFilter !== "all" ? "No calls match this filter." : "No call logs found yet."}
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="ist-table call-logs-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
              <thead>
                <tr>
                  <th>Session ID</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Duration</th>
                  <th>Escalated</th>
                  <th>Phone Number</th>
                  <th>Transcript Snippet</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.session_id}>
                    <td title={row.session_id}>{(row.session_id || "—").slice(0, 12)}…</td>
                    <td>{formatDateTime(row.start_time)}</td>
                    <td>{formatDateTime(row.end_time)}</td>
                    <td>{formatDuration(row.duration, row.start_time, row.end_time)}</td>
                    <td style={{ textAlign: "center" }}>
                      {row.escalated ? <span style={{ color: "var(--success)", fontWeight: 700 }}>✓</span> : "—"}
                    </td>
                    <td>{row.escalated && row.phone_number ? row.phone_number : "—"}</td>
                    <td style={{ maxWidth: 280 }}><SnippetCell row={row} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast message={toast} type="success" onClose={() => setToast("")} />
      <style>{`@keyframes call-logs-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default CallLogs;
