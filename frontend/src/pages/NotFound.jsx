import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 text-center">
      <p className="bg-gradient-to-br from-blue-900 to-blue-600 bg-clip-text text-6xl font-bold text-transparent">
        404
      </p>
      <p className="text-slate-600">This page doesn't exist.</p>
      <Link
        to="/"
        className="mt-2 rounded-lg bg-blue-900 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800"
      >
        Back to home
      </Link>
    </div>
  );
}
