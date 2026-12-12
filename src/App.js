import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Analytics from "./pages/Analytics";
import UserProfile from "./pages/UserProfile";
import CallLogs from "./pages/CallLogs";
import Database from "./pages/Database";
import Settings from "./pages/Settings";
import { applyFontSize, applyTheme, initAppearanceFromStorage } from "./utils/appearance";
import { getAppearance } from "./api/settingsService";

initAppearanceFromStorage();

function App() {
  const isCollapsed = false;

  useEffect(() => {
    const token = localStorage.getItem("ist_token");
    if (!token) return;

    getAppearance()
      .then((data) => {
        if (data.theme) {
          localStorage.setItem("ist_theme", data.theme === "system" ? "light" : data.theme);
          applyTheme(data.theme === "system" ? "light" : data.theme);
        }
        if (data.fontSize) {
          localStorage.setItem("ist_font_size", data.fontSize);
          applyFontSize(data.fontSize);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          element={
            <ProtectedRoute>
              <ProtectedLayout isCollapsed={isCollapsed} />
            </ProtectedRoute>
          }
        >
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/logs" element={<CallLogs />} />
          <Route path="/database" element={<Database />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/dashboard" element={<Navigate to="/profile" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function ProtectedLayout({ isCollapsed }) {
  return (
    <>
      <Navbar />

      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <Sidebar isCollapsed={isCollapsed} />

        <div
          className="content-box"
          style={{
            flex: 1,
            marginLeft: isCollapsed ? "70px" : "220px",
            marginTop: "50px",
            height: "calc(100vh - 50px)",
            overflowY: "auto",
            backgroundColor: "var(--bg-primary)",
            padding: "20px",
            transition: "margin-left 0.4s ease",
          }}
        >
          <Outlet />
        </div>
      </div>
    </>
  );
}

export default App;
