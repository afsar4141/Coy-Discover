import { useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import { resizeImage } from "./imageUtils.js";
import Avatar from "../../components/Avatar.jsx";

export default function AuthScreen() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function pickPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setPhoto(await resizeImage(file)); setError(""); }
    catch (err) { setError(err.message); }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isSignup) await signup({ ...form, photo });
      else await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const switchMode = () => { setMode(isSignup ? "login" : "signup"); setError(""); };

  return (
    <form className="auth" onSubmit={submit}>
      <h1>💘 Coy</h1>
      <p className="muted">{isSignup ? "Create your account" : "Welcome back"}</p>

      {isSignup && (
        <>
          <label className="photo-picker">
            <Avatar name={form.name || "You"} photo={photo} size={96} />
            <span className="muted">{photo ? "Change photo" : "Add a photo (optional)"}</span>
            <input type="file" accept="image/*" onChange={pickPhoto} hidden />
          </label>
          <input placeholder="Full name" value={form.name} onChange={set("name")} required minLength={2} maxLength={50} />
        </>
      )}
      <input type="email" placeholder="Email" value={form.email} onChange={set("email")} required autoComplete="email" />
      <input
        type="password" placeholder="Password (min 8 characters)" value={form.password}
        onChange={set("password")} required minLength={isSignup ? 8 : undefined}
        autoComplete={isSignup ? "new-password" : "current-password"}
      />

      {error && <div className="error" role="alert">{error}</div>}
      <button className="btn" disabled={busy}>{busy ? "Please wait…" : isSignup ? "Sign up" : "Log in"}</button>
      <button type="button" className="link" onClick={switchMode}>
        {isSignup ? "Already have an account? Log in" : "New here? Create an account"}
      </button>
    </form>
  );
}
