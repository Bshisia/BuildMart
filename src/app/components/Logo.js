export default function Logo({ className = "", width = 24, height = 24 }) {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="32" rx="8" fill="#2563eb" />
      <path
        fill="#ffffff"
        d="M16 6a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h4v2a2 2 0 0 0 2 2 2 2 0 0 0 2-2v-2h4a2 2 0 0 0 2-2V10a4 4 0 0 0-4-4zM13 9h1v2h-1zM17 9h1v2h-1z"
      />
      <circle cx="16" cy="16" r="2" fill="#fbbf24" />
    </svg>
  );
}
