import { NavLink } from "react-router-dom";
import {
  FaUserCircle,
  FaPhoneAlt,
  FaChartBar,
  FaDatabase,
  FaCog,
} from "react-icons/fa";

const NAV_ITEMS = [
  { to: "/profile", icon: <FaUserCircle />, text: "User Profile" },
  { to: "/logs", icon: <FaPhoneAlt />, text: "Call Logs" },
  { to: "/analytics", icon: <FaChartBar />, text: "Reports & Analytics" },
  { to: "/database", icon: <FaDatabase />, text: "Database" },
  { to: "/settings", icon: <FaCog />, text: "Settings" },
];

function Sidebar({ isCollapsed }) {
  return (
    <div
      className="sidebar"
      style={{
        position: "fixed",
        top: "50px",
        bottom: 0,
        left: 0,
        width: isCollapsed ? "70px" : "220px",
        backgroundColor: "var(--sidebar-bg)",
        color: "var(--sidebar-text)",
        display: "flex",
        flexDirection: "column",
        padding: "20px 10px",
        boxSizing: "border-box",
        overflowY: "hidden",
        transition: "width 0.4s ease, padding 0.3s ease",
        zIndex: 999,
      }}
    >
      <div
        style={{
          opacity: isCollapsed ? 0 : 1,
          transition: "opacity 0.3s ease",
        }}
      >
        <h3
          style={{
            borderBottom: "1px solid rgba(255,255,255,0.3)",
            paddingBottom: "10px",
            marginBottom: "15px",
            color: "white",
            fontSize: "18px",
          }}
        >
          Menu
        </h3>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
          fontSize: "16px",
          transition: "all 0.3s ease",
        }}
      >
        {NAV_ITEMS.map((item) => (
          <SidebarLink
            key={item.to}
            icon={item.icon}
            text={item.text}
            to={item.to}
            isCollapsed={isCollapsed}
          />
        ))}
      </div>
    </div>
  );
}

function SidebarLink({ icon, text, to, isCollapsed }) {
  return (
    <NavLink
      to={to}
      end={to === "/profile"}
      style={({ isActive }) => ({
        color: "white",
        textDecoration: "none",
        display: "flex",
        alignItems: "center",
        gap: isCollapsed ? "0px" : "10px",
        justifyContent: isCollapsed ? "center" : "flex-start",
        padding: "10px 8px",
        borderRadius: "6px",
        transition: "all 0.3s ease",
        backgroundColor: isActive ? "var(--sidebar-active)" : "transparent",
        fontWeight: isActive ? 700 : 400,
        boxShadow: isActive ? "inset 3px 0 0 #f2b705" : "none",
      })}
    >
      {icon}
      {!isCollapsed && <span>{text}</span>}
    </NavLink>
  );
}

export default Sidebar;
