import api from "./axiosInstance";

export async function getUsers() {
  try {
    const { data } = await api.get("/api/users");
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to load users");
  }
}

export async function createUser(payload) {
  try {
    const { data } = await api.post("/api/users", payload);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to create user");
  }
}

export async function updateUser(id, payload) {
  try {
    const { data } = await api.put(`/api/users/${id}`, payload);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to update user");
  }
}

export async function deleteUser(id) {
  try {
    await api.delete(`/api/users/${id}`);
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to delete user");
  }
}

export async function activateUser(id) {
  try {
    const { data } = await api.put(`/api/users/${id}/activate`);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to activate user");
  }
}

export async function deactivateUser(id) {
  try {
    const { data } = await api.put(`/api/users/${id}/deactivate`);
    return data;
  } catch (err) {
    throw new Error(err.response?.data?.error || "Failed to deactivate user");
  }
}
