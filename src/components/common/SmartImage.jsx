import React, { useEffect, useState } from 'react';

const FALLBACK_SRC = '/images/fallback-product.svg';

export function SmartImage({ src, alt = '', className = '', style = {}, lazy = true }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SRC);

  useEffect(() => {
    setImgSrc(src || FALLBACK_SRC);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      loading={lazy ? 'lazy' : 'eager'}
      onError={() => {
        if (imgSrc !== FALLBACK_SRC) {
          setImgSrc(FALLBACK_SRC);
        }
      }}
    />
  );
}
