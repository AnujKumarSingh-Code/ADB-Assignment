/**
 * TodoForm componnt
 * 
 * A form component for creating new todo items.
 * it habdles form state, validation and submission.
 */

import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import './TodoForm.css';

/**
 * todoform - Form for adding new todos
 * 
 * @param {Object} props - Component props
 * @param {Function} props.onSubmit - Callback when form is submitted
 * @param {boolean} props.isSubmitting - Whether form is currently submitting
 */
function TodoForm({ onSubmit, isSubmitting }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [validationError, setValidationError] = useState('');

  /**
   * Validate form input
   * @returns {boolean} - Whether input is valid
   */
  const validateInput = useCallback(() => {
    if (!title.trim()) {
      setValidationError('Please enter a todo title');
      return false;
    }
    if (title.trim().length > 200) {
      setValidationError('Title must be 200 characters or less');
      return false;
    }
    setValidationError('');
    return true;
  }, [title]);

  /**
   * Handle form submission
   * @param {Event} event - Form submit event
   */
  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    
    if (!validateInput()) {
      return;
    }

    const todoData = {
      title: title.trim(),
      description: description.trim(),
    };

    const success = await onSubmit(todoData);
    
    if (success) {
      setTitle('');
      setDescription('');
      setValidationError('');
    }
  }, [title, description, validateInput, onSubmit]);

  const handleTitleChange = useCallback((event) => {
    setTitle(event.target.value);
    if (validationError) {
      setValidationError('');
    }
  }, [validationError]);

  const handleDescriptionChange = useCallback((event) => {
    setDescription(event.target.value);
  }, []);

  return (
    <div className="todo-form-container">
      <h2 className="todo-form-title">Create a Todo</h2>
      
      <form className="todo-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="todo-title" className="form-label">
            Title <span className="required">*</span>
          </label>
          <input
            id="todo-title"
            type="text"
            className={`form-input ${validationError ? 'input-error' : ''}`}
            placeholder="Enter todo title..."
            value={title}
            onChange={handleTitleChange}
            disabled={isSubmitting}
            maxLength={200}
            aria-required="true"
            aria-invalid={!!validationError}
            aria-describedby={validationError ? 'title-error' : undefined}
          />
          {validationError && (
            <span id="title-error" className="error-message" role="alert">
              {validationError}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="todo-description" className="form-label">
            Description
          </label>
          <textarea
            id="todo-description"
            className="form-textarea"
            placeholder="Enter description (optional)..."
            value={description}
            onChange={handleDescriptionChange}
            disabled={isSubmitting}
            rows={3}
            maxLength={1000}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="submit-button"
            disabled={isSubmitting || !title.trim()}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" aria-hidden="true"></span>
                Adding...
              </>
            ) : (
              'Add Todo'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

TodoForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
};

TodoForm.defaultProps = {
  isSubmitting: false,
};

export default TodoForm;
