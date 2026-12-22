export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#0D9488" />
      <path
        d="M9 10.5C9 9.67157 9.67157 9 10.5 9H19.5C20.3284 9 21 9.67157 21 10.5V14.5"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M9 15.5H15.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 20.5H13.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M16.5 20L19 22.5L23.5 17.5"
        stroke="#A7F3D0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
