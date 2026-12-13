import React from 'react';
import { Color, PieceType } from '../../games/chess/engine';

interface ChessPieceSvgProps {
  color: Color;
  type: PieceType;
  size?: number;
}

export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({ color, type, size = 30 }) => {
  const fill = color === 'w' ? '#FFF5E0' : '#141924';
  const stroke = color === 'w' ? '#191E2A' : '#8E9BB8';
  const accent = color === 'w' ? '#FF9F43' : '#2CE5C5';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none select-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]"
    >
      {type === 'p' && (
        <>
          <circle cx="18" cy="11" r="4.4" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <path
            d="M14.5 16.5C14.5 15.4 16 14.8 18 14.8C20 14.8 21.5 15.4 21.5 16.5L23 26.5H13L14.5 16.5Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="11" y="26.5" width="14" height="3.5" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <circle cx="18" cy="11" r="1.3" fill={accent} />
        </>
      )}

      {type === 'r' && (
        <>
          <path
            d="M10.5 8H13.5V10.5H16.5V8H19.5V10.5H22.5V8H25.5V13.5L23.5 15.5V26H12.5V15.5L10.5 13.5V8Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="10" y="26" width="16" height="4" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <rect x="13.5" y="13.5" width="9" height="2" rx="1" fill={accent} />
        </>
      )}

      {type === 'n' && (
        <>
          <path
            d="M12.5 26L14 19.5L10.5 17.5L11.5 13.5L15.5 9.5L17 7.5L21 9.5C24.2 11.2 26 14.8 25.5 19.5L24.5 26H12.5Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="10" y="26" width="16" height="4" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
          <circle cx="16.5" cy="13" r="1.4" fill={accent} />
        </>
      )}

      {type === 'b' && (
        <>
          <circle cx="18" cy="7.5" r="2.2" fill={accent} stroke={stroke} strokeWidth="1.5" />
          <path
            d="M18 10C13.5 13 12.5 18 14 23L12.5 26H23.5L22 23C23.5 18 22.5 13 18 10Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M16 15.5L20 19.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="10.5" y="26" width="15" height="4" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
        </>
      )}

      {type === 'q' && (
        <>
          <circle cx="8.5" cy="10.5" r="1.9" fill={accent} />
          <circle cx="13" cy="8" r="1.9" fill={accent} />
          <circle cx="18" cy="7" r="2.1" fill={accent} />
          <circle cx="23" cy="8" r="1.9" fill={accent} />
          <circle cx="27.5" cy="10.5" r="1.9" fill={accent} />
          <path
            d="M9.5 12.5L13 24H23L26.5 12.5L22 17.5L18 10.5L14 17.5L9.5 12.5Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="10.5" y="24" width="15" height="2.6" rx="1" fill={accent} stroke={stroke} strokeWidth="1.3" />
          <rect x="10" y="26.5" width="16" height="3.5" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
        </>
      )}

      {type === 'k' && (
        <>
          <path d="M18 5.5V10.5M15.5 8H20.5" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M12 14.5C12 11.8 14.8 11 18 12.5C21.2 11 24 11.8 24 14.5C24 18 22.5 22 22.5 26H13.5C13.5 22 12 18 12 14.5Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect x="12.5" y="22.8" width="11" height="2.2" rx="1" fill={accent} />
          <rect x="10" y="26" width="16" height="4" rx="1.5" fill={fill} stroke={stroke} strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
};
