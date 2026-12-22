import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { fetchComments, addComment, deleteComment } from "../api/comments";
import { getErrorMessage } from "../api/auth";
import type { Comment } from "../types";

const MAX_LENGTH = 500;

function authorName(c: Comment) {
  return typeof c.author === "string" ? "Unknown" : c.author.name;
}
function authorId(c: Comment) {
  return typeof c.author === "string" ? c.author : c.author._id;
}
function timeAgo(iso: string) {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

// The comments box for one notice. Usage: <CommentsSection noticeId={notice._id} />
export default function CommentsSection({ noticeId }: { noticeId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  // Which notice the comments (or the error) below belong to
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [loadError, setLoadError] = useState("");
  const [text, setText] = useState("");
  const [formError, setFormError] = useState("");
  const [posting, setPosting] = useState(false);
  const loading = loadedFor !== noticeId;

  // Load the comments when the notice changes
  useEffect(() => {
    let cancelled = false;
    fetchComments(noticeId)
      .then((list) => { if (!cancelled) { setComments(list); setLoadError(""); } })
      .catch((err) => { if (!cancelled) setLoadError(getErrorMessage(err)); })
      .finally(() => { if (!cancelled) setLoadedFor(noticeId); });
    return () => { cancelled = true; };
  }, [noticeId]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) { setFormError("Write something before posting."); return; }
    setFormError("");
    setPosting(true);
    try {
      const created = await addComment(noticeId, trimmed);
      // Show the new comment straight away, with our own name if the server only sent an id
      const withAuthor = typeof created.author === "string" && user
        ? { ...created, author: { _id: user.id, name: user.name } }
        : created;
      setComments((list) => [...list, withAuthor]);
      setText("");
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  }

  async function handleDelete(commentId: string) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(commentId);
      setComments((list) => list.filter((c) => c._id !== commentId));
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  }

  return (
    <section aria-labelledby="comments-heading" className="mt-10 text-slate-50">
      <h2 id="comments-heading" className="text-xl font-bold">
        Comments {!loading && !loadError && <span className="text-slate-400 font-semibold">({comments.length})</span>}
      </h2>

      {/* Write a comment */}
      {user ? (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3" noValidate>
          <label htmlFor="new-comment" className="sr-only">Write a comment</label>
          <textarea
            id="new-comment" rows={3} maxLength={MAX_LENGTH}
            value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Ask a question or add something useful…"
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-slate-50 placeholder:text-slate-500 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 resize-y"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">{text.length}/{MAX_LENGTH}</span>
            <button
              type="submit" disabled={posting}
              className="h-11 rounded-xl bg-teal-500 px-5 font-extrabold text-slate-900 hover:bg-teal-400 disabled:opacity-60"
            >
              {posting ? "Posting…" : "Post comment"}
            </button>
          </div>
          {formError && (
            <p role="alert" className="rounded-xl border border-orange-500/50 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
              {formError}
            </p>
          )}
        </form>
      ) : (
        <p className="mt-4 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-300">
          <Link to="/login" className="font-bold text-teal-400 hover:text-teal-300">Log in</Link> to join the conversation.
        </p>
      )}

      {/* The list */}
      <div className="mt-6">
        {loading && <p className="text-slate-400">Loading comments…</p>}
        {loadError && (
          <p role="alert" className="rounded-xl border border-orange-500/50 bg-orange-500/10 px-4 py-3 text-sm text-orange-200">
            {loadError}
          </p>
        )}
        {!loading && !loadError && comments.length === 0 && (
          <p className="text-slate-400">No comments yet. Be the first.</p>
        )}
        <ul className="flex flex-col gap-3">
          {comments.map((c) => {
            const canDelete = !!user && (user.id === authorId(c) || user.role === "admin");
            return (
              <li key={c._id} className="rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-sm font-bold text-teal-300">
                      {authorName(c).charAt(0).toUpperCase()}
                    </span>
                    <span className="truncate font-semibold">{authorName(c)}</span>
                    <span className="shrink-0 text-xs text-slate-500">{timeAgo(c.createdAt)}</span>
                  </div>
                  {canDelete && (
                    <button
                      type="button" onClick={() => handleDelete(c._id)}
                      className="text-xs font-semibold text-slate-400 hover:text-orange-300"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-slate-200">{c.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
