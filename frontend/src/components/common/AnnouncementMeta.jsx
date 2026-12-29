// Small shared bits used wherever an announcement is displayed:
// a badge showing whether it came from Admin or Faculty, and a
// devotee-style icon (folded hands, inspired by devotee figures from
// the Ramayana/Krishna Leela) marking it as content for students.

export function RoleBadge({ role }) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-amber-700">
        Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-blue-700">
      Faculty
    </span>
  );
}

// A simple seated devotee figure with hands folded in anjali
// mudra (namaste) — a generic, respectful motif, not any specific
// named character — used to mark announcements meant for students.
export function DevoteeIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="4.6" r="1.9" />
      <path d="M12 8.2c-1.4 0-2.4.95-2.4 2.1 0 .85.5 1.55 1.2 1.95l-.9 1.65h1.3l.8-1.45c.3.05.6.05.9 0l.8 1.45h1.3l-.9-1.65c.7-.4 1.2-1.1 1.2-1.95 0-1.15-1-2.1-2.4-2.1Z" />
      <path d="M6.5 20.5c.5-3.3 2.6-6 5.5-6s5 2.7 5.5 6" />
    </svg>
  );
}
