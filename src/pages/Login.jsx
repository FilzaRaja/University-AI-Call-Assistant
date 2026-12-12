import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { login } from "../api/authService";
import loginBanner from "../assets/login-banner.png";

const PRIMARY = "#0a2558";
const PRIMARY_LIGHT = "#0f3478";
const ACCENT = "#1a4a8a";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEmailError("");
    setGeneralError("");

    if (!email.trim().endsWith("@ist.edu.pk")) {
      setEmailError("Only @ist.edu.pk email addresses are allowed.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      localStorage.setItem("ist_token", data.token);
      localStorage.setItem(
        "ist_user",
        JSON.stringify({
          role: data.role,
          name: data.name,
          email: data.email,
          profilePic: data.profilePic,
        })
      );
      navigate("/profile", { replace: true });
    } catch (err) {
      setGeneralError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(145deg, ${PRIMARY} 0%, #061a3d 50%, #040f24 100%)`,
        padding: "24px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          background: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 16px 48px rgba(0, 0, 0, 0.35)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: PRIMARY,
            padding: "28px 32px 24px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              padding: "12px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "110px",
              height: "110px",
              margin: "0 auto 12px",
            }}
          >
            <img
              src={loginBanner}
              alt="IST Logo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                borderRadius: "50%",
              }}
            />
          </div>
          <h1
            style={{
              margin: 0,
              color: "#ffffff",
              fontSize: "1.35rem",
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          >
            Admin Dashboard Login
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          style={{ padding: "28px 32px 32px" }}
        >
          <label
            htmlFor="username"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "0.875rem",
              fontWeight: 600,
              color: PRIMARY,
            }}
          >
            Username
          </label>
          <input
            id="username"
            type="email"
            autoComplete="off"
            autoFocus={false}
            placeholder="name@ist.edu.pk"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
              setGeneralError("");
            }}
            style={{
              width: "100%",
              padding: "11px 14px",
              marginBottom: emailError ? "6px" : "16px",
              border: `1px solid ${emailError ? "#c62828" : "#c5d0e0"}`,
              borderRadius: "8px",
              fontSize: "0.95rem",
              boxSizing: "border-box",
              outline: "none",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = PRIMARY_LIGHT;
              e.target.style.boxShadow = `0 0 0 3px rgba(10, 37, 88, 0.15)`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = emailError ? "#c62828" : "#c5d0e0";
              e.target.style.boxShadow = "none";
            }}
          />
          {emailError && (
            <p
              style={{
                margin: "0 0 14px",
                color: "#c62828",
                fontSize: "0.8rem",
              }}
            >
              {emailError}
            </p>
          )}

          <label
            htmlFor="password"
            style={{
              display: "block",
              marginBottom: "6px",
              fontSize: "0.875rem",
              fontWeight: 600,
              color: PRIMARY,
            }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            autoFocus={false}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setGeneralError("");
            }}
            style={{
              width: "100%",
              padding: "11px 14px",
              marginBottom: generalError ? "6px" : "20px",
              border: `1px solid ${generalError ? "#c62828" : "#c5d0e0"}`,
              borderRadius: "8px",
              fontSize: "0.95rem",
              boxSizing: "border-box",
              outline: "none",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = PRIMARY_LIGHT;
              e.target.style.boxShadow = `0 0 0 3px rgba(10, 37, 88, 0.15)`;
            }}
            onBlur={(e) => {
              e.target.style.borderColor = generalError ? "#c62828" : "#c5d0e0";
              e.target.style.boxShadow = "none";
            }}
          />

          {generalError && (
            <p
              style={{
                margin: "0 0 16px",
                color: "#c62828",
                fontSize: "0.8rem",
                textAlign: "center",
              }}
            >
              {generalError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "12px",
              background: PRIMARY,
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontSize: "1rem",
              fontWeight: 600,
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1,
              transition: "background 0.2s ease",
            }}
            onMouseEnter={(e) => {
              if (!submitting) e.currentTarget.style.background = PRIMARY_LIGHT;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = PRIMARY;
            }}
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
