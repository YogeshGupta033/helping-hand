import React from 'react';

const Button = React.forwardRef(({ 
  children, 
  onClick, 
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  fullWidth = false,
  ...props
}, ref) => {

  const baseStyles = `
    inline-flex items-center justify-center 
    font-semibold rounded-xl transition-all 
    duration-200 cursor-pointer
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variants = {
    primary: `
      bg-orange-500 text-white 
      hover:bg-orange-600 
      active:scale-95
      shadow-md hover:shadow-lg
    `,
    secondary: `
      bg-gray-100 text-gray-700 
      hover:bg-gray-200
      active:scale-95
    `,
    outline: `
      border-2 border-orange-500 
      text-orange-500 bg-transparent
      hover:bg-orange-50
      active:scale-95
    `,
    danger: `
      bg-red-500 text-white 
      hover:bg-red-600
      active:scale-95
    `,
    success: `
      bg-green-500 text-white 
      hover:bg-green-600
      active:scale-95
    `,
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-8 py-3.5 text-lg',
  };

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        ${baseStyles}
        ${variants[variant] ?? variants.default}
        ${sizes[size] ?? sizes.md}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {/* Loading Spinner */}
      {loading && (
        <svg 
          className="animate-spin -ml-1 mr-2 h-4 w-4" 
          fill="none" 
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle 
            className="opacity-25" 
            cx="12" cy="12" r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;