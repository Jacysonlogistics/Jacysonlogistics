import { useEffect, useState } from 'react';
import { Car } from 'lucide-react';

interface VehicleImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function VehicleImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Jacyson Auto',
}: VehicleImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#18181D] via-[#0F0F12] to-[#231D0E] text-[#D4AF37] ${className}`}
      >
        <Car className="h-10 w-10 mb-2 opacity-80" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-white/80 px-4 text-center">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
