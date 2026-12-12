import { useState } from "react";
import { logout } from "../api/authService";
import logo from "../assets/logo.png";

const PRIMARY = "#0a2558";

function loadLoggedInUser() {
  try {
    const raw = localStorage.getItem("ist_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitial(user) {
  const name = (user?.name || "A").trim();
  return name.charAt(0).toUpperCase();
}

function Navbar() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const loggedInUser = loadLoggedInUser();

  const handleConfirmLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <nav
      className="navbar"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "50px",
        backgroundColor: "var(--primary-color)",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        boxShadow: "0px 2px 10px rgba(0,0,0,0.2)",
        zIndex: 1000,
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src={logo}
          alt="TalkAI Logo"
          style={{
            height: "38px",
            width: "38px",
            objectFit: "contain",
            borderRadius: "6px",
            marginRight: "10px",
          }}
        />
        <span>Admin Dashboard</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {loggedInUser?.profilePic ? (
            <img
              src={loggedInUser.profilePic}
              alt=""
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid rgba(255,255,255, 0.35)",
              }}
            />
          ) : (
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                backgroundColor: PRIMARY,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "1rem",
                flexShrink: 0,
              }}
              aria-hidden
            >
              {getInitial(loggedInUser)}
            </div>
          )}
          <span style={{ fontSize: "14px", color: "#ffffff", fontWeight: 500 }}>
            {loggedInUser?.name || "Admin"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          style={{
            backgroundColor: "var(--accent-color)",
            color: "black",
            border: "none",
            borderRadius: "5px",
            padding: "6px 12px",
            cursor: "pointer",
            fontWeight: "500",
            transition: "background-color 0.3s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#ffd84d";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "var(--accent-color)";
          }}
        >
          Logout
        </button>
      </div>

      {showLogoutModal && (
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
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "12px",
              padding: "32px",
              textAlign: "center",
              minWidth: "300px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p
              style={{
                margin: "0 0 24px",
                color: PRIMARY,
                fontWeight: 700,
                fontSize: "1rem",
              }}
            >
              Are you sure you want to logout?
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "12px" }}>
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                style={{
                  background: "transparent",
                  color: PRIMARY,
                  border: `2px solid ${PRIMARY}`,
                  borderRadius: "5px",
                  padding: "6px 16px",
                  cursor: "pointer",
                  fontWeight: 500,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                style={{
                  backgroundColor: "var(--accent-color)",
                  color: "black",
                  border: "none",
                  borderRadius: "5px",
                  padding: "6px 16px",
                  cursor: "pointer",
                  fontWeight: 500,
                  transition: "background-color 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#ffd84d";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--accent-color)";
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
