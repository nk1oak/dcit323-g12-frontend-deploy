import { api } from "./client";
import type { Notice } from "../types";

export interface NoticeFilters {
  search?: string;
  category?: string;   // _id or slug
  department?: string; // _id or code
}

export async function fetchNotices(filters: NoticeFilters = {}) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value && value.trim() !== "")
  );

  const { data } = await api.get<{ count: number; notices: Notice[] }>(
    "/api/notices",
    { params }
  );
  return data;
}
export async function fetchNotice(id: string) {
  const { data } = await api.get<{ notice: Notice }>(`/api/notices/${id}`);
  return data.notice;
}