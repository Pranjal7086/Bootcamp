// A small set of personal avatars students can choose for themselves —
// illustrated portraits of well-known devotee figures from the
// Mahabharata, Ramayana, and Bhagavata Purana. Images live in
// /public/avatars/<key>.jpg.
//
// Keep AVATAR_OPTIONS' `key`s in sync with AVATAR_KEYS in
// backend/src/controllers/auth.controller.js.

export const AVATAR_OPTIONS = [
  { key: "arjuna", label: "Arjuna" },
  { key: "dhruva", label: "Dhruva" },
  { key: "hanuman", label: "Hanuman" },
  { key: "prahlad", label: "Prahlad" },
  { key: "garuda", label: "Garuda" },
];

const VALID_KEYS = new Set(AVATAR_OPTIONS.map((o) => o.key));

export function AvatarIcon({ avatar, className = "h-5 w-5" }) {
  const key = VALID_KEYS.has(avatar) ? avatar : "hanuman";
  const label = AVATAR_OPTIONS.find((o) => o.key === key)?.label ?? "Avatar";
  return (
    <img
      src={`/avatars/${key}.jpg`}
      alt={label}
      className={`${className} rounded-full object-cover`}
    />
  );
}

// A round badge version — used in navbars/lists so a student's avatar
// reads as a little profile picture rather than a bare icon.
export function AvatarBadge({ avatar, size = "h-8 w-8", tone = "light" }) {
  const tones = tone === "dark" ? "bg-white" : "bg-white ring-1 ring-slate-200";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${size} ${tones}`}
    >
      <AvatarIcon avatar={avatar} className="h-full w-full" />
    </span>
  );
}
