import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api";
import Message from "../components/Message";

function VerifyEmail() {
  const { token } = useParams();
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(function () {
    async function verify() {
      try {
        const data = await apiRequest("/auth/verify-email/" + token, "GET");
        setMessage({ type: "success", text: data.message });
      } catch (error) {
        setMessage({ type: "error", text: error.message });
      }
      setLoading(false);
    }

    verify();
  }, [token]);

  return (
    <main className="page narrow">
      <div className="card auth-card">
        <h1>Email Verification</h1>

        {loading && <p className="subtitle">Checking your link...</p>}

        <Message message={message} />

        {!loading && (
          <p className="link-row">
            <Link to="/login" className="button">Go to Login</Link>
          </p>
        )}
      </div>
    </main>
  );
}

export default VerifyEmail;
