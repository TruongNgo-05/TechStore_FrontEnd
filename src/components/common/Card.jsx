import React from 'react';

export function Card({ children, interactive = false, className = '', style = {}, ...rest }) {
  return (
    <div
      className={`card ${interactive ? 'card-interactive' : ''} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}
