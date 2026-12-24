"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const endpoint = isSignup ? "/auth/register" : "/auth/login";
      const body = isSignup
        ? { name: name.trim(), email: email.trim(), password, phone: phone.trim() || undefined }
        : { email: email.trim(), password };
      await apiRequest(endpoint, { method: "POST", body: JSON.stringify(body) });
      window.location.assign("/");
    } catch (err) {
      setError(err.message || "Unable to authenticate. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="nh-auth-methods">
      <div className="nh-auth-divider"><span>EMAIL AND PASSWORD</span></div>
      <form onSubmit={submit} className="nh-auth-form">
        {isSignup && <label>Full name<input type="text" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" /></label>}
        <label>Email address<input type="email" autoComplete="email" required maxLength={190} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        {isSignup && <label>Phone number <small>(optional)</small><input type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+254..." /></label>}
        <label>Password<span className="nh-password-wrap"><input type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} maxLength={72} required value={password} onChange={e => setPassword(e.target.value)} placeholder={isSignup ? "At least 8 characters" : "Your password"} /><button type="button" className="nh-password-toggle" onClick={() => setShowPassword(v => !v)}>{showPassword ? "Hide" : "Show"}</button></span></label>
        {error && <p className="nh-auth-notice" role="alert">{error}</p>}
        {message && <p className="nh-auth-notice" role="status">{message}</p>}
        <button className="button primary nh-auth-submit" type="submit" disabled={loading}>{loading ? "Please wait..." : isSignup ? "Create account" : "Sign in"}</button>
      </form>
      <p className="nh-auth-privacy">Your account is protected by a secure, server-managed session. Keep your password private.</p>
    </div>
  );
}
