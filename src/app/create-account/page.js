import Link from "next/link";
import AuthForm from "../signin/AuthForm";

export default function CreateAccount() {
  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <div className="eyebrow">JOIN NAIROBIHUB</div>
        <h1>Create account</h1>
        <p>Create an account to save profiles and manage your activity.</p>
        <AuthForm mode="signup" />
        <p className="auth-foot">Already registered? <Link href="/signin">Sign in</Link></p>
      </section>
    </main>
  );
}