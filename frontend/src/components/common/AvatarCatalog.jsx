// A small set of personal avatars students can choose for themselves —
// generic, respectful icons symbolizing well-known devotee figures from
// the Mahabharata, Ramayana, and Bhagavata Purana. Each icon uses only
// a simple, widely-known symbolic attribute (a bow, wings, folded
// hands) rather than reproducing any specific artist's copyrighted
// rendering — these are traditional public-domain figures, not
// trademarked characters.
//
// Keep AVATAR_OPTIONS' `key`s in sync with AVATAR_KEYS in
// backend/src/controllers/auth.controller.js.

const PATHS = {
  // Arjuna — the great archer of the Mahabharata, bow in hand.
  arjuna: (
    <>
      <circle cx="11" cy="5.2" r="2.1" />
      <path d="M16.5 4.5c1.6.6 2.6 2.1 2.6 3.9s-1 3.3-2.6 3.9" />
      <path d="M16.5 4.5v7.8" />
      <path d="M9.5 9.2 16 8.4" />
      <path d="M6 21c.5-3.3 2.6-6 5-6s3.9 1.7 4.6 4" />
    </>
  ),
  // Dhruva — the devoted boy-prince who became the pole star.
  dhruva: (
    <>
      <path d="M16.1 2.2c.15.9.65 1.4 1.5 1.5-.85.15-1.35.65-1.5 1.55-.15-.9-.65-1.4-1.5-1.55.85-.1 1.35-.6 1.5-1.5Z" fill="currentColor" stroke="none" />
      <circle cx="11" cy="5.6" r="1.9" />
      <path d="M11 9.1c-1.4 0-2.4 1-2.4 2.15 0 .85.5 1.55 1.2 1.95l-.95 1.75h1.35l.85-1.5c.3.05.6.05.9 0l.85 1.5h1.35l-.95-1.75c.7-.4 1.2-1.1 1.2-1.95 0-1.15-1-2.15-2.4-2.15Z" />
      <path d="M6 21c.5-3.3 2.6-6 5-6s4.6 2.8 5 6" />
    </>
  ),
  // Hanuman — the vanara devotee, folded hands, round ears.
  hanuman: (
    <>
      <circle cx="9.3" cy="6.3" r="1.1" />
      <circle cx="14.7" cy="6.3" r="1.1" />
      <circle cx="12" cy="7" r="2.6" />
      <path d="M12 10.4c-1.4 0-2.5 1-2.5 2.2 0 .9.5 1.6 1.2 2l-.95 1.75h1.35l.85-1.5c.3.05.6.05.9 0l.85 1.5h1.35l-.95-1.75c.7-.4 1.2-1.1 1.2-2 0-1.2-1.1-2.2-2.5-2.2Z" />
      <path d="M6.5 21c.5-3.4 2.7-6.2 5.5-6.2s5 2.8 5.5 6.2" />
    </>
  ),
  // Prahlad — the child devotee, calm and unwavering, hands folded.
  prahlad: (
    <>
      <circle cx="11" cy="6.4" r="1.75" />
      <path d="M11 9.5c-1.2 0-2.1.85-2.1 1.85 0 .75.45 1.35 1.05 1.7l-.85 1.5h1.2l.75-1.3c.25.05.5.05.75 0l.75 1.3h1.2l-.85-1.5c.6-.35 1.05-.95 1.05-1.7 0-1-1-1.85-2.2-1.85Z" />
      <path d="M6.5 20.3c.45-3 2.4-5.4 4.9-5.4s4.3 2.4 4.75 5.4" />
      <path d="M16 11.2c.5-.2 1.05 0 1.1.7.05.9-.75 1.45-1.55 1.1" />
    </>
  ),
  // Garuda — the eagle, devoted vehicle and protector, wings spread.
  garuda: (
    <>
      <circle cx="12" cy="5.4" r="2" />
      <path d="M13.9 5.6l1.7.4-1.35.95Z" fill="currentColor" stroke="none" />
      <path d="M4.3 12.8c2.1-1.9 4.5-2.4 6-1" />
      <path d="M19.7 12.8c-2.1-1.9-4.5-2.4-6-1" />
      <path d="M9 21c.4-3.1 1.5-5.2 3-5.2s2.6 2.1 3 5.2" />
    </>
  ),
  // Abhimanyu — the young warrior of the Mahabharata, sword raised.
  abhimanyu: (
    <>
      <circle cx="10.5" cy="5.2" r="1.95" />
      <path d="M15 6.6 18.8 2.8" />
      <path d="M17.6 2.1l1.3 1.3M18.6 1.1l1.3 1.3" />
      <path d="M6.5 21c.5-3.3 2.6-6 5-6s3.9 1.7 4.6 4" />
    </>
  ),
};

export const AVATAR_OPTIONS = [
  { key: "arjuna", label: "Arjuna" },
  { key: "dhruva", label: "Dhruva" },
  { key: "hanuman", label: "Hanuman" },
  { key: "prahlad", label: "Prahlad" },
  { key: "garuda", label: "Garuda" },
  { key: "abhimanyu", label: "Abhimanyu" },
];

export function AvatarIcon({ avatar, className = "h-5 w-5" }) {
  const key = PATHS[avatar] ? avatar : "hanuman";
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
