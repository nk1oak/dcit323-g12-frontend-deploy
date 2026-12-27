import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchNotices } from "../api/notices";
import type { Notice } from "../types";

function snippet(text: string, max = 140) {
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

export default function NoticesList() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs once, when the page opens
  useEffect(() => {
    fetchNotices()
      .then((data) => setNotices(data.notices))
      .catch(() => setError("Could not load notices. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-900">All Notices</h1>

      <Link
      to="/notices/new"
      className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-900 dark:hover:bg-teal-400"
    >
      + Post a notice
      </Link>

      {loading && <p className="mt-6 text-slate-600">Loading notices…</p>}
      {error && (
        <p role="alert" className="mt-6 text-red-600">
          {error}
        </p>
      )}
      {!loading && !error && notices.length === 0 && (
        <p className="mt-6 text-slate-600">No notices yet.</p>
      )}

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {notices.map((n) => (
          <li
            key={n._id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase text-blue-600">
              {typeof n.category === "string" ? "" : n.category?.name}
            </p>
            <Link
              to={`/notices/${n._id}`}
              className="mt-1 block text-lg font-bold text-slate-900 hover:text-blue-600"
            >
              {n.title}
            </Link>
            <p className="mt-1 text-sm text-slate-600">{snippet(n.content)}</p>
            <p className="mt-3 text-xs text-slate-500">
              {typeof n.department === "string" ? "" : n.department?.name}
              {" · "}
              {new Date(n.createdAt).toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
