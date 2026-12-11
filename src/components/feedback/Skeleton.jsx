import React from 'react';

export function Skeleton({ width = '100%', height = 20, style = {} }) {
  return <div className="skeleton" style={{ width, height, ...style }} aria-hidden="true" />;
}
