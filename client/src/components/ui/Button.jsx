import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 outline-none focus:ring-2 focus:ring-accent-glow focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-accent-primary text-white hover:bg-accent-hover shadow-[0_0_15px_var(--accent-glow)] hover:shadow-[0_0_25px_var(--accent-glow-strong)] border border-transparent',
    secondary: 'bg-bg-tertiary text-text-primary hover:bg-bg-hover border border-border hover:border-border-hover',
    ghost: 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-bg-tertiary',
    danger: 'bg-danger text-white hover:bg-red-600 shadow-[0_0_15px_rgba(248,81,73,0.2)]',
    success: 'bg-success text-white hover:bg-green-600 shadow-[0_0_15px_rgba(63,185,80,0.2)]',
  };
  
  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-6 py-3',
    icon: 'p-2',
  };

  // Convert Tailwind-like classes to plain CSS if not using Tailwind. Since we are using standard CSS, we should map these to classes in index.css, OR better yet, just write standard CSS for this component or use inline styles for the complex variants if we don't have Tailwind. Wait, the prompt says "Use Vanilla CSS with CSS Variables". So I should just output regular CSS classes and add them to index.css, or put a scoped module. 
  // Let me just write inline styles or specific classes and update index.css later, or just include a CSS file.
  // Actually, I can use inline styles for the dynamic parts and generic class names that I will put in index.css or just put all styles in the components using style={{}}. But since the instructions say "vanilla CSS", I should just use standard classnames and I will create a `components.css` or append to `index.css`.
  // To avoid modifying index.css repeatedly, I will define a UI CSS file or just use standard CSS classes. 
  // Let's use simple class names and I will append them to index.css later.
  
  return (
    <button
      className={`btn btn-${variant} btn-${size} ${className}`}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <span className="spinner mr-2 border-2 border-white/20 border-t-white rounded-full w-4 h-4 animate-spin"></span>
      ) : null}
      {children}
    </button>
  );
};
