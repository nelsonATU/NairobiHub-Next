import Link from "next/link";
import AuthForm from "./AuthForm";

export default function SignIn() {
  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <div className="eyebrow">WELCOME BACK</div>
        <h1>Sign in</h1>
        <p>Access your NairobiHub account.</p>
        <AuthForm mode="signin" />
        <p className="auth-foot">New to NairobiHub? <Link href="/create-account">Create an account</Link></p>
      </section>
    </main>
  );
}