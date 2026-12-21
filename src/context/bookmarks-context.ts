import { createContext } from "react";
import type { Bookmark } from "../types";

export interface BookmarksContextValue {
  bookmarks: Bookmark[];
  loading: boolean;
  isSaved: (noticeId: string) => boolean;
  toggle: (noticeId: string) => Promise<void>;
  reload: () => Promise<void>;
}

export const BookmarksContext = createContext<BookmarksContextValue | null>(null);
