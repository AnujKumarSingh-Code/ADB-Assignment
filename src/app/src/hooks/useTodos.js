/**
 * useTodos my custom hooks
 * 
 * This hook provides state management and operations for todo items.
 * It handles loading, error states and all CRUD operations.
 */

import { useState, useEffect, useCallback } from 'react';
import todoService from '../services/api';


/**
 * Custom hook for managing todos
 * 
 * @returns {Object} - Todo state and operations
 */
function useTodos() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await todoService.getAll();
      setTodos(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch todos');
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);




  /**
   * Create a new todo
   * @param {Object} todoData - Todo data { title, description? }
   * @returns {Promise<boolean>} - Success status
   */
  const addTodo = useCallback(async (todoData) => {
    try {
      setIsSubmitting(true);
      setError(null);
      const newTodo = await todoService.create(todoData);
      
      // Optimistically add to the list (at the beginning since newest first)
      setTodos((prevTodos) => [newTodo, ...prevTodos]);
      
      return true;
    } catch (err) {
      setError(err.message || 'Failed to create todo');
      console.error('Error creating todo:', err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);




  /**
   * Update an existing todo
   * @param {string} id - Todo ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<boolean>} - Success status
   */
  const updateTodo = useCallback(async (id, updates) => {
    try {
      setError(null);
      const updatedTodo = await todoService.update(id, updates);
      
      // Update the todo in the list
      setTodos((prevTodos) =>
        prevTodos.map((todo) =>
          todo.id === id ? updatedTodo : todo
        )
      );
      
      return true;
    } catch (err) {
      setError(err.message || 'Failed to update todo');
      console.error('Error updating todo:', err);
      return false;
    }
  }, []);




  /**
   * Delete a todo
   * @param {string} id - Todo ID
   * @returns {Promise<boolean>} - Success status
   */
  const deleteTodo = useCallback(async (id) => {
    try {
      setError(null);
      await todoService.delete(id);
      
      // Remove from the list
      setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
      
      return true;
    } catch (err) {
      setError(err.message || 'Failed to delete todo');
      console.error('Error deleting todo:', err);
      return false;
    }
  }, []);




  /**
   * Toggle todo completion status
   * @param {string} id - Todo ID
   * @param {boolean} completed - New completion status
   * @returns {Promise<boolean>} - Success status
   */
  const toggleComplete = useCallback(async (id, completed) => {
    return updateTodo(id, { completed });
  }, [updateTodo]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Fetch todos on mount
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  return {
    todos,
    loading,
    error,
    isSubmitting,
    fetchTodos,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    clearError,
  };
}

export default useTodos;
