import { useCallback, useEffect, useMemo, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";
import {
  getScrapedContent,
  getRescrapeStatus,
  triggerRescrape,
} from "../api/databaseService";

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function Database() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [scrapeStatus, setScrapeStatus] = useState("idle");
  const [toast, setToast] = useState({ message: "", type: "info" });

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getScrapedContent();
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  useEffect(() => {
    if (scrapeStatus !== "running") return undefined;
    const interval = setInterval(async () => {
      try {
        const status = await getRescrapeStatus();
        const s = status.status === "started" ? "running" : status.status;
        setScrapeStatus(s);
        if (s === "complete") {
          setToast({ message: "Re-scrape completed successfully", type: "success" });
          fetchContent();
        } else if (s === "error") {
          setToast({ message: status.error || "Re-scrape failed", type: "error" });
        }
      } catch {
        /* ignore poll errors */
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [scrapeStatus, fetchContent]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.filename || "").toLowerCase().includes(q) ||
        (r.title || "").toLowerCase().includes(q) ||
        (r.preview || "").toLowerCase().includes(q) ||
        (r.url || "").toLowerCase().includes(q)
    );
  }, [rows, search]);

  const handleRescrape = async () => {
    setShowConfirm(false);
    try {
      await triggerRescrape();
      setScrapeStatus("running");
      setToast({ message: "Re-scrape started", type: "info" });
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 1200 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <h2 style={{ color: "var(--text-primary)", margin: 0 }}>IST Scraped Database</h2>
        <button
          type="button"
          className="ist-btn-primary"
          onClick={() => setShowConfirm(true)}
          disabled={scrapeStatus === "running"}
          style={{ opacity: scrapeStatus === "running" ? 0.7 : 1 }}
        >
          Re-scrape IST Website
        </button>
      </div>

      {scrapeStatus === "running" && (
        <div className="ist-alert ist-alert-info" style={{ marginBottom: 16 }}>
          Scraping in progress…
        </div>
      )}

      <input
        type="search"
        className="ist-input"
        placeholder="Filter by filename, URL, or content…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 16 }}
      />

      {loading ? (
        <div style={{ textAlign: "center", padding: 48, color: "var(--text-secondary)" }}>
          Loading scraped content…
        </div>
      ) : error ? (
        <div className="ist-alert ist-alert-error">{error}</div>
      ) : filtered.length === 0 ? (
        <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No scraped content found.</p>
      ) : (
        <div className="ist-card" style={{ overflowX: "auto", padding: 0 }}>
          <table className="ist-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
            <thead>
              <tr>
                <th>Filename / Title</th>
                <th>Source URL</th>
                <th>Content Preview</th>
                <th>Last Scraped</th>
                <th>Chunk Count</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.filename}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{row.title || row.filename}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{row.filename}</div>
                  </td>
                  <td style={{ maxWidth: 200, wordBreak: "break-all", color: "var(--text-secondary)" }}>
                    {row.url || "—"}
                  </td>
                  <td style={{ maxWidth: 320, color: "var(--text-secondary)" }}>{row.preview || "—"}</td>
                  <td style={{ color: "var(--text-secondary)" }}>{formatDate(row.last_modified)}</td>
                  <td style={{ color: "var(--text-primary)" }}>{row.chunk_count ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={showConfirm}
        title="Confirm Re-scrape"
        message="Are you sure you want to re-scrape the entire IST website? This will replace all existing scraped data and may take several minutes to complete."
        confirmLabel="Yes, Re-scrape"
        confirmDanger
        onCancel={() => setShowConfirm(false)}
        onConfirm={handleRescrape}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />
    </div>
  );
}

export default Database;
