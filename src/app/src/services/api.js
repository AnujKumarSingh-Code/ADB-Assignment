/**
 * API Service Module - made it single file as it is small project else would have separated code
 * on the basis of responsibilty.
 * 
 * This module is a centralized API client for talking with the backend.
 * It handles all http requests and provides good error handling.
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

/**
 * Custom error class for api errors
 */
class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Make an http request to the api
 * 
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} - Response data
 * @throws {ApiError} - If the request fails
 */



async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.error || 'An error occurred',
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    
    throw new ApiError(
      'Network error. Please check your connection.',
      0,
      null
    );
  }
}







/**
 * Todo api Service
 * 
 * Provides methods for interacting with the Todo api endpoints.
 */


const todoService = {
  /**
   * Fetch all todos
   * @returns {Promise<Array>} - Array of todo items
   */
  async getAll() {
    const response = await apiRequest('/todos/');
    return response.data || [];
  },

  /**
   * Fetch a single todo by ID
   * @param {string} id - Todo ID
   * @returns {Promise<Object>} - Todo item
   */
  async getById(id) {
    const response = await apiRequest(`/todos/${id}/`);
    return response.data;
  },



  /**
   * Create a new todo
   * @param {Object} todoData - Todo data { title, description?, completed? }
   * @returns {Promise<Object>} - Created todo item
   */
  async create(todoData) {
    const response = await apiRequest('/todos/', {
      method: 'POST',
      body: JSON.stringify(todoData),
    });
    return response.data;
  },



  /**
   * Update an existing todo
   * @param {string} id - Todo ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} - Updated todo item
   */
  async update(id, updates) {
    const response = await apiRequest(`/todos/${id}/`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.data;
  },



  /**
   * Delete a todo
   * @param {string} id - Todo ID
   * @returns {Promise<void>}
   */
  async delete(id) {
    await apiRequest(`/todos/${id}/`, {
      method: 'DELETE',
    });
  },
};



export { todoService, ApiError };
export default todoService;
