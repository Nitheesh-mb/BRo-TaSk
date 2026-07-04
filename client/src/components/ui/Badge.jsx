import React from 'react';

export const Badge = ({ children, variant = 'secondary', className = '' }) => {
  return (
    <span className={`badge badge-${variant} ${className}`}>
      {children}
    </span>
  );
};
