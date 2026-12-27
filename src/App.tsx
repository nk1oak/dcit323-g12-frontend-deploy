import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BookmarksPage from "./pages/BookmarksPage";
import { useAuth } from "./hooks/useAuth";
import NoticesList from "./pages/NoticesList";
import NoticeDetail from "./pages/NoticeDetail";
import NoticeForm from './pages/NoticeForm';

function Home() {
  const { user } = useAuth();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Digital Campus Notice Board
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
        {user
          ? `Welcome back, ${user.name}. Browse departmental announcements or manage your saved notices.`
          : "Browse announcements, filter by category or department, and stay up to date with campus events."}
      </p>
    </section>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/notices" element={<NoticesList />} />
        <Route path="/notices/new" element={<NoticeForm />} />
        <Route path="/notices/:id/edit" element={<NoticeForm />} />
        <Route path="/notices/:id" element={<NoticeDetail />} />

        {/* Authenticated routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/bookmarks" element={<BookmarksPage />} />
        </Route>

        {/* Staff & admin routes */}
        <Route element={<ProtectedRoute roles={["staff", "admin"]} />}>
          {/* Add /notices/new or edit routes here */}
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;