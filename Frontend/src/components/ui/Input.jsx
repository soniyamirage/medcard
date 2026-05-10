import React, { forwardRef } from 'react';

const Input = forwardRef(
  ({ label, error, helperText, icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-secondary-700 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {React.isValidElement(icon)
                ? React.cloneElement(icon, { className: 'w-3 h-5 text-secondary-400' })
                : icon}
            </div>
          )}
          <input
            ref={ref}
            className={`
              w-full px-4 py-2.5 rounded-lg border transition-colors
              ${icon ? 'pl-10' : ''}
              ${
                error
                  ? 'border-error-500 focus:border-error-500 focus:ring-error-500'
                  : 'border-secondary-300 focus:border-primary-500 focus:ring-primary-500'
              }
              focus:outline-none focus:ring-2 focus:ring-offset-0
              disabled:bg-secondary-50 disabled:cursor-not-allowed
              placeholder:text-secondary-400
              ${className}
            `}
            {...props}
          />
        </div>
        {error && <p className="mt-1.5 text-sm text-error-600">{error}</p>}
        {helperText && !error && (
          <p className="mt-1.5 text-sm text-secondary-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
