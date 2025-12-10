/**
 * TodoItem component
 * 
 * Displays a single todo item with options to toggle completion and delete.
 */

import React, { useCallback } from 'react';
import PropTypes from 'prop-types';
import './TodoItem.css';

/**
 * Format a date string to a readable format
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
function formatDate(dateString) {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

/**
 * TodoItem - Displays a single todo
 * 
 * @param {Object} props - Component props
 * @param {Object} props.todo - Todo data
 * @param {Function} props.onToggleComplete - Callback to toggle completion
 * @param {Function} props.onDelete - Callback to delete todo
 * 
 * 
 */
function TodoItem({ todo, onToggleComplete, onDelete }) {
  const { id, title, description, completed, created_at } = todo;


  const handleToggle = useCallback(() => {
    onToggleComplete(id, !completed);
  }, [id, completed, onToggleComplete]);


  const handleDelete = useCallback(() => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      onDelete(id);
    }
  }, [id, onDelete]);

  return (
    <li className={`todo-item ${completed ? 'completed' : ''}`}>
      <div className="todo-checkbox-container">
        <input
          type="checkbox"
          id={`todo-${id}`}
          className="todo-checkbox"
          checked={completed}
          onChange={handleToggle}
          aria-label={`Mark "${title}" as ${completed ? 'incomplete' : 'complete'}`}
        />
        <label htmlFor={`todo-${id}`} className="checkbox-custom" aria-hidden="true">
          {completed && (
            <svg viewBox="0 0 24 24" className="check-icon">
              <path
                fill="currentColor"
                d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"
              />
            </svg>
          )}
        </label>
      </div>

      <div className="todo-content">
        <h3 className="todo-title">{title}</h3>
        {description && (
          <p className="todo-description">{description}</p>
        )}
        {created_at && (
          <span className="todo-date">{formatDate(created_at)}</span>
        )}
      </div>

      <button
        type="button"
        className="delete-button"
        onClick={handleDelete}
        aria-label={`Delete "${title}"`}
        title="Delete todo"
      >
        <svg viewBox="0 0 24 24" className="delete-icon">
          <path
            fill="currentColor"
            d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
          />
        </svg>
      </button>
    </li>
  );
}

TodoItem.propTypes = {
  todo: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    completed: PropTypes.bool,
    created_at: PropTypes.string,
  }).isRequired,
  onToggleComplete: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default TodoItem;
