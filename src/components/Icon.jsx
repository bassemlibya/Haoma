import React from 'react';

const PATHS = {
  edu: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" /></>,
  oil: <path d="M12 3s6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3 12 3z" />,
  finance: <path d="M3 20h18M6 20v-7M11 20V6M16 20v-10" />,
  nexus: <><circle cx="12" cy="5" r="2.2" /><circle cx="5" cy="18" r="2.2" /><circle cx="19" cy="18" r="2.2" /><path d="M12 7v4M12 11l-6 5M12 11l6 5" /></>,
  industrial: <path d="M3 20V10l6 4v-4l6 4V6h6v14z" />,
  mobility: <><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  one: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 8v8" /></>
};

export function ProductIcon({ name, size = 28 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name] || PATHS.one}
    </svg>
  );
}

export const Arrow = () => <span className="arrow" aria-hidden="true">↗</span>;

export const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.5 3.5A11.8 11.8 0 0 0 12.08 0C5.55 0 .24 5.31.24 11.84c0 2.09.55 4.13 1.59 5.93L.13 24l6.38-1.67a11.8 11.8 0 0 0 5.57 1.41h.01c6.52 0 11.83-5.31 11.83-11.84 0-3.16-1.23-6.13-3.42-8.4Zm-8.42 18.2h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.22-3.78.99 1.01-3.68-.24-.38a9.82 9.82 0 1 1 8.38 4.66Zm5.38-7.36c-.29-.15-1.71-.84-1.98-.93-.27-.1-.46-.15-.66.15-.19.29-.75.93-.92 1.12-.17.2-.34.22-.63.07-.29-.15-1.2-.44-2.29-1.41-.85-.76-1.42-1.7-1.59-1.99-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.19-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.58-.9-2.17-.24-.57-.48-.49-.66-.5h-.56c-.2 0-.52.07-.8.37-.27.29-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.22 3.06.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.62.72.23 1.38.2 1.9.12.58-.09 1.71-.7 1.95-1.37.24-.68.24-1.26.17-1.38-.07-.12-.26-.19-.55-.34Z" />
  </svg>
);
