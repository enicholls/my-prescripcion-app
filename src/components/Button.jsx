import React from 'react';
import './Button.css';

/**
 * Reusable Button component
 * @param {string} children - Button text/content
 * @param {string} type - Button type (button, submit, reset)
 * @param {string} variant - Button variant (primary, secondary, outline)
 * @param {boolean} disabled - Whether button is disabled
 * @param {boolean} loading - Whether to show loading state
 * @param {function} onClick - Click handler
 * @param {string} fullWidth - Whether button takes full width
 */
const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  onClick,
  fullWidth = false
}) => {
  const buttonClass = `button button-${variant} ${fullWidth ? 'button-full' : ''}`;
  
  return (
    <button
      type={type}
      className={buttonClass}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <span className="button-loader">
          <span className="spinner"></span>
          Procesando...
        </span>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
