"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function JoinAsModelPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then(({ user: current }) => {
        if (!active) return;
        setUser(current);
        if (current?.role === "MODEL") router.replace("/model/dashboard");
      })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  async function joinAsModel() {
    setJoining(true);
    setError("");
    try {
      const result = await apiRequest("/auth/become-model", { method: "POST" });
      setUser(result.user);
      router.push("/model/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to upgrade this account. Please try again.");
      setJoining(false);
    }
  }

  return <main className="page-content">
    <section className="auth-card wide model-apply-card">
      <div className="eyebrow">NAIROBIHUB MODEL PROGRAM</div>
      <h1>Join as a model</h1>
      <p className="lead">Upgrade your NairobiHub member account to a model account and manage your adverts from one dashboard.</p>
      {loading ? <p>Checking your account...</p> : !user ? <>
        <p>You need to sign in with your normal NairobiHub account before joining the model program.</p>
        <div className="model-form-actions"><Link className="button primary" href="/signin">Sign in</Link><Link className="button" href="/create-account">Create account</Link></div>
      </> : user.role !== "USER" ? <>
        <p>This account has the role <strong>{user.role}</strong> and cannot be upgraded through this page.</p>
        <Link className="button primary" href="/">Return to NairobiHub</Link>
      </> : <>
        <div className="model-review">
          <div><h3>Your account</h3><p>{user.name || "NairobiHub member"}</p><p>{user.email}</p><p>Current account: Member</p></div>
          <div><h3>After upgrading</h3><p>Access the Model Dashboard.</p><p>View your adverts and their review status.</p><p>Manage your model profile from your account.</p></div>
        </div>
        <p className="model-field-hint">By continuing, you confirm that you are at least 18 years old and will only publish lawful, accurate advertising content.</p>
        {error && <p className="model-form-error" role="alert">{error}</p>}
        <div className="model-form-actions"><button className="button primary" type="button" onClick={joinAsModel} disabled={joining}>{joining ? "Upgrading account..." : "Upgrade to model account"}</button></div>
      </>}
    </section>
  </main>;
}
