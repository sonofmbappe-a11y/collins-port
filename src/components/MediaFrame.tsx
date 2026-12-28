import React, { useEffect, useState } from 'react';
import { FileCode2 } from 'lucide-react';
import { sanitizeImageSrc } from '../utils/safeUrl';

interface MediaFrameProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  fallbackLabel,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageSrc(src);

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (!safeSrc || failed) {
    return (
      <div
        className={`relative w-full ${aspectClass} bg-[#EAE7DF] border border-[#DBD7CD] flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      >
        <FileCode2 size={24} className="text-[#4B5842] mb-3" strokeWidth={1.5} />
        <p className="text-xs font-mono text-[#52554D] max-w-[220px] leading-relaxed">
          {fallbackLabel || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${aspectClass} bg-[#EAE7DF] overflow-hidden ${className}`}>
      <img
        src={safeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
