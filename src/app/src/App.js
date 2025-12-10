import './App.css';
import React from 'react';
import { TodoForm, TodoList, ErrorMessage } from './components';
import useTodos from './hooks/useTodos';

function App() {
  const {
    todos,
    loading,
    error,
    isSubmitting,
    addTodo,
    toggleComplete,
    deleteTodo,
    clearError,
  } = useTodos();

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Todo App</h1>
        <p className="app-subtitle">Stay organized and productive</p>
      </header>

      <main className="app-main">
        <ErrorMessage message={error} onDismiss={clearError} />
        
        <TodoForm 
          onSubmit={addTodo} 
          isSubmitting={isSubmitting} 
        />
        
        <TodoList
          todos={todos}
          loading={loading}
          onToggleComplete={toggleComplete}
          onDelete={deleteTodo}
        />
      </main>

      <footer className="app-footer">
        <p>Built with React & Django</p>
      </footer>
    </div>
  );
}

export default App;
