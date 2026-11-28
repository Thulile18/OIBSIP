import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import Message from "../components/Message";
import { MIN_PASSWORD_LENGTH, EMAIL_PATTERN } from "../constants";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  function showError(text) {
    setMessage({ type: "error", text: text });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage(null);

    if (name.trim() === "" || email.trim() === "" || password === "" || confirmPassword === "") {
      showError("Please fill in all the fields.");
      return;
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      showError("Please enter a valid email address.");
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
      const data = await apiRequest("/auth/register", "POST", {
        name: name.trim(),
        email: email.trim(),
        password: password
      });
      setMessage({ type: "success", text: data.message });
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      showError(error.message);
    }
    setLoading(false);
  }

  return (
    <main className="page narrow">
      <div className="card auth-card">
        <h1>Create Account</h1>
        <p className="subtitle">Sign up to order your favourite pizza.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" type="text" value={name} onChange={function (e) { setName(e.target.value); }} autoComplete="name" />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={function (e) { setEmail(e.target.value); }} autoComplete="email" autoCapitalize="none" />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={function (e) { setPassword(e.target.value); }} autoComplete="new-password" />
            <p className="hint">At least {MIN_PASSWORD_LENGTH} characters and 1 number.</p>
          </div>

          <div className="field">
            <label htmlFor="confirm-password">Confirm password</label>
            <input id="confirm-password" type="password" value={confirmPassword} onChange={function (e) { setConfirmPassword(e.target.value); }} autoComplete="new-password" />
          </div>

          <Message message={message} />

          <button type="submit" className="button button-full" disabled={loading}>
            {loading ? "Please wait..." : "Register"}
          </button>
        </form>

        <p className="link-row">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </main>
  );
}

export default Register;
