import api from "./axiosInstance";

export async function login({ email, password }) {
  try {
    const { data } = await api.post("/api/auth/login", { email, password });
    return data;
  } catch (err) {
    const message = err.response?.data?.error || err.message || "Login failed";
    throw new Error(message);
  }
}

export async function getLoginHistory() {
  try {
    const { data } = await api.get("/api/auth/login-history");
    const rows = Array.isArray(data) ? data : [];
    return rows.map(normalizeLoginHistoryRow);
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load login history");
  }
}

function normalizeLoginHistoryRow(row) {
  const loginAt = resolveLoginTimestamp(row);
  return {
    ...row,
    login_at: loginAt,
  };
}

function resolveLoginTimestamp(record) {
  if (!record) return null;

  const direct = record.login_at || record.loginAt;
  if (direct) return direct;

  // Legacy API responses formatted date/time in UTC without login_at field.
  if (record.date && record.time && record.date !== "—" && record.time !== "—") {
    const parsed = new Date(`${record.date} ${record.time} UTC`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }

  return null;
}

export function logout() {
  localStorage.removeItem("ist_token");
  localStorage.removeItem("ist_user");
  localStorage.removeItem("loggedInUser");
  localStorage.removeItem("authToken");
}
