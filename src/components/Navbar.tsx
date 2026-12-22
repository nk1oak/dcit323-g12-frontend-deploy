import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition-colors ${
    isActive ? "text-blue-600" : "text-slate-600 hover:text-slate-900"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const canPost = user?.role === "staff" || user?.role === "admin";

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 font-semibold text-slate-900"
        >
          <span className="rounded bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
            G12
          </span>
          <span>Campus Notice Board</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/notices" className={linkClass}>
            Notices
          </NavLink>
          {canPost && (
            <NavLink to="/notices/new" className={linkClass}>
              Post Notice
            </NavLink>
          )}
          {user && (
            <NavLink to="/bookmarks" className={linkClass}>
              Bookmarks
            </NavLink>
          )}

          {user ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <span className="text-sm text-slate-700">
                {user.name}{" "}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs uppercase text-slate-600">
                  {user.role}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-md p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          <span className="text-lg leading-none">{menuOpen ? "✕" : "☰"}</span>
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/notices" onClick={() => setMenuOpen(false)} className={linkClass}>
              Notices
            </NavLink>
            {canPost && (
              <NavLink to="/notices/new" onClick={() => setMenuOpen(false)} className={linkClass}>
                Post Notice
              </NavLink>
            )}
            {user && (
              <NavLink to="/bookmarks" onClick={() => setMenuOpen(false)} className={linkClass}>
                Bookmarks
              </NavLink>
            )}

            <div className="mt-2 border-t border-slate-100 pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-slate-700">
                    {user.name} ({user.role})
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700"
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-md border border-slate-300 py-2 text-center text-sm font-medium text-slate-700"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-md bg-blue-600 py-2 text-center text-sm font-medium text-white"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}