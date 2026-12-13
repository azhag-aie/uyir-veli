import React from 'react';

export interface BrandLogoProps {
  className?: string;
  decorative?: boolean;
  label?: string;
  /** Retained for API compatibility with Header and PrintReport callers. */
  compact?: boolean;
  /** Retained for API compatibility with PrintReport callers. */
  monochrome?: boolean;
}

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-10 h-10',
  decorative = false,
  label = 'உயிர் வேலி (Uyir Veli)',
}) => {
  return (
    <img
      src={`${basePath}/icon.svg`}
      alt={decorative ? '' : label}
      width={500}
      height={460}
      decoding="async"
      aria-hidden={decorative || undefined}
      className={className}
    />
  );
};
