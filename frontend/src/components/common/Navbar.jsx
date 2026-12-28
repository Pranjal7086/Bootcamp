import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-semibold text-slate-900">
          Bootcamp<span className="text-indigo-600">LMS</span>
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
          {!user && (
            <>
              <Link to="/login" className="hover:text-slate-900">
                Student Login
              </Link>
              <Link to="/faculty/login" className="hover:text-slate-900">
                Faculty Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
              >
                Register
              </Link>
            </>
          )}

          {user && (
            <>
              <Link
                to={`/${user.role}/dashboard`}
                className="hover:text-slate-900"
              >
                Dashboard
              </Link>
              <span className="hidden text-slate-400 sm:inline">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-50"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
