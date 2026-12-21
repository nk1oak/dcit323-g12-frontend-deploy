import { api } from "./client";
import type { Bookmark } from "../types";

// Backend routes for bookmarks. If the backend uses different paths, change them here only.

// Get the logged-in user's saved notices
export async function fetchBookmarks() {
  const { data } = await api.get("/api/bookmarks");
  // Accept either a plain list or { bookmarks: [...] }
  const list: Bookmark[] = Array.isArray(data) ? data : data.bookmarks ?? data.data ?? [];
  return list;
}

// Save a notice
export async function addBookmark(noticeId: string) {
  await api.post(`/api/bookmarks/${noticeId}`);
}

// Unsave a notice
export async function removeBookmark(noticeId: string) {
  await api.delete(`/api/bookmarks/${noticeId}`);
}
