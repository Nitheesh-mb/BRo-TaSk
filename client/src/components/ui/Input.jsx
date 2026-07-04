import React, { forwardRef } from 'react';

export const Input = forwardRef(({ label, error, className = '', ...props }, ref) => {
  return (
    <div className={`input-group ${className}`}>
      {label && <label className="input-label">{label}</label>}
      {props.type === 'textarea' ? (
        <textarea
          ref={ref}
          className={`input-control ${error ? 'input-error' : ''}`}
          {...props}
        />
      ) : props.type === 'select' ? (
        <select
          ref={ref}
          className={`input-control ${error ? 'input-error' : ''}`}
          {...props}
        >
          {props.children}
        </select>
      ) : (
        <input
          ref={ref}
          className={`input-control ${error ? 'input-error' : ''}`}
          {...props}
        />
      )}
      {error && <span className="error-text">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
