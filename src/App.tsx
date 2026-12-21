import { Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import BookmarksPage from "./pages/BookmarksPage";
import { useAuth } from "./hooks/useAuth";

function Home() {
  const { user, logout } = useAuth();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">DCIT323 Project G12</h1>
      {user && (
        <p className="mt-2">
          Hi {user.name} ({user.role}) · <button onClick={logout} className="underline">Log out</button>
        </p>
      )}
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/bookmarks" element={<BookmarksPage />} />
    </Routes>
  );
}

export default App
