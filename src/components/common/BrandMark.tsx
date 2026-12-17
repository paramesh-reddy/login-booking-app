import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  accentColor?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md', accentColor = '#141518' }) => {
  const dims =
    size === 'sm' ? 'w-7 h-7 rounded-lg' : size === 'lg' ? 'w-11 h-11 rounded-full' : 'w-9 h-9 rounded-xl';
  const svgSize = size === 'sm' ? 14 : size === 'lg' ? 20 : 17;

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 text-white ${dims}`}
      style={{ backgroundColor: accentColor }}
      aria-hidden="true"
    >
      <svg width={svgSize} height={svgSize} viewBox="0 0 24 24" fill="none">
        <path
          d="M6 5.5C6 4.67157 6.67157 4 7.5 4H17.5C18.3284 4 19 4.67157 19 5.5C19 6.32843 18.3284 7 17.5 7H9.5V10.5H15.5C16.3284 10.5 17 11.1716 17 12C17 12.8284 16.3284 13.5 15.5 13.5H9.5V18.5C9.5 19.3284 8.82843 20 8 20H7.5C6.67157 20 6 19.3284 6 18.5V5.5Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
};
