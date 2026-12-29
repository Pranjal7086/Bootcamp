import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AvatarBadge } from "./AvatarCatalog";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-blue-950/10 bg-gradient-to-r from-blue-950 to-blue-900 shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          className="text-lg font-semibold text-white"
          onClick={() => setOpen(false)}
        >
          Bootcamp<span className="text-amber-400">LMS</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-4 text-sm font-medium text-blue-100 md:flex">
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
              <span className="flex items-center gap-2">
                {(user.role === "student" || user.role === "faculty") && (
                  <AvatarBadge
                    avatar={user.avatar}
                    role={user.role}
                    size="h-7 w-7"
                    tone="dark"
                  />
                )}
                <span className="text-blue-300">{user.name}</span>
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

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/10 md:hidden"
        >
          {open ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <div className="border-t border-white/10 bg-blue-950 px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium text-blue-100">
            {!user && (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 hover:bg-white/10 hover:text-white"
                >
                  Student Login
                </Link>
                <Link
                  to="/faculty/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 hover:bg-white/10 hover:text-white"
                >
                  Faculty Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="mt-1 rounded-lg bg-amber-400 px-3 py-2.5 text-center font-semibold text-blue-950 hover:bg-amber-300"
                >
                  Register
                </Link>
              </>
            )}

            {user && (
              <>
                <span className="flex items-center gap-2 px-3 py-1">
                  {(user.role === "student" || user.role === "faculty") && (
                    <AvatarBadge
                      avatar={user.avatar}
                      role={user.role}
                      size="h-7 w-7"
                      tone="dark"
                    />
                  )}
                  <span className="text-xs uppercase tracking-wide text-blue-300">
                    {user.name}
                  </span>
                </span>
                <Link
                  to={`/${user.role}/dashboard`}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 hover:bg-white/10 hover:text-white"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="mt-1 rounded-lg border border-white/20 px-3 py-2.5 text-left text-white hover:bg-white/10"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
