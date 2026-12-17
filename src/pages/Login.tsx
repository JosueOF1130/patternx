
import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      await signIn(email, password);
      navigate("/leads");
    } catch {
      setError("Email or password is incorrect.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth__stack">
        <header className="card card--hero auth__hero">
          <p className="auth__eyebrow">PatternNX</p>
          <h1>Welcome back</h1>
          <p>Sign in to access your dashboard.</p>
        </header>

        <form className="surface auth__form" onSubmit={onSubmit}>
          <div className="form-field">
            <label className="form-field__label" htmlFor="email">
              Email address
            </label>
            <input
              className="input"
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="password">
              Password
            </label>
            <input
              className="input"
              id="password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}

          <button
            className="button button--primary auth__submit"
            type="submit"
            disabled={busy}
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="auth__footer">
          Secure access to your dashboard
        </p>
      </div>
    </main>
  );
}
