import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 text-center">
      <p className="text-5xl font-semibold text-slate-300">404</p>
      <p className="text-slate-600">This page doesn't exist.</p>
      <Link to="/" className="text-sm text-indigo-600 hover:underline">
        Back to home
      </Link>
    </div>
  );
}
