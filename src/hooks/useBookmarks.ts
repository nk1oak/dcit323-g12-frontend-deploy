import { useContext } from "react";
import { BookmarksContext } from "../context/bookmarks-context";

export function useBookmarks() {
  const ctx = useContext(BookmarksContext);
  if (!ctx) throw new Error("useBookmarks must be used inside <BookmarksProvider>");
  return ctx;
}
