"use client";

import { useState } from "react";

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function submit(event) {
    event.preventDefault();
    setMessage("The account interface is ready. Sign-in will be enabled when the NairobiHub NestJS API is connected.");
  }

  function google() {
    setMessage("Google sign-in will be enabled when the NestJS Google OAuth endpoint is connected.");
  }

  return (
    <div className="nh-auth-methods">
      <button className="nh-google-button" type="button" onClick={google}>
        <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.47-4.74 7.16l7.64 5.93c4.46-4.12 7.18-10.2 7.18-17.56Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.64-5.93c-2.12 1.42-4.84 2.27-8.26 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
        Continue with Google
      </button>
      <div className="nh-auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
      <form onSubmit={submit} className="nh-auth-form">
        {isSignup && <label>Full name<input type="text" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} placeholder="Your full name"/></label>}
        <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
        <label>Password<span className="nh-password-wrap"><input type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder={isSignup ? "At least 8 characters" : "Your password"}/><button type="button" className="nh-password-toggle" onClick={() => setShowPassword(v => !v)}>{showPassword ? "Hide" : "Show"}</button></span></label>
        {!isSignup && <div className="nh-auth-forgot"><a href="/forgot-password">Forgot password?</a></div>}
        {message && <p className="nh-auth-notice" role="status">{message}</p>}
        <button className="button primary nh-auth-submit" type="submit">{isSignup ? "Create account" : "Sign in"}</button>
      </form>
      <p className="nh-auth-privacy">By continuing, you agree to use NairobiHub responsibly and keep your account credentials secure.</p>
    </div>
  );
}
