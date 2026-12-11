import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { postJson } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { saveToken } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await postJson("/auth/register", { name, email, password });
      if (!response?.accessToken) {
        throw new Error("The registration response did not include an access token.");
      }
      saveToken(response.accessToken);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page page-content">
      <div className="auth-card">
        <span className="eyebrow">JOIN THE READING ROOM</span>
        <h1>Make a little room for stories.</h1>
        <p className="auth-intro">Create an account to keep your list and request a reading space.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Your name
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={72}
              required
            />
            <span className="field-hint">Use at least 8 characters.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
