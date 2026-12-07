import { useState } from 'react';
import { Layers } from 'lucide-react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function LuxuryImage({ src, alt, className = '' }: LuxuryImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1B19] via-[#141413] to-[#26231D] text-[#D4B475] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-8 h-8 opacity-60 mb-3" strokeWidth={1.25} />
        <span className="font-display text-lg tracking-wide text-[#FAF8F4]/80 max-w-xs">
          {alt}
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
    />
  );
}
