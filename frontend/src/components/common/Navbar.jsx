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
    <header className="sticky top-0 z-10 border-b border-blue-950/10 bg-gradient-to-r from-blue-950 to-blue-900 shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-semibold text-white">
          Bootcamp<span className="text-amber-400">LMS</span>
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium text-blue-100">
          {!user && (
            <>
              <Link to="/login" className="hover:text-white">
                Student Login
              </Link>
              <Link to="/faculty/login" className="hover:text-white">
                Faculty Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-amber-400 px-4 py-2 font-semibold text-blue-950 hover:bg-amber-300"
              >
                Register
              </Link>
            </>
          )}

          {user && (
            <>
              <Link to={`/${user.role}/dashboard`} className="hover:text-white">
                Dashboard
              </Link>
              <span className="hidden text-blue-300 sm:inline">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-white/20 px-3 py-1.5 text-white hover:bg-white/10"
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
