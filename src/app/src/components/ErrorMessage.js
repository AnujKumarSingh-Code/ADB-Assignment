/**
 * ErrorMessage component
 * 
 * it basically displays error messages with an optional dismiss button.
 */

import React from 'react';
import PropTypes from 'prop-types';
import './ErrorMessage.css';

/**
 * ErrorMessage - it displays an error notification
 * 
 * @param {Object} props - Component props
 * @param {string} props.message - Error message to display
 * @param {Function} props.onDismiss - Callback to dismiss the error
 */

function ErrorMessage({ message, onDismiss }) {
  if (!message) {
    return null;
  }

  return (
    <div className="error-container" role="alert">
      <div className="error-content">
        <svg viewBox="0 0 24 24" className="error-icon">
          <path
            fill="currentColor"
            d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
          />
        </svg>
        <span className="error-text">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="error-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          <svg viewBox="0 0 24 24" className="dismiss-icon">
            <path
              fill="currentColor"
              d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

ErrorMessage.propTypes = {
  message: PropTypes.string,
  onDismiss: PropTypes.func,
};

ErrorMessage.defaultProps = {
  message: '',
  onDismiss: null,
};

export default ErrorMessage;
