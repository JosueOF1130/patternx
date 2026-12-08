import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signIn(email, password);
      navigate("/leads");
    } catch {
      // TODO: map Firebase error codes (auth/invalid-credential, etc.) to plain messages
      setError("Email or password is incorrect.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <div className="surface auth__card">
      <h1>Log in</h1>
      <form className="auth__form" onSubmit={onSubmit}>
        <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p role="alert" className="stat--warn">{error}</p>}
        <button className="button" disabled={busy}>Log in</button>
      </form>
      <p>New here? <Link to="/signup">Create an account</Link></p>
    </div>
    </main>
  );
}