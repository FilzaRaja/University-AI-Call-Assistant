import api from "./axiosInstance";

export async function getSummary(params = {}) {
  try {
    const { data } = await api.get("/api/analytics/summary", { params });
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load analytics summary");
  }
}

export async function getTrends(params = {}) {
  try {
    const { data } = await api.get("/api/analytics/trends", { params });
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load analytics trends");
  }
}

export async function getCategories(params = {}) {
  try {
    const { data } = await api.get("/api/analytics/categories", { params });
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load categories");
  }
}

export async function getLanguages(params = {}) {
  try {
    const { data } = await api.get("/api/analytics/languages", { params });
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load language data");
  }
}

export async function exportCsv(params = {}) {
  try {
    const response = await api.get("/api/analytics/export.csv", {
      params,
      responseType: "blob",
    });
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to export CSV");
  }
}

export async function getPeakHours(params = {}) {
  try {
    const { data } = await api.get("/api/analytics/peak-hours", { params });
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load peak hour data");
  }
}
