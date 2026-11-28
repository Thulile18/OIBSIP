import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import Message from "../components/Message";
import { EMAIL_PATTERN } from "../constants";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage(null);

    if (email.trim() === "") {
      setMessage({ type: "error", text: "Please enter your email." });
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setMessage({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/forgot-password", "POST", { email: email.trim() });
      setMessage({ type: "success", text: data.message });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    }
    setLoading(false);
  }

  return (
    <main className="page narrow">
      <div className="card auth-card">
        <h1>Forgot Password</h1>
        <p className="subtitle">We will email you a link to choose a new password.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={function (e) { setEmail(e.target.value); }} autoComplete="email" autoCapitalize="none" />
          </div>

          <Message message={message} />

          <button type="submit" className="button button-full" disabled={loading}>
            {loading ? "Please wait..." : "Send Reset Link"}
          </button>
        </form>

        <p className="link-row"><Link to="/login">Back to login</Link></p>
      </div>
    </main>
  );
}

export default ForgotPassword;
