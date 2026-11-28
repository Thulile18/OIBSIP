import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../AuthContext";
import Message from "../components/Message";
import { ROLE_ADMIN } from "../constants";

function Login({ isAdmin }) {
  const { user, saveLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);

  const endpoint = isAdmin ? "/auth/admin-login" : "/auth/login";

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage(null);
    setNeedsVerification(false);

    if (email.trim() === "" || password === "") {
      setMessage({ type: "error", text: "Please fill in all the fields." });
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest(endpoint, "POST", { email: email.trim(), password: password });
      saveLogin(data.token, data.user);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
      if (error.status === 403) {
        setNeedsVerification(true);
      }
    }
    setLoading(false);
  }

  async function handleResend() {
    try {
      const data = await apiRequest("/auth/resend-verification", "POST", { email: email.trim() });
      setMessage({ type: "success", text: data.message });
      setNeedsVerification(false);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    }
  }

  // Already logged in: go to the right page
  if (user) {
    return <Navigate to={user.role === ROLE_ADMIN ? "/admin/inventory" : "/dashboard"} replace />;
  }

  return (
    <main className="page narrow">
      <div className="card auth-card">
        <h1>{isAdmin ? "Admin Login" : "Welcome Back"}</h1>
        <p className="subtitle">
          {isAdmin ? "Only for the shop staff." : "Log in to order your pizza."}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={function (e) { setEmail(e.target.value); }} autoComplete="email" autoCapitalize="none" />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={function (e) { setPassword(e.target.value); }} autoComplete="current-password" />
          </div>

          <Message message={message} />

          {needsVerification && !isAdmin && (
            <p className="link-row">
              <button type="button" className="button button-small button-secondary" onClick={handleResend}>
                Send the verification email again
              </button>
            </p>
          )}

          <button type="submit" className="button button-full" disabled={loading}>
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>

        {!isAdmin && (
          <>
            <p className="link-row"><Link to="/forgot-password">Forgot your password?</Link></p>
            <p className="link-row">No account yet? <Link to="/register">Register</Link></p>
          </>
        )}
      </div>
    </main>
  );
}

export default Login;
