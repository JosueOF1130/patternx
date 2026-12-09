import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: SyntheticEvent<HTMLFormElement>  ) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signUp(email, password);
      // TODO: create the user profile doc here (name, role, team) once Firestore exists
      navigate("/leads");
    } catch {
      setError("Could not create the account. Try a different email.");
    } finally {
      setBusy(false);
    }
  }

  return (
  <main className="auth">
    <div className="auth__stack">
      <header className="card card--hero auth__hero">
        <h1>Create account</h1>
      </header>

      <form className="surface auth__form" onSubmit={onSubmit}>
        <input className="input" type="email" placeholder="Email" aria-label="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" placeholder="Password (6+ characters)" aria-label="Password"
          value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        {error && <p role="alert" className="stat--warn">{error}</p>}
        <button className="button button--primary" disabled={busy}>Create account</button>
      </form>

      <div className="card card--link">
        <p>Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  </main>
);
}