import { useEffect, useState } from "react";
import App from "./App.jsx";
import Login from "./components/Login.jsx";
import { getToken, getUser, clearSession, logWhatsapp } from "./auth";

export default function Root() {
  const [user, setUser] = useState(() => (getToken() ? getUser() : null));
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const onExpired = () => {
      clearSession();
      setUser(null);
      setNotice("Session expired. Please login again.");
    };
    const onClick = (e) => {
      const a = e.target.closest && e.target.closest('a[href*="wa.me"]');
      if (a) logWhatsapp(a.href);
    };
    window.addEventListener("tdar-auth-expired", onExpired);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("tdar-auth-expired", onExpired);
      document.removeEventListener("click", onClick);
    };
  }, []);

  function logout() {
    clearSession();
    setNotice("");
    setUser(null);
  }

  if (!user) {
    return <Login notice={notice} onLogin={(u) => { setNotice(""); setUser(u); }} />;
  }

  return (
    <>
      <div className="userbar">
        <span>👤 {user.name || user.username}</span>
        <button onClick={logout}>Logout</button>
      </div>
      <App />
    </>
  );
}