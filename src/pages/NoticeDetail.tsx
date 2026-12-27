import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { fetchNotice } from "../api/notices";
import BookmarkButton from "../components/BookmarkButton";
import CommentsSection from "../components/CommentsSection";
import type { Notice } from "../types";

export default function NoticeDetail() {
  const { id = "" } = useParams();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [error, setError] = useState("");

  // Runs when the page opens, and again if the id in the URL changes
  useEffect(() => {
    fetchNotice(id)
      .then((data) => {
        setNotice(data);
        setError("");
      })
      .catch((err) => {
        const status = axios.isAxiosError(err) ? err.response?.status : undefined;
        // 404: no such notice. 400: the id in the URL isn't a valid id.
        setError(
          status === 404 || status === 400
            ? "Notice not found."
            : "Could not load this notice. Please try again."
        );
      });
  }, [id]);

  return (
    <section className="mx-auto max-w-3xl">
      <Link to="/notices" className="text-sm font-semibold text-blue-600 hover:underline">
        ← All notices
      </Link>

      {error && (
        <p role="alert" className="mt-6 text-red-600">
          {error}
        </p>
      )}
      {!error && !notice && <p className="mt-6 text-slate-600">Loading notice…</p>}

      {!error && notice && (
        <>
          <article className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase text-blue-600">
              {typeof notice.category === "string" ? "" : notice.category?.name}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {notice.title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {typeof notice.department === "string" ? "" : notice.department?.name}
              {" · "}
              {new Date(notice.createdAt).toLocaleDateString()}
              {typeof notice.postedBy !== "string" &&
                notice.postedBy &&
                ` · Posted by ${notice.postedBy.name}`}
            </p>
            <p className="mt-6 whitespace-pre-line text-slate-700">{notice.content}</p>
            <div className="mt-6">
              <BookmarkButton noticeId={notice._id} showLabel />

              <Link to={`/notices/${notice._id}/edit`} className="text-teal-700 underline dark:text-teal-500">
              Edit
              </Link>
            </div>
          </article>

          <div className="mt-8">
            <CommentsSection noticeId={notice._id} />
          </div>
        </>
      )}
    </section>
  );
}
