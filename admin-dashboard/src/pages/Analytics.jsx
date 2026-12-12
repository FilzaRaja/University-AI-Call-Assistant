import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  getSummary,
  getTrends,
  getCategories,
  getLanguages,
  getPeakHours,
  exportCsv,
} from "../api/analyticsService";

const NAVY = "#1a2a4a";
const ACCENT_BAR = "#2a4a7a";
const COLORS = ["#1a2a4a", "#2a4a7a", "#F2B705", "#2e7d32", "#c62828"];

const PERIOD_FILTERS = [
  { id: "today", label: "Today", days: 1 },
  { id: "week", label: "Last 7 Days", days: 7 },
  { id: "month", label: "Last 30 Days", days: 30 },
  { id: "all", label: "All Time", days: 365 },
];

function formatHourLabel(hourStr) {
  const h = parseInt(hourStr, 10);
  if (Number.isNaN(h)) return hourStr;
  const d = new Date(2000, 0, 1, h, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: "numeric" }).replace(/\s/g, " ");
}

function formatChartDate(dayKey) {
  const d = new Date(dayKey.includes("T") ? dayKey : `${dayKey}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dayKey;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function AlternatingTick({ x, y, payload, index }) {
  const color = index % 2 === 0 ? NAVY : "#c77800";
  return (
    <text x={x} y={y + 12} textAnchor="middle" fill={color} fontSize={12}>
      {formatChartDate(payload.value)}
    </text>
  );
}

function ChartSection({ title, loading, error, children }) {
  return (
    <div className="ist-card" style={{ padding: 20, marginBottom: 24 }}>
      <h3 style={{ margin: "0 0 16px", color: "var(--text-primary)" }}>{title}</h3>
      {loading && <p style={{ color: "var(--text-secondary)" }}>Loading…</p>}
      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
      {!loading && !error && children}
    </div>
  );
}

function Analytics() {
  const [period, setPeriod] = useState("month");
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [categories, setCategories] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [peakHours, setPeakHours] = useState([]);

  const [summaryState, setSummaryState] = useState({ loading: true, error: "" });
  const [trendsState, setTrendsState] = useState({ loading: true, error: "" });
  const [catState, setCatState] = useState({ loading: true, error: "" });
  const [langState, setLangState] = useState({ loading: true, error: "" });
  const [peakState, setPeakState] = useState({ loading: true, error: "" });

  const days = PERIOD_FILTERS.find((p) => p.id === period)?.days ?? 30;

  const loadAll = useCallback(async () => {
    setSummaryState({ loading: true, error: "" });
    setTrendsState({ loading: true, error: "" });
    setCatState({ loading: true, error: "" });
    setLangState({ loading: true, error: "" });
    setPeakState({ loading: true, error: "" });

    try {
      setSummary(await getSummary({ days }));
      setSummaryState({ loading: false, error: "" });
    } catch (err) {
      setSummaryState({ loading: false, error: err.message });
    }

    try {
      setTrends(await getTrends({ days: Math.min(days, 30) }));
      setTrendsState({ loading: false, error: "" });
    } catch (err) {
      setTrendsState({ loading: false, error: err.message });
    }

    try {
      const c = await getCategories({ days });
      setCategories(c.items || []);
      setCatState({ loading: false, error: "" });
    } catch (err) {
      setCatState({ loading: false, error: err.message });
    }

    try {
      const l = await getLanguages({ days });
      setLanguages(l.items || []);
      setLangState({ loading: false, error: "" });
    } catch (err) {
      setLangState({ loading: false, error: err.message });
    }

    try {
      const p = await getPeakHours({ days });
      setPeakHours(p.items || []);
      setPeakState({ loading: false, error: "" });
    } catch (err) {
      setPeakState({ loading: false, error: err.message });
    }
  }, [days]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const volumeData = useMemo(() => {
    if (!trends?.labels?.length) return [];
    return trends.labels.map((label, i) => ({
      date: label,
      calls: trends.calls_per_day?.[i] ?? 0,
    }));
  }, [trends]);

  const peakData = useMemo(
    () =>
      peakHours.map((item) => ({
        hour: formatHourLabel(item.hour),
        hourNum: parseInt(item.hour, 10),
        calls: item.call_count,
      })),
    [peakHours]
  );

  const peakSummary = useMemo(() => {
    if (!peakData.length) return null;
    const best = peakData.reduce((a, b) => (b.calls > a.calls ? b : a), peakData[0]);
    return best.calls > 0 ? best : null;
  }, [peakData]);

  const maxPeakCalls = useMemo(() => Math.max(...peakData.map((d) => d.calls), 0), [peakData]);

  const categoryData = useMemo(
    () => categories.slice(0, 10).map((c) => ({ name: c.category, count: c.count })),
    [categories]
  );

  const languageData = useMemo(
    () =>
      languages.map((l) => ({
        name: l.language === "en" ? "English" : l.language === "ur" ? "Urdu" : l.language,
        value: l.count,
      })),
    [languages]
  );

  const handleExport = async () => {
    try {
      const blob = await exportCsv({ days });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ist_call_analytics.csv";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h2 style={{ color: "var(--text-primary)", margin: 0 }}>Reports &amp; Analytics</h2>
        <button type="button" className="ist-btn-primary" onClick={handleExport}>Export CSV</button>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        {PERIOD_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`filter-pill${period === f.id ? " active" : ""}`}
            onClick={() => setPeriod(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 24 }}>
        <KpiCard label="Total Calls" value={summary?.total_calls ?? "—"} loading={summaryState.loading} />
        <KpiCard label="Total Turns" value={summary?.total_turns ?? "—"} loading={summaryState.loading} />
        <KpiCard label="Avg Duration" value={summary ? `${summary.avg_duration_s}s` : "—"} loading={summaryState.loading} />
        <KpiCard label="KB Resolution" value={summary ? `${summary.avg_kb_resolution_pct}%` : "—"} loading={summaryState.loading} />
        <KpiCard label="Avg E2E Latency" value={summary ? `${summary.avg_e2e_latency_ms}ms` : "—"} loading={summaryState.loading} />
      </div>

      <ChartSection title="Call Volume Over Time" loading={trendsState.loading} error={trendsState.error}>
        {volumeData.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No trend data for this period.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={volumeData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="date" tick={<AlternatingTick />} interval={0} />
              <YAxis allowDecimals={false} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} />
              <Tooltip
                formatter={(value) => [`${value} calls`, "Calls"]}
                labelFormatter={(label) => formatChartDate(label)}
              />
              <Bar dataKey="calls" fill={NAVY} radius={0} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartSection>

      <ChartSection title="Peak Call Hours" loading={peakState.loading} error={peakState.error}>
        {peakData.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No peak hour data yet.</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={peakData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="hour" tick={{ fill: "var(--text-secondary)", fontSize: 11 }} interval={1} />
                <YAxis allowDecimals={false} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} />
                <Tooltip formatter={(value, _n, props) => [`${value} calls at ${props.payload.hour}`, "Calls"]} />
                <Bar
                  dataKey="calls"
                  radius={0}
                  shape={(props) => {
                    const { x, y, width, height, payload } = props;
                    const fill = payload.calls === maxPeakCalls && maxPeakCalls > 0 ? ACCENT_BAR : NAVY;
                    return <rect x={x} y={y} width={width} height={height} fill={fill} />;
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
            {peakSummary && (
              <p style={{ margin: "12px 0 0", color: "var(--text-secondary)", fontWeight: 600 }}>
                Peak hour: {peakSummary.hour} with {peakSummary.calls} call{peakSummary.calls === 1 ? "" : "s"}
              </p>
            )}
          </>
        )}
      </ChartSection>

      <ChartSection title="Most Common Query Categories" loading={catState.loading} error={catState.error}>
        {categoryData.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No category data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color)" />
              <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--text-secondary)" }} />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: "var(--text-secondary)" }} />
              <Tooltip />
              <Bar dataKey="count" fill={NAVY} name="Count" radius={0} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartSection>

      <ChartSection title="Language Distribution" loading={langState.loading} error={langState.error}>
        {languageData.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontStyle: "italic" }}>No language data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={languageData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {languageData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartSection>
    </div>
  );
}

function KpiCard({ label, value, loading }) {
  return (
    <div className="ist-card" style={{ padding: 16 }}>
      <p style={{ margin: "0 0 6px", fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: 600 }}>{label}</p>
      <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-primary)" }}>
        {loading ? "…" : value}
      </p>
    </div>
  );
}

export default Analytics;
