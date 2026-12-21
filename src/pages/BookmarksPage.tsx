import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useBookmarks } from "../hooks/useBookmarks";
import BookmarkButton from "../components/BookmarkButton";
import type { Notice } from "../types";

function categoryName(n: Notice) {
  return typeof n.category === "string" ? "" : n.category?.name ?? "";
}
function snippet(text: string, max = 140) {
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
}

// "My bookmarks": every notice the logged-in user has saved
export default function BookmarksPage() {
  const { user, loading: authLoading } = useAuth();
  const { bookmarks, loading } = useBookmarks();

  if (authLoading) return <main className="min-h-screen bg-slate-900 p-6 text-slate-400">Loading…</main>;
  if (!user) return <Navigate to="/login" replace />;

  // Skip any bookmark whose notice has been deleted
  const notices = bookmarks
    .map((b) => b.notice)
    .filter((n): n is Notice => !!n && typeof n !== "string");

  return (
    <main className="min-h-screen bg-slate-900 text-slate-50 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="text-3xl font-bold">My bookmarks</h1>
        <p className="mt-2 text-slate-400">Notices you've saved to read later.</p>

        {loading && <p className="mt-8 text-slate-400">Loading your bookmarks…</p>}

        {!loading && notices.length === 0 && (
          <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-800 px-6 py-10 text-center">
            <p className="font-semibold">No saved notices yet</p>
            <p className="mt-1 text-sm text-slate-400">Tap the bookmark icon on any notice to keep it here.</p>
            <Link to="/" className="mt-5 inline-block font-bold text-teal-400 hover:text-teal-300">Browse notices</Link>
          </div>
        )}

        <ul className="mt-8 flex flex-col gap-4">
          {notices.map((n) => (
            <li key={n._id} className="flex items-start gap-4 rounded-2xl border border-slate-700 bg-slate-800 p-5">
              <div className="min-w-0 flex-1">
                {categoryName(n) && (
                  <span className="text-xs font-bold uppercase tracking-wide text-teal-400">{categoryName(n)}</span>
                )}
                <Link to={`/notices/${n._id}`} className="mt-1 block text-lg font-bold hover:text-teal-300">
                  {n.title}
                </Link>
                <p className="mt-1 text-sm text-slate-400">{snippet(n.content)}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Posted {new Date(n.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <BookmarkButton noticeId={n._id} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
