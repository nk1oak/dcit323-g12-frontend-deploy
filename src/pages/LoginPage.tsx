import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../api/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-50 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-teal-500 flex items-center justify-center">
          <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 17v5" /><path d="M9 3h6l-1 6 3 3v2H7v-2l3-3z" /></svg>
        </div>
        <h1 className="mt-7 text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-slate-400">Log in to see the latest notices from your department and campus.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-semibold">Student email</label>
            <input
              id="email" type="email" autoComplete="email" required
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@st.ug.edu.gh"
              className="h-13 rounded-xl border border-slate-700 bg-slate-800 px-4 text-slate-50 placeholder:text-slate-500 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-semibold">Password</label>
            <input
              id="password" type="password" autoComplete="current-password" required
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-13 rounded-xl border border-slate-700 bg-slate-800 px-4 text-slate-50 placeholder:text-slate-500 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-orange-500/50 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
              {error}
            </p>
          )}

          <button
            type="submit" disabled={submitting}
            className="mt-2 h-14 rounded-xl bg-teal-500 font-extrabold text-slate-900 hover:bg-teal-400 disabled:opacity-60"
          >
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-10 text-center text-sm text-slate-400">
          New here? <Link to="/register" className="font-bold text-teal-400 hover:text-teal-300">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
