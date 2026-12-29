// A small set of personal avatars students can choose for themselves —
// generic, respectful devotee figures inspired by devotees from the
// Ramayana and Krishna Leela (not depictions of any specific named
// character), all male-presenting as requested.
//
// Keep AVATAR_OPTIONS' `key`s in sync with AVATAR_KEYS in
// backend/src/controllers/auth.controller.js.

const PATHS = {
  // Bhakta — a devotee with hands folded in anjali mudra (namaste).
  bhakta: (
    <>
      <circle cx="12" cy="5.2" r="2.1" />
      <path d="M12 9c-1.5 0-2.6 1.05-2.6 2.3 0 .95.55 1.7 1.3 2.15l-1 1.8h1.4l.9-1.6c.3.05.6.05.95 0l.9 1.6h1.4l-1-1.8c.75-.45 1.3-1.2 1.3-2.15 0-1.25-1.1-2.3-2.6-2.3Z" />
      <path d="M6.5 21c.5-3.4 2.7-6.2 5.5-6.2s5 2.8 5.5 6.2" />
    </>
  ),
  // Vanara — a vanara (monkey) devotee, folded hands, round ears.
  vanara: (
    <>
      <circle cx="9.3" cy="6.3" r="1.1" />
      <circle cx="14.7" cy="6.3" r="1.1" />
      <circle cx="12" cy="7" r="2.6" />
      <path d="M12 10.4c-1.4 0-2.5 1-2.5 2.2 0 .9.5 1.6 1.2 2l-.95 1.75h1.35l.85-1.5c.3.05.6.05.9 0l.85 1.5h1.35l-.95-1.75c.7-.4 1.2-1.1 1.2-2 0-1.2-1.1-2.2-2.5-2.2Z" />
      <path d="M6.5 21c.5-3.4 2.7-6.2 5.5-6.2s5 2.8 5.5 6.2" />
    </>
  ),
  // Gopa — a cowherd boy with a flute, in the spirit of Krishna Leela.
  gopa: (
    <>
      <circle cx="12" cy="5.2" r="2.1" />
      <path d="M8.8 8.6c1-.6 2-.9 3.2-.9s2.2.3 3.2.9" />
      <path d="M8.3 13.5h7.4" />
      <path d="M9 13.2c-.6-1.4-.3-2.6 1-3.2" />
      <circle cx="9.3" cy="13.5" r="0.35" fill="currentColor" stroke="none" />
      <circle cx="11.1" cy="13.5" r="0.35" fill="currentColor" stroke="none" />
      <path d="M7 21c.4-3.2 2.4-6 5-6s4.6 2.8 5 6" />
    </>
  ),
  // Dhanurdhari — a bow-bearing devotee, a warrior-devotee figure.
  dhanurdhari: (
    <>
      <circle cx="11" cy="5.2" r="2.1" />
      <path d="M16.5 4.5c1.6.6 2.6 2.1 2.6 3.9s-1 3.3-2.6 3.9" />
      <path d="M16.5 4.5v7.8" />
      <path d="M9.5 9.2 16 8.4" />
      <path d="M6 21c.5-3.3 2.6-6 5-6s3.9 1.7 4.6 4" />
    </>
  ),
  // Yogi — a meditating devotee, seated cross-legged.
  yogi: (
    <>
      <circle cx="12" cy="6" r="2.1" />
      <path d="M5.5 19c0-2 1-3.6 2.4-4.4-.6-1 .2-2.3 1.4-2.1 1 .2 1.7 1.1 1.7 2.1 0-1 .7-1.9 1.7-2.1 1.2-.2 2 1.1 1.4 2.1 1.4.8 2.4 2.4 2.4 4.4" />
      <path d="M9 13.5 7 19.3h10l-2-5.8" />
    </>
  ),
  // Aarti — a devotee performing aarti with a diya (lamp).
  aarti: (
    <>
      <circle cx="12" cy="5.2" r="2.1" />
      <path d="M12 9v4.5" />
      <path d="M8.5 11c1-.6 2.3-.9 3.5-.9s2.1.2 3 .6" />
      <path d="M16 10.4c.6-.3 1.1-.1 1.1.6 0 .9-.9 1.4-1.7 1" />
      <path d="M15.8 9.4c.1-.5.6-.8 1-.5" />
      <path d="M6.5 21c.5-3.4 2.7-6.2 5.5-6.2s5 2.8 5.5 6.2" />
    </>
  ),
};

export const AVATAR_OPTIONS = [
  { key: "bhakta", label: "Bhakta" },
  { key: "vanara", label: "Vanara" },
  { key: "gopa", label: "Gopa" },
  { key: "dhanurdhari", label: "Dhanurdhari" },
  { key: "yogi", label: "Yogi" },
  { key: "aarti", label: "Aarti" },
];

export function AvatarIcon({ avatar, className = "h-5 w-5" }) {
  const key = PATHS[avatar] ? avatar : "bhakta";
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
      {PATHS[key]}
    </svg>
  );
}

// A round badge version — used in navbars/lists so a student's avatar
// reads as a little profile picture rather than a bare icon.
export function AvatarBadge({ avatar, size = "h-8 w-8", tone = "light" }) {
  const tones =
    tone === "dark"
      ? "bg-white/10 text-amber-300"
      : "bg-indigo-50 text-indigo-600";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${size} ${tones}`}
    >
      <AvatarIcon avatar={avatar} className="h-[60%] w-[60%]" />
    </span>
  );
}
