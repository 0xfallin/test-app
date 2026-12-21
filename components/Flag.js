export default function Flag() {
  return (
    <svg className="flag block rounded-[3px]" viewBox="0 0 30 20" height="18" width="27" aria-hidden="true">
      <rect width="30" height="10" fill="#0038A8" />
      <rect y="10" width="30" height="10" fill="#CE1126" />
      <path d="M0 0 L15.5 10 L0 20Z" fill="#fff" />
      <circle cx="4.7" cy="10" r="2.1" fill="#FCD116" />
      <circle cx="1.6" cy="3.6" r=".95" fill="#FCD116" />
      <circle cx="1.6" cy="16.4" r=".95" fill="#FCD116" />
      <circle cx="10.2" cy="10" r=".95" fill="#FCD116" />
      <rect width="30" height="20" rx="3" fill="none" stroke="rgba(14,19,23,.18)" />
    </svg>
  );
}
