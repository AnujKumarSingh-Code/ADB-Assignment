/**
 * TodoList Component
 * 
 * Displays a list of todo items with loading and empty states.
 */

import React from 'react';
import PropTypes from 'prop-types';
import TodoItem from './TodoItem';
import './TodoList.css';

/**
 * load skeleton component
 */
function LoadingSkeleton() {
  return (
    <div className="todo-loading">
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton-item">
          <div className="skeleton-checkbox"></div>
          <div className="skeleton-content">
            <div className="skeleton-title"></div>
            <div className="skeleton-description"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Empty state Component
 */
function EmptyState() {
  return (
    <div className="todo-empty">
      <svg viewBox="0 0 24 24" className="empty-icon">
        <path
          fill="currentColor"
          d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"
        />
      </svg>
      <h3 className="empty-title">No todos yet</h3>
      <p className="empty-message">
        Create your first todo using the form above!
      </p>
    </div>
  );
}

/**
 * TodoList - display list of todos
 * 
 * @param {Object} props - Component props
 * @param {Array} props.todos - Array of todo items
 * @param {boolean} props.loading - Whether todos are loading
 * @param {Function} props.onToggleComplete - Callback to toggle todo completion
 * @param {Function} props.onDelete - Callback to delete a todo
 * 
 * 
 * 
 */
function TodoList({ todos, loading, onToggleComplete, onDelete }) {
  if (loading) {
    return (
      <div className="todo-list-container">
        <h2 className="todo-list-title">Your Todos</h2>
        <LoadingSkeleton />
      </div>
    );
  }

  if (!todos || todos.length === 0) {
    return (
      <div className="todo-list-container">
        <h2 className="todo-list-title">Your Todos</h2>
        <EmptyState />
      </div>
    );
  }

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;

  return (
    <div className="todo-list-container">
      <div className="todo-list-header">
        <h2 className="todo-list-title">Your Todos</h2>
        <span className="todo-count">
          {completedCount} of {totalCount} completed
        </span>
      </div>

      <ul className="todo-list" role="list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggleComplete={onToggleComplete}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  );
}

TodoList.propTypes = {
  todos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      description: PropTypes.string,
      completed: PropTypes.bool,
      created_at: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
  onToggleComplete: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
};

TodoList.defaultProps = {
  todos: [],
  loading: false,
};

export default TodoList;
