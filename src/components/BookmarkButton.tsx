import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useBookmarks } from "../hooks/useBookmarks";
import { getErrorMessage } from "../api/auth";

interface Props {
  noticeId: string;
  showLabel?: boolean; // true: "Save" / "Saved" text next to the icon
}

// Save / unsave a notice. Usage: <BookmarkButton noticeId={notice._id} />
export default function BookmarkButton({ noticeId, showLabel = false }: Props) {
  const { user } = useAuth();
  const { isSaved, toggle } = useBookmarks();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saved = isSaved(noticeId);

  async function handleClick() {
    if (!user) { navigate("/login"); return; }
    setBusy(true);
    setError("");
    try {
      await toggle(noticeId);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={saved}
        aria-label={saved ? "Remove bookmark" : "Bookmark this notice"}
        title={saved ? "Remove bookmark" : "Bookmark this notice"}
        className={`inline-flex items-center gap-2 rounded-xl border px-3 h-10 text-sm font-semibold transition disabled:opacity-60 ${
          saved
            ? "border-teal-500 bg-teal-500/15 text-teal-300 hover:bg-teal-500/25"
            : "border-slate-700 bg-slate-800 text-slate-300 hover:border-teal-500 hover:text-teal-300"
        }`}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
        {showLabel && <span>{saved ? "Saved" : "Save"}</span>}
      </button>
      {error && <span role="alert" className="mt-1 text-xs text-orange-300">{error}</span>}
    </span>
  );
}
