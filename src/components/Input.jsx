import React from 'react';
import './Input.css';

/**
 * Reusable Input component for forms
 * @param {string} label - Input label text
 * @param {string} type - Input type (text, email, password, tel)
 * @param {string} name - Input name attribute
 * @param {string} value - Input value
 * @param {function} onChange - Change handler function
 * @param {string} placeholder - Placeholder text
 * @param {string} error - Error message to display
 * @param {boolean} required - Whether field is required
 * @param {string} maxLength - Maximum character length
 */
const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  maxLength
}) => {
  return (
    <div className="input-group">
      <label htmlFor={name} className="input-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`input-field ${error ? 'input-error' : ''}`}
        required={required}
        maxLength={maxLength}
        autoComplete="off"
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  );
};

export default Input;
