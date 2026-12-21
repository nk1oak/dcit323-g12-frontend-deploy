import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { fetchBookmarks, addBookmark, removeBookmark } from "../api/bookmarks";
import { BookmarksContext } from "./bookmarks-context";
import type { Bookmark } from "../types";

function noticeIdOf(b: Bookmark) {
  return typeof b.notice === "string" ? b.notice : b.notice?._id;
}

// Keeps the logged-in user's bookmarks in one place, so every
// bookmark button (notice list, detail page, My bookmarks) agrees.
export function BookmarksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  // The bookmarks we loaded, and which user they belong to
  const [saved, setSaved] = useState<{ userId: string; list: Bookmark[] } | null>(null);

  const userId = user?.id ?? null;
  // Only show bookmarks that belong to whoever is logged in now
  const bookmarks = userId && saved?.userId === userId ? saved.list : [];
  const loading = !!userId && saved?.userId !== userId;

  const load = useCallback(async (id: string) => {
    let list: Bookmark[] = [];
    try { list = await fetchBookmarks(); } catch { /* show an empty list if loading fails */ }
    setSaved({ userId: id, list });
  }, []);

  // Load bookmarks whenever someone logs in
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchBookmarks()
      .catch(() => [] as Bookmark[]) // show an empty list if loading fails
      .then((list) => { if (!cancelled) setSaved({ userId, list }); });
    return () => { cancelled = true; };
  }, [userId]);

  const reload = useCallback(async () => {
    if (userId) await load(userId);
  }, [userId, load]);

  function isSaved(noticeId: string) {
    return bookmarks.some((b) => noticeIdOf(b) === noticeId);
  }

  async function toggle(noticeId: string) {
    if (!userId) return;
    if (isSaved(noticeId)) {
      await removeBookmark(noticeId);
      setSaved({ userId, list: bookmarks.filter((b) => noticeIdOf(b) !== noticeId) });
    } else {
      await addBookmark(noticeId);
      await load(userId); // get the full saved notice back from the server
    }
  }

  return (
    <BookmarksContext.Provider value={{ bookmarks, loading, isSaved, toggle, reload }}>
      {children}
    </BookmarksContext.Provider>
  );
}
