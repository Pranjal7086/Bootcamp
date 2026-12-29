// Personal avatars students and faculty can choose for themselves —
// illustrated portraits of well-known figures from the Mahabharata,
// Ramayana, and Bhagavata Purana. Images live in /public/avatars/.
//
// Keep these `key`s in sync with STUDENT_AVATAR_KEYS / FACULTY_AVATAR_KEYS
// in backend/src/controllers/auth.controller.js.

export const AVATAR_OPTIONS = [
  { key: "arjuna", label: "Arjuna", src: "/avatars/arjuna.jpg" },
  { key: "dhruva", label: "Dhruva", src: "/avatars/dhruva.jpg" },
  { key: "hanuman", label: "Hanuman", src: "/avatars/hanuman.jpg" },
  { key: "prahlad", label: "Prahlad", src: "/avatars/prahlad.jpg" },
  { key: "garuda", label: "Garuda", src: "/avatars/garuda.jpg" },
];

export const FACULTY_AVATAR_OPTIONS = [
  { key: "balaram", label: "Balaram", src: "/avatars/faculty/balaram.jpg" },
  { key: "drona", label: "Drona", src: "/avatars/faculty/drona.jpg" },
  { key: "bhishma", label: "Bhishma", src: "/avatars/faculty/bhishma.jpg" },
  { key: "laxman", label: "Laxman", src: "/avatars/faculty/laxman.jpg" },
];

const ALL_AVATARS = [...AVATAR_OPTIONS, ...FACULTY_AVATAR_OPTIONS];
const AVATAR_BY_KEY = Object.fromEntries(ALL_AVATARS.map((o) => [o.key, o]));

export function AvatarIcon({ avatar, role = "student", className = "h-5 w-5" }) {
  const fallbackKey =
    role === "faculty" ? "balaram" : role === "admin" ? "bhishma" : "arjuna";
  const option = AVATAR_BY_KEY[avatar] ?? AVATAR_BY_KEY[fallbackKey];
  return (
    <img
      src={option.src}
      alt={option.label}
      className={`${className} rounded-full object-cover`}
    />
  );
}

// A round badge version — used in navbars/lists so a student's or
// faculty member's avatar reads as a little profile picture rather
// than a bare icon.
export function AvatarBadge({ avatar, role = "student", size = "h-8 w-8", tone = "light" }) {
  const tones = tone === "dark" ? "bg-white" : "bg-white ring-1 ring-slate-200";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${size} ${tones}`}
    >
      <AvatarIcon avatar={avatar} role={role} className="h-full w-full" />
    </span>
  );
}
