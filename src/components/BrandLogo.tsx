import { COMPANY } from '../data/jacyson';

interface BrandLogoProps {
  variant?: 'header' | 'hero' | 'about' | 'footer';
  className?: string;
}

export function BrandLogo({ variant = 'header', className = '' }: BrandLogoProps) {
  if (variant === 'header') {
    return (
      <div
        className={`relative overflow-hidden rounded-md bg-white shadow-sm ring-1 ring-black/15 shrink-0 h-10 w-[132px] sm:h-11 sm:w-[148px] ${className}`}
      >
        <img
          src={COMPANY.logoPath}
          alt={COMPANY.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[22%_26%] scale-[1.22] mix-blend-multiply"
        />
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-[#D4AF37]/40 w-[230px] h-[94px] sm:w-[270px] sm:h-[110px] ${className}`}
      >
        <img
          src={COMPANY.logoPath}
          alt={COMPANY.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[22%_26%] scale-[1.22] mix-blend-multiply"
        />
      </div>
    );
  }

  if (variant === 'about') {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-[#D4AF37]/30 w-full max-w-[360px] aspect-[16/7] ${className}`}
      >
        <img
          src={COMPANY.logoPath}
          alt={COMPANY.name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[22%_26%] scale-[1.22] mix-blend-multiply"
        />
      </div>
    );
  }

  // Footer
  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-[#D4AF37]/35 w-[184px] h-[74px] ${className}`}
    >
      <img
        src={COMPANY.logoPath}
        alt={COMPANY.name}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-[22%_26%] scale-[1.22] mix-blend-multiply"
      />
    </div>
  );
}
