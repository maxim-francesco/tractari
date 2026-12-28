// RDL mark: a car on a tow platform, on brand orange. Plain shapes only (no CSS classes, no
// <use>), so the same drawing renders on the site, in the app icons and in the share images.
const ORANGE = '#FF6B00';

export default function LogoMark({ size, radius = 20, className }: { size?: number; radius?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <rect width="100" height="100" rx={radius} fill={ORANGE} />
      <path fill="#fff" d="M27 42 Q29 34 36 34 H48 Q53 34 57 40 L59 43 L66 45 Q69 46 69 50 V54 H20 V48 Q20 44 27 42 Z" />
      <path fill={ORANGE} d="M34 38 H47 L52 43 H32 Z" />
      <circle cx="31" cy="55" r="6" fill="#fff" />
      <circle cx="58" cy="55" r="6" fill="#fff" />
      <circle cx="31" cy="55" r="2.6" fill={ORANGE} />
      <circle cx="58" cy="55" r="2.6" fill={ORANGE} />
      <path fill="#fff" d="M8 68 L16 61 H72 V68 Z" />
      <path fill="#fff" d="M75 46 H83 Q86 46 88 50 L92 58 V72 H75 Z" />
      <path fill={ORANGE} d="M79 51 H84 L87 58 H79 Z" />
      <circle cx="34" cy="73" r="7.5" fill="#fff" stroke={ORANGE} strokeWidth="2" />
      <circle cx="82" cy="73" r="7.5" fill="#fff" stroke={ORANGE} strokeWidth="2" />
    </svg>
  );
}
