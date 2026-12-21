import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";
import { getErrorMessage } from "../api/auth";
import type { Department } from "../types";

const inputClass =
  "h-12 rounded-xl border border-slate-700 bg-slate-800 px-4 text-slate-50 placeholder:text-slate-500 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Load departments for the dropdown
  useEffect(() => {
    api.get("/api/departments")
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data.departments ?? data.data ?? [];
        setDepartments(list);
      })
      .catch(() => setDepartments([]));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        department: department || undefined,
      });
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-50 flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <Link to="/login" aria-label="Back to log in" className="w-11 h-11 rounded-xl border border-slate-700 bg-slate-800 flex items-center justify-center text-slate-50">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </Link>
        <h1 className="mt-6 text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-slate-400">Join to follow notices that matter to you.</p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="name" className="text-sm font-semibold">Full name</label>
            <input id="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ama Mensah" className={inputClass} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="remail" className="text-sm font-semibold">Student email</label>
            <input id="remail" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@st.ug.edu.gh" className={inputClass} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="dept" className="text-sm font-semibold">Department <span className="font-normal text-slate-400">(optional)</span></label>
            <select id="dept" value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClass}>
              <option value="">Choose your department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rpw" className="text-sm font-semibold">Password</label>
            <input id="rpw" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className={inputClass} />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-orange-500/50 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">{error}</p>
          )}

          <button type="submit" disabled={submitting} className="mt-2 h-14 rounded-xl bg-teal-500 font-extrabold text-slate-900 hover:bg-teal-400 disabled:opacity-60">
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">
          Already have an account? <Link to="/login" className="font-bold text-teal-400 hover:text-teal-300">Log in</Link>
        </p>
      </div>
    </main>
  );
}
