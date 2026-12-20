export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="1"
        y="1"
        width="54"
        height="54"
        rx="14"
        fill="#0B4F8A"
        stroke="#3B82C4"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <rect
        x="12"
        y="12"
        width="32"
        height="32"
        rx="8"
        stroke="#FFFFFF"
        strokeOpacity="0.3"
        strokeWidth="2"
      />
      <path
        d="M28 7V15M28 41V49M7 28H15M41 28H49"
        stroke="#14B8A6"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M21 28.5L25.5 33L35.5 22.5"
        stroke="#5EEAD4"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
