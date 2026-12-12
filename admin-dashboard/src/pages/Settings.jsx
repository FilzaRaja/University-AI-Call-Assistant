import { Fragment, useCallback, useEffect, useState } from "react";
import { FaPencilAlt, FaTrash } from "react-icons/fa";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,
} from "../api/userService";
import { getAppearance, saveAppearance } from "../api/settingsService";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";
import { applyFontSize, applyTheme, FONT_SIZES } from "../utils/appearance";

function loadLoggedInUser() {
  try {
    const raw = localStorage.getItem("ist_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitials(name) {
  const parts = (name || "U").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function Settings() {
  const loggedInUser = loadLoggedInUser();
  const isSuperAdmin = loggedInUser?.role === "superadmin";

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("ist_theme") || "light");
  const [fontSize, setFontSize] = useState(localStorage.getItem("ist_font_size") || "16px");

  const [showAddUser, setShowAddUser] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", email: "", password: "", role: "admin" });
  const [addEmailError, setAddEmailError] = useState("");

  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", password: "", profilePic: "" });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [superadminProtection, setSuperadminProtection] = useState(null);
  const [masterPassword, setMasterPassword] = useState("");
  const [masterPasswordError, setMasterPasswordError] = useState("");
  const [toast, setToast] = useState({ message: "", type: "info" });

  const MASTER_PASSWORD = "admin123";

  const refreshUsers = useCallback(async () => {
    if (!isSuperAdmin) return;
    setUsersLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setUsersLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    refreshUsers();
    getAppearance()
      .then((data) => {
        if (data.theme) {
          const resolved = data.theme === "system" ? "light" : data.theme;
          setTheme(resolved);
          localStorage.setItem("ist_theme", resolved);
          applyTheme(resolved);
        }
        if (data.fontSize) {
          setFontSize(data.fontSize);
          localStorage.setItem("ist_font_size", data.fontSize);
          applyFontSize(data.fontSize);
        }
      })
      .catch(() => {});
  }, [refreshUsers]);

  const persistAppearance = async (nextTheme, nextFontSize) => {
    try {
      await saveAppearance({ theme: nextTheme, fontSize: nextFontSize });
    } catch {
      /* localStorage still holds values */
    }
  };

  const handleThemeChange = (next) => {
    setTheme(next);
    localStorage.setItem("ist_theme", next);
    applyTheme(next);
    persistAppearance(next, fontSize);
  };

  const handleFontSizeChange = (size) => {
    setFontSize(size);
    localStorage.setItem("ist_font_size", size);
    applyFontSize(size);
    persistAppearance(theme, size);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddEmailError("");
    if (!addForm.email.trim().endsWith("@ist.edu.pk")) {
      setAddEmailError("Email must end with @ist.edu.pk");
      return;
    }
    try {
      await createUser(addForm);
      setToast({ message: "User created", type: "success" });
      setShowAddUser(false);
      setAddForm({ name: "", email: "", password: "", role: "admin" });
      refreshUsers();
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const openEdit = (user) => {
    setEditUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      password: "",
      profilePic: user.profilePic || "",
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    if (!editForm.email.trim().endsWith("@ist.edu.pk")) {
      setToast({ message: "Email must end with @ist.edu.pk", type: "error" });
      return;
    }
    try {
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        profilePic: editForm.profilePic || null,
      };
      if (editForm.password.trim()) payload.password = editForm.password;
      const updated = await updateUser(editUser.id, payload);
      if (loggedInUser && (loggedInUser.email === editUser.email || loggedInUser.id === editUser.id)) {
        localStorage.setItem(
          "ist_user",
          JSON.stringify({
            ...loggedInUser,
            name: updated.name ?? editForm.name.trim(),
            email: updated.email ?? editForm.email.trim(),
            profilePic: updated.profilePic ?? editForm.profilePic ?? null,
            role: updated.role ?? loggedInUser.role,
          })
        );
      }
      setToast({ message: "User updated", type: "success" });
      setEditUser(null);
      refreshUsers();
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteUser(deleteTarget.id);
      setToast({ message: "User deleted", type: "success" });
      setDeleteTarget(null);
      refreshUsers();
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const closeSuperadminProtection = () => {
    setSuperadminProtection(null);
    setMasterPassword("");
    setMasterPasswordError("");
  };

  const requestDelete = (user) => {
    if (user.role === "superadmin") {
      setMasterPassword("");
      setMasterPasswordError("");
      setSuperadminProtection({ action: "delete", user });
      return;
    }
    setDeleteTarget(user);
  };

  const requestToggleActive = (user) => {
    if (user.role === "superadmin" && user.status === "active") {
      setMasterPassword("");
      setMasterPasswordError("");
      setSuperadminProtection({ action: "deactivate", user });
      return;
    }
    toggleActive(user);
  };

  const confirmSuperadminProtection = async () => {
    if (!superadminProtection) return;
    if (masterPassword !== MASTER_PASSWORD) {
      setMasterPasswordError("Incorrect password. Action denied.");
      return;
    }

    const { action, user } = superadminProtection;
    closeSuperadminProtection();

    try {
      if (action === "delete") {
        await deleteUser(user.id);
        setToast({ message: "User deleted", type: "success" });
      } else {
        await deactivateUser(user.id);
        setToast({ message: "User deactivated", type: "success" });
      }
      refreshUsers();
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const toggleActive = async (user) => {
    try {
      if (user.status === "active") {
        await deactivateUser(user.id);
        setToast({ message: "User deactivated", type: "success" });
      } else {
        await activateUser(user.id);
        setToast({ message: "User activated", type: "success" });
      }
      refreshUsers();
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    }
  };

  const cardStyle = {
    background: "var(--card-bg)",
    borderRadius: 12,
    border: "1px solid var(--border-color)",
    padding: 20,
    marginBottom: 24,
    boxShadow: "var(--shadow)",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid var(--input-border)",
    borderRadius: 8,
    boxSizing: "border-box",
    background: "var(--input-bg)",
    color: "var(--input-text)",
  };

  return (
    <div style={{ padding: 20, maxWidth: 960 }}>
      <h2 style={{ color: "var(--text-primary)", marginTop: 0 }}>Settings</h2>

      {isSuperAdmin && (
        <section style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ margin: 0, color: "var(--text-primary)" }}>User Management</h3>
            <button type="button" onClick={() => setShowAddUser(true)} style={primaryBtn}>
              Add User
            </button>
          </div>

          {usersLoading ? (
            <p>Loading users…</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="ist-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Avatar</th>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Email</th>
                    <th style={thStyle}>Role</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td style={tdStyle}>
                        <Avatar user={user} />
                      </td>
                      <td style={tdStyle}>{user.name}</td>
                      <td style={tdStyle}>{user.email}</td>
                      <td style={tdStyle}>{user.role}</td>
                      <td style={tdStyle}>
                        <span
                          style={{
                            padding: "4px 10px",
                            borderRadius: 999,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            background: user.status === "active" ? "var(--status-active-bg)" : "var(--status-inactive-bg)",
                            color: user.status === "active" ? "var(--success)" : "var(--danger)",
                          }}
                        >
                          {user.status === "active" ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button type="button" title="Edit" onClick={() => openEdit(user)} style={iconBtn}>
                            <FaPencilAlt size={14} />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => requestDelete(user)}
                            style={{ ...iconBtn, color: "#c62828" }}
                          >
                            <FaTrash size={14} />
                          </button>
                          <button type="button" onClick={() => requestToggleActive(user)} style={outlineBtnSmall}>
                            {user.status === "active" ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {showAddUser && (
            <form onSubmit={handleAddUser} style={{ marginTop: 16, padding: 16, background: "var(--bg-tertiary)", borderRadius: 8 }}>
              <h4 style={{ margin: "0 0 12px", color: "var(--text-primary)" }}>New User</h4>
              <FormField label="Name">
                <input style={inputStyle} value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} required />
              </FormField>
              <FormField label="Email">
                <input style={inputStyle} type="email" value={addForm.email} onChange={(e) => { setAddForm({ ...addForm, email: e.target.value }); setAddEmailError(""); }} required />
                {addEmailError && <span style={{ color: "#c62828", fontSize: "0.8rem" }}>{addEmailError}</span>}
              </FormField>
              <FormField label="Password">
                <input style={inputStyle} type="password" value={addForm.password} onChange={(e) => setAddForm({ ...addForm, password: e.target.value })} required />
              </FormField>
              <FormField label="Role">
                <select style={inputStyle} value={addForm.role} onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}>
                  <option value="admin">admin</option>
                  <option value="superadmin">superadmin</option>
                </select>
              </FormField>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" style={primaryBtn}>Create</button>
                <button type="button" style={outlineBtn} onClick={() => setShowAddUser(false)}>Cancel</button>
              </div>
            </form>
          )}

          {editUser && (
            <form onSubmit={handleEditSubmit} style={{ marginTop: 16, padding: 16, background: "var(--bg-tertiary)", borderRadius: 8 }}>
              <h4 style={{ margin: "0 0 12px", color: "var(--text-primary)" }}>Edit User</h4>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                {editForm.profilePic ? (
                  <img
                    src={editForm.profilePic}
                    alt=""
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "3px solid var(--accent-primary)",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #0a2558 0%, #0f3478 100%)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: "1.25rem",
                    }}
                  >
                    {getInitials(editForm.name)}
                  </div>
                )}
              </div>
              <FormField label="Name">
                <input className="ist-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
              </FormField>
              <FormField label="Email">
                <input className="ist-input" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required />
              </FormField>
              <FormField label="Password (leave blank to keep current)">
                <input className="ist-input" type="password" value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })} />
              </FormField>
              <FormField label="Profile Picture">
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const b64 = await fileToBase64(file);
                      setEditForm((prev) => ({ ...prev, profilePic: b64 }));
                    }
                  }}
                />
              </FormField>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="ist-btn-primary">Save</button>
                <button type="button" className="ist-btn-outline" onClick={() => setEditUser(null)}>Cancel</button>
              </div>
            </form>
          )}
        </section>
      )}

      <section style={cardStyle}>
        <h3 style={{ margin: "0 0 16px", color: "var(--text-primary)" }}>Appearance</h3>
        <p style={{ fontWeight: 600, marginBottom: 10 }}>Theme</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
          {[
            { id: "light", label: "Light" },
            { id: "dark", label: "Dark" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleThemeChange(t.id)}
              className={`filter-pill${theme === t.id ? " active" : ""}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p style={{ fontWeight: 600, marginBottom: 10 }}>Font Size</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {Object.entries(FONT_SIZES).map(([label, size]) => (
            <button
              key={size}
              type="button"
              onClick={() => handleFontSizeChange(size)}
              style={{
                ...outlineBtn,
                borderColor: fontSize === size ? "var(--accent-primary)" : "var(--border-color)",
                background: fontSize === size ? "var(--accent-primary)" : "var(--card-bg)",
                color: fontSize === size ? "#fff" : "var(--accent-primary)",
              }}
            >
              {label} ({size})
            </button>
          ))}
        </div>
      </section>

      <section style={cardStyle}>
        <h3 style={{ margin: "0 0 12px", color: "var(--text-primary)" }}>System Info</h3>
        <p style={{ margin: "0 0 6px", color: "var(--text-secondary)" }}>
          <strong>Backend URL:</strong> {process.env.REACT_APP_API_BASE_URL || "http://localhost:5000"}
        </p>
        <p style={{ margin: "0 0 6px", color: "var(--text-secondary)" }}>
          <strong>Your Role:</strong> {loggedInUser?.role || "—"}
        </p>
        <p style={{ margin: 0, color: "var(--text-secondary)" }}>
          <strong>Email:</strong> {loggedInUser?.email || "—"}
        </p>
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete User"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.name}? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      {superadminProtection && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={closeSuperadminProtection}
        >
          <div
            style={{
              background: "var(--modal-bg)",
              borderRadius: 12,
              padding: 32,
              minWidth: 320,
              maxWidth: 420,
              boxShadow: "var(--shadow)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ margin: "0 0 12px", color: "var(--text-primary)" }}>Superadmin Protection</h3>
            <p style={{ margin: "0 0 16px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
              {superadminProtection.action === "delete"
                ? "You are about to delete a superadmin account. Enter the master password to confirm."
                : "You are about to deactivate a superadmin account. Enter the master password to confirm."}
            </p>
            <input
              type="password"
              className="ist-input"
              value={masterPassword}
              onChange={(e) => {
                setMasterPassword(e.target.value);
                setMasterPasswordError("");
              }}
              placeholder="Master password"
              autoFocus
            />
            {masterPasswordError && (
              <p style={{ margin: "8px 0 0", color: "var(--danger)", fontSize: "0.85rem" }}>
                {masterPasswordError}
              </p>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
              <button type="button" className="ist-btn-outline" onClick={closeSuperadminProtection}>
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmSuperadminProtection}
                style={{
                  padding: "10px 18px",
                  background: "#c62828",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {superadminProtection.action === "delete" ? "Confirm Delete" : "Confirm Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />
    </div>
  );
}

function Avatar({ user }) {
  if (user.profilePic) {
    return (
      <img src={user.profilePic} alt="" style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover" }} />
    );
  }
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: "var(--accent-primary)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "0.7rem",
        fontWeight: 700,
      }}
    >
      {getInitials(user.name)}
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: "block", marginBottom: 4, fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const primaryBtn = {
  padding: "10px 18px",
  background: "var(--accent-primary)",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  fontWeight: 600,
  cursor: "pointer",
};

const outlineBtn = {
  padding: "10px 18px",
  background: "var(--card-bg)",
  color: "var(--accent-primary)",
  border: "1px solid var(--accent-primary)",
  borderRadius: 8,
  fontWeight: 600,
  cursor: "pointer",
};

const outlineBtnSmall = {
  padding: "6px 10px",
  background: "var(--card-bg)",
  color: "var(--accent-primary)",
  border: "1px solid var(--border-color)",
  borderRadius: 6,
  fontSize: "0.75rem",
  cursor: "pointer",
};

const iconBtn = {
  padding: "6px 10px",
  background: "transparent",
  border: "1px solid var(--border-color)",
  borderRadius: 6,
  cursor: "pointer",
  color: "var(--accent-primary)",
};

const thStyle = { padding: "10px 12px", textAlign: "left", fontWeight: 600 };
const tdStyle = { padding: "10px 12px", verticalAlign: "middle" };

export default Settings;
