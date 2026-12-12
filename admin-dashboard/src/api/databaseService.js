import api from "./axiosInstance";

export async function getScrapedContent() {
  try {
    const { data } = await api.get("/api/database/scraped-content");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load scraped content");
  }
}

export async function triggerRescrape() {
  try {
    const { data } = await api.post("/api/database/rescrape");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to start re-scrape");
  }
}

export async function getRescrapeStatus() {
  try {
    const { data } = await api.get("/api/database/scrape-status");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to get scrape status");
  }
}
