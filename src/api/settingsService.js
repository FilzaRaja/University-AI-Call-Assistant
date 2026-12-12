import api from "./axiosInstance";

export async function getAppearance() {
  try {
    const { data } = await api.get("/api/settings/appearance");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load appearance settings");
  }
}

export async function saveAppearance(payload) {
  try {
    const { data } = await api.put("/api/settings/appearance", payload);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to save appearance settings");
  }
}
