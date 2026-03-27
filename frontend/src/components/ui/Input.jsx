import React from 'react';
import './Input.css';

export const Input = React.forwardRef(({
  label,
  error,
  icon: Icon,
  className = '',
  fullWidth = true,
  id,
  ...props
}, ref) => {
  const inputId = id || React.useId();

  return (
    <div className={`input-wrapper ${fullWidth ? 'input-full' : ''} ${className}`}>
      {label && <label htmlFor={inputId} className="input-label">{label}</label>}
      <div className={`input-container ${error ? 'input-error' : ''}`}>
        {Icon && <Icon className="input-icon" size={18} />}
        <input
          ref={ref}
          id={inputId}
          className={`input-field ${Icon ? 'input-with-icon' : ''}`}
          {...props}
        />
      </div>
      {error && <span className="input-error-msg">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
