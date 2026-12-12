import api from "./axiosInstance";

export async function getCallLogs() {
  try {
    const { data } = await api.get("/api/calls/history");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load call logs");
  }
}

export async function getEscalatedCalls() {
  try {
    const { data } = await api.get("/api/calls/escalated");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load escalated calls");
  }
}
