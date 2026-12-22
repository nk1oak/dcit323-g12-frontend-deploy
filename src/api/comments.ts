import { api } from "./client";
import type { Comment } from "../types";

// Backend routes for comments. If the backend uses different paths, change them here only.

// Get all comments on one notice
export async function fetchComments(noticeId: string) {
  const { data } = await api.get(`/api/notices/${noticeId}/comments`);
  // Accept either a plain list or { comments: [...] }
  const list: Comment[] = Array.isArray(data) ? data : data.comments ?? data.data ?? [];
  return list;
}

// Add a comment to a notice (must be logged in)
export async function addComment(noticeId: string, text: string) {
  const { data } = await api.post(`/api/notices/${noticeId}/comments`, { text });
  return (data.comment ?? data) as Comment;
}

// Delete a comment (the author or an admin)
export async function deleteComment(commentId: string) {
  await api.delete(`/api/comments/${commentId}`);
}
