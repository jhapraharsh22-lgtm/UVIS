import React from 'react';

export function StudentAvatar({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ borderRadius: '50%', flexShrink: 0, boxShadow: '0 2px 6px rgba(0,0,0,0.12)' }}
    >
      <circle cx="40" cy="40" r="40" fill="#EFF6FF" />
      <circle cx="40" cy="40" r="38" stroke="#FFFFFF" strokeWidth="2.5" />
      <path d="M16 74C18 60 28 54 40 54C52 54 62 60 64 74" fill="#1E3A8A" />
      <path d="M32 54L40 68L48 54H32Z" fill="#FFFFFF" />
      <path d="M38 56H42L43.5 67L40 71L36.5 67L38 56Z" fill="#B91C1C" />
      <rect x="35" y="45" width="10" height="11" rx="4" fill="#F4C7A1" />
      <circle cx="24" cy="34" r="4.5" fill="#F4C7A1" />
      <circle cx="56" cy="34" r="4.5" fill="#F4C7A1" />
      <ellipse cx="40" cy="34" rx="15" ry="16" fill="#F9D5B5" />
      <path
        d="M24 31C24 20 31 14 41 14C51 14 57 21 56 31C54 25 49 23 42 23C34 23 28 26 24 31Z"
        fill="#4A2C18"
      />
      <path d="M27 24C31 19 39 18 46 21C42 22 35 23 27 24Z" fill="#5E3A22" />
      <circle cx="34" cy="33" r="2.2" fill="#1F2937" />
      <circle cx="46" cy="33" r="2.2" fill="#1F2937" />
      <circle cx="34.7" cy="32.3" r="0.7" fill="#FFFFFF" />
      <circle cx="46.7" cy="32.3" r="0.7" fill="#FFFFFF" />
      <path d="M31 28.5C32.5 27.5 35.5 27.5 37 28.5" stroke="#4A2C18" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M43 28.5C44.5 27.5 47.5 27.5 49 28.5" stroke="#4A2C18" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="30" cy="38" r="2.4" fill="#F4A29E" opacity="0.55" />
      <circle cx="50" cy="38" r="2.4" fill="#F4A29E" opacity="0.55" />
      <path d="M35 41C37.5 43.8 42.5 43.8 45 41" stroke="#9A3412" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function SchoolBuildingIllustration() {
  return (
    <svg
      className="welcome-illustration"
      width="230"
      height="108"
      viewBox="0 0 240 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      <ellipse cx="44" cy="24" rx="16" ry="7" fill="#FDE8E8" opacity="0.7" />
      <ellipse cx="195" cy="22" rx="18" ry="8" fill="#FDE8E8" opacity="0.7" />
      <ellipse cx="122" cy="105" rx="110" ry="7" fill="#BBF7D0" />
      <rect x="20" y="99" width="202" height="7" rx="3.5" fill="#86EFAC" />
      <rect x="44" y="60" width="152" height="40" rx="2" fill="#FEF3C7" stroke="#E5D5B5" strokeWidth="1" />
      <polygon points="38,60 120,44 202,60" fill="#B91C1C" />
      <rect x="54" y="68" width="12" height="14" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="72" y="68" width="12" height="14" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="54" y="86" width="12" height="10" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="72" y="86" width="12" height="10" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="156" y="68" width="12" height="14" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="174" y="68" width="12" height="14" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="156" y="86" width="12" height="10" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="174" y="86" width="12" height="10" rx="1.5" fill="#BAE6FD" stroke="#D97706" strokeWidth="0.8" />
      <rect x="96" y="36" width="48" height="64" fill="#FFFBEB" stroke="#E5D5B5" strokeWidth="1" />
      <polygon points="91,38 120,18 149,38" fill="#991B1B" />
      <line x1="120" y1="6" x2="120" y2="19" stroke="#78350F" strokeWidth="1.8" />
      <path d="M120 6L134 10L120 14Z" fill="#DC2626" />
      <circle cx="120" cy="48" r="9.5" fill="#FFFFFF" stroke="#991B1B" strokeWidth="1.6" />
      <line x1="120" y1="48" x2="120" y2="43" stroke="#1F2937" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="120" y1="48" x2="124" y2="50" stroke="#1F2937" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M111 100V80C111 75 129 75 129 80V100H111Z" fill="#92400E" />
      <line x1="120" y1="77" x2="120" y2="100" stroke="#78350F" strokeWidth="1" />
      <rect x="27" y="82" width="4" height="18" fill="#78350F" />
      <circle cx="29" cy="76" r="12" fill="#22C55E" />
      <circle cx="23" cy="80" r="8" fill="#16A34A" />
      <circle cx="36" cy="81" r="8" fill="#4ADE80" />
      <rect x="208" y="82" width="4" height="18" fill="#78350F" />
      <circle cx="210" cy="76" r="12" fill="#22C55E" />
      <circle cx="203" cy="80" r="8" fill="#16A34A" />
      <circle cx="217" cy="81" r="8" fill="#4ADE80" />
    </svg>
  );
}

export function AchievementMedalGraphic({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 36L16 58L25 53L30 59L32 38" fill="#DC2626" />
      <path d="M42 36L48 58L39 53L34 59L32 38" fill="#B91C1C" />
      <circle cx="32" cy="25" r="17" fill="#FBBF24" stroke="#D97706" strokeWidth="2.5" />
      <circle cx="32" cy="25" r="13" fill="#FDE68A" />
      <path
        d="M32 15.5L34.9 21.4L41.4 22.3L36.7 26.9L37.8 33.4L32 30.3L26.2 33.4L27.3 26.9L22.6 22.3L29.1 21.4L32 15.5Z"
        fill="#D97706"
      />
    </svg>
  );
}
