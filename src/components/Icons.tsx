import React from 'react';

// Line icons in the CV's style: 24px grid, 1.8 stroke, round joins.
const Line: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    className="ic"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

export const MailIcon = () => (
  <Line>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </Line>
);

export const PostIcon = () => (
  <Line>
    <path d="M6 3h9l4 4v14H6z" />
    <path d="M14.5 3v4.5H19M9.5 12.5h6M9.5 16.5h6" />
  </Line>
);

export const CodeIcon = () => (
  <Line>
    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />
  </Line>
);

export const PersonIcon = () => (
  <Line>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Line>
);

export const HomeIcon = () => (
  <Line>
    <path d="M4 11l8-7 8 7" />
    <path d="M6 9.5V20h12V9.5" />
    <path d="M10 20v-5.5h4V20" />
  </Line>
);

export const ScalesIcon = () => (
  <Line>
    <path d="M12 4v16M8 20h8M5 7h14" />
    <path d="M5 7l-2.5 6a2.7 2.7 0 0 0 5 0L5 7zM19 7l-2.5 6a2.7 2.7 0 0 0 5 0L19 7z" />
  </Line>
);

export const SunIcon = () => (
  <Line>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
  </Line>
);

export const CrescentIcon = () => (
  <Line>
    <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2z" />
  </Line>
);
