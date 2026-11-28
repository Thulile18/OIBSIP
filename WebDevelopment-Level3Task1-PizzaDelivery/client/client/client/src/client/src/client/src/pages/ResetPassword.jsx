import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api";
import Message from "../components/Message";
import { MIN_PASSWORD_LENGTH } from "../constants";

function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function showError(text) {
    setMessage({ type: "error", text: text });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage(null);

    if (password === "" || confirmPassword === "") {
      showError("Please fill in both fields.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      showError("Your password must be at least " + MIN_PASSWORD_LENGTH + " characters long.");
      return;
    }
    if (!/[0-9]/.test(password)) {
      showError("Your password must contain at least 1 number.");
      return;
    }
    if (password !== confirmPassword) {
      showError("The two passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/reset-password/" + token, "POST", { password: password });
      setMessage({ type: "success", text: data.message });
      setDone(true);
    } catch (error) {
      showError(error.message);
    }
    setLoading(false);
  }

  return (
    <main className="page narrow">
      <div className="card auth-card">
        <h1>Choose a New Password</h1>

        {!done && (
          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="password">New password</label>
              <input id="password" type="password" value={password} onChange={function (e) { setPassword(e.target.value); }} autoComplete="new-password" />
              <p className="hint">At least {MIN_PASSWORD_LENGTH} characters and 1 number.</p>
            </div>

            <div className="field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input id="confirm-password" type="password" value={confirmPassword} onChange={function (e) { setConfirmPassword(e.target.value); }} autoComplete="new-password" />
            </div>

            <Message message={message} />

            <button type="submit" className="button button-full" disabled={loading}>
              {loading ? "Please wait..." : "Change Password"}
            </button>
          </form>
        )}

        {done && (
          <>
            <Message message={message} />
            <p className="link-row"><Link to="/login" className="button">Go to Login</Link></p>
          </>
        )}
      </div>
    </main>
  );
}

export default ResetPassword;
