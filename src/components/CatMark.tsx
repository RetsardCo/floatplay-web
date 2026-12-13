import React from 'react';

interface CatMarkProps {
  className?: string;
  size?: number;
}

export const CatMark: React.FC<CatMarkProps> = ({ className = '', size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 16"
    fill="none"
    aria-hidden="true"
    className={`fp-pixelated shrink-0 ${className}`}
  >
    {/* Ears */}
    <rect x="8" y="0" width="2" height="1" fill="#D96B27" />
    <rect x="14" y="0" width="2" height="1" fill="#D96B27" />
    <rect x="8" y="1" width="1" height="1" fill="#D96B27" />
    <rect x="9" y="1" width="1" height="1" fill="#FF8FAB" />
    <rect x="10" y="1" width="1" height="1" fill="#FF9F43" />
    <rect x="13" y="1" width="1" height="1" fill="#D96B27" />
    <rect x="14" y="1" width="1" height="1" fill="#FF8FAB" />
    <rect x="15" y="1" width="1" height="1" fill="#FF9F43" />
    {/* Head + stripes */}
    <rect x="8" y="2" width="8" height="4" fill="#FF9F43" />
    <rect x="7" y="3" width="10" height="3" fill="#FF9F43" />
    <rect x="8" y="3" width="2" height="1" fill="#D96B27" />
    <rect x="14" y="3" width="1" height="1" fill="#D96B27" />
    {/* Eyes + muzzle */}
    <rect x="13" y="4" width="1" height="2" fill="#FFFFFF" />
    <rect x="14" y="4" width="1" height="2" fill="#101B24" />
    <rect x="12" y="5" width="1" height="1" fill="#FFF0D6" />
    <rect x="15" y="5" width="1" height="1" fill="#FFF0D6" />
    <rect x="12" y="6" width="3" height="1" fill="#FFF0D6" />
    <rect x="15" y="6" width="1" height="1" fill="#FF8FAB" />
    {/* Tail */}
    <rect x="1" y="6" width="2" height="1" fill="#FFF0D6" />
    <rect x="1" y="7" width="1" height="1" fill="#FF9F43" />
    <rect x="1" y="8" width="1" height="1" fill="#D96B27" />
    <rect x="2" y="8" width="1" height="2" fill="#FF9F43" />
    {/* Signature Mint Scarf + Gold Bell */}
    <rect x="7" y="7" width="1" height="1" fill="#18B59B" />
    <rect x="8" y="7" width="5" height="1" fill="#2CE5C5" />
    <rect x="13" y="7" width="1" height="1" fill="#18B59B" />
    <rect x="14" y="7" width="1" height="1" fill="#2CE5C5" />
    <rect x="6" y="8" width="1" height="1" fill="#18B59B" />
    <rect x="9" y="8" width="2" height="1" fill="#2CE5C5" />
    <rect x="11" y="8" width="1" height="1" fill="#FFE066" />
    <rect x="12" y="8" width="2" height="1" fill="#2CE5C5" />
    {/* Body + belly + paws */}
    <rect x="7" y="8" width="2" height="2" fill="#FF9F43" />
    <rect x="3" y="9" width="11" height="3" fill="#FF9F43" />
    <rect x="9" y="10" width="3" height="2" fill="#FFF0D6" />
    <rect x="4" y="12" width="8" height="1" fill="#FF9F43" />
    <rect x="4" y="13" width="2" height="1" fill="#FF9F43" />
    <rect x="10" y="13" width="2" height="1" fill="#FF9F43" />
    <rect x="4" y="14" width="2" height="1" fill="#FFF0D6" />
    <rect x="10" y="14" width="2" height="1" fill="#FFF0D6" />
  </svg>
);
