import { useState } from "react";
import { login } from "../auth";

export default function Login({ onLogin, notice }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(username, password);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <h2>🚚 Transport Document Reminder</h2>
        <p className="login-sub">Please login to continue</p>
        {notice && <div className="login-notice">{notice}</div>}
        {error && <div className="login-error">{error}</div>}
        <label>Username</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)}
               autoFocus autoComplete="username" />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
               autoComplete="current-password" />
        <button type="submit" disabled={busy}>{busy ? "Checking..." : "Login"}</button>
      </form>
    </div>
  );
}