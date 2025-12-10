"""
Todo API Views Module

This module provides RESTful API endpoints for managing todo items.
All data is persisted in mongodb.


Writing the API req and res also so that for others can also understand it easily.
Development is colaboration not doing task - what I have learned from all my internships
"""

import os
import logging
from typing import Dict, Any, List
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, PyMongoError

logger = logging.getLogger(__name__)

# MongoDB Configuration - my local configurations
MONGO_HOST = os.environ.get("MONGO_HOST", "mongo")
MONGO_PORT = os.environ.get("MONGO_PORT", "27017")
MONGO_URI = f'mongodb://{MONGO_HOST}:{MONGO_PORT}'
DATABASE_NAME = 'test_db'
COLLECTION_NAME = 'todos'


class MongoDBConnection:
    """
    Singleton class to manage MongoDB connection - in my knowldge it is good practice but ready to learn better
    Provides a reusable database connection instance.
    """
    _instance = None
    _client = None
    _db = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            try:
                cls._client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
                # Testing connection
                cls._client.admin.command('ping')
                cls._db = cls._client[DATABASE_NAME]
                logger.info(f"Successfully connected to MongoDB at {MONGO_URI}")
            except ConnectionFailure as e:
                logger.error(f"Failed to connect to MongoDB: {e}")
                raise
        return cls._instance

    @property
    def db(self):
        return self._db

    @property
    def todos_collection(self):
        return self._db[COLLECTION_NAME]


def get_db_connection():
    """Factory function to get MongoDB connection - I learned from factory pattern from LLD"""
    return MongoDBConnection()


def serialize_todo(todo: Dict[str, Any]) -> Dict[str, Any]:
    """
    Serialize a mongodb document to a JSON serialzable format.
    
    Args:
        todo: mongodb document containing todo data
        
    Returns:
        dictionary with serialized todo data
    """
    if todo is None:
        return None
    
    return {
        'id': str(todo.get('_id', '')),
        'title': todo.get('title', ''),
        'description': todo.get('description', ''),
        'completed': todo.get('completed', False),
        'created_at': todo.get('created_at', ''),
    }


def validate_todo_data(data: Dict[str, Any]) -> tuple:
    """
    Validate incoming todo data.
    
    Args:
        data: Request data to validate
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not data:
        return False, "Request body is empty"
    
    title = data.get('title', '').strip()
    if not title:
        return False, "Title is required and cannot be empty"
    
    if len(title) > 200:
        return False, "Title must be 200 characters or less"
    
    description = data.get('description', '')
    if len(description) > 1000:
        return False, "Description must be 1000 characters or less"
    
    return True, ""


class TodoListView(APIView):
    """
    API View for handling todo list operations.
    
    Endpoints:
        GET /todos/ - get/retrive all todos
        POST /todos/ - Create a new todo
    """

    def get(self, request):
        """
        Retrieve all todo items from the database.
        
        Returns:
            Response with list of todos and status 200 on success,
            or error message with appropriate status code on failure.
        """
        try:
            db_conn = get_db_connection()
            collection = db_conn.todos_collection
            
            # Fetch all todos, sorted by creation time (newest first)
            cursor = collection.find().sort('created_at', -1)
            todos = [serialize_todo(todo) for todo in cursor]
            
            return Response({
                'success': True,
                'data': todos,
                'count': len(todos)
            }, status=status.HTTP_200_OK)
            
        except ConnectionFailure as e:
            logger.error(f"Database connection error: {e}")
            return Response({
                'success': False,
                'error': 'Database connection failed. Please try again later.'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
        except PyMongoError as e:
            logger.error(f"Database error: {e}")
            return Response({
                'success': False,
                'error': 'An error occurred while fetching todos.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
        except Exception as e:
            logger.error(f"Unexpected error in GET /todos: {e}")
            return Response({
                'success': False,
                'error': 'An unexpected error occurred.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request):
        """
        Create a new todo item.
        
        Expected request body:
            {
                "title": "string (required)",
                "description": "string (optional)",
                "completed": boolean (optional, default: false)
            }
        
        Returns:
            Response with created todo and status 201 on success,
            or error message with appropriate status code on failure.
        """
        try:
            data = request.data
            
            # Validate input
            is_valid, error_message = validate_todo_data(data)
            if not is_valid:
                return Response({
                    'success': False,
                    'error': error_message
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Prepare todo document
            todo_document = {
                'title': data.get('title', '').strip(),
                'description': data.get('description', '').strip(),
                'completed': bool(data.get('completed', False)),
                'created_at': datetime.utcnow().isoformat(),
            }
            
            db_conn = get_db_connection()
            collection = db_conn.todos_collection
            
            # push the document
            result = collection.insert_one(todo_document)
            
            if result.inserted_id:
                # Fetch the created document to return it
                created_todo = collection.find_one({'_id': result.inserted_id})
                
                return Response({
                    'success': True,
                    'message': 'Todo created successfully',
                    'data': serialize_todo(created_todo)
                }, status=status.HTTP_201_CREATED)
            else:
                return Response({
                    'success': False,
                    'error': 'Failed to create todo.'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
                
        except ConnectionFailure as e:
            logger.error(f"Database connection error: {e}")
            return Response({
                'success': False,
                'error': 'Database connection failed. Please try again later.'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
        except PyMongoError as e:
            logger.error(f"Database error: {e}")
            return Response({
                'success': False,
                'error': 'An error occurred while creating the todo.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
        except Exception as e:
            logger.error(f"Unexpected error in POST /todos: {e}")
            return Response({
                'success': False,
                'error': 'An unexpected error occurred.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class TodoDetailView(APIView):
    """
    API View for handling individual todo operations.
    
    Endpoints:
        GET /todos/<id>/ - get a paticular todo
        PUT /todos/<id>/ - update a paticular todo
        DELETE /todos/<id>/ - delete a paticular todo
    """

    def get(self, request, todo_id):
        """Retrieve a specific todo item by ID."""
        try:
            db_conn = get_db_connection()
            collection = db_conn.todos_collection
            
            try:
                object_id = ObjectId(todo_id)
            except InvalidId:
                return Response({
                    'success': False,
                    'error': 'Invalid todo ID format.'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            todo = collection.find_one({'_id': object_id})
            
            if todo is None:
                return Response({
                    'success': False,
                    'error': 'Todo not found.'
                }, status=status.HTTP_404_NOT_FOUND)
            
            return Response({
                'success': True,
                'data': serialize_todo(todo)
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error fetching todo {todo_id}: {e}")
            return Response({
                'success': False,
                'error': 'An error occurred.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def put(self, request, todo_id):
        """Update a specific todo item."""
        try:
            db_conn = get_db_connection()
            collection = db_conn.todos_collection
            
            try:
                object_id = ObjectId(todo_id)
            except InvalidId:
                return Response({
                    'success': False,
                    'error': 'Invalid todo ID format.'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            data = request.data
            update_fields = {}
            
            if 'title' in data:
                title = data['title'].strip()
                if not title:
                    return Response({
                        'success': False,
                        'error': 'Title cannot be empty.'
                    }, status=status.HTTP_400_BAD_REQUEST)
                update_fields['title'] = title
                
            if 'description' in data:
                update_fields['description'] = data['description'].strip()
                
            if 'completed' in data:
                update_fields['completed'] = bool(data['completed'])
            
            if not update_fields:
                return Response({
                    'success': False,
                    'error': 'No valid fields to update.'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            result = collection.update_one(
                {'_id': object_id},
                {'$set': update_fields}
            )
            
            if result.matched_count == 0:
                return Response({
                    'success': False,
                    'error': 'Todo not found.'
                }, status=status.HTTP_404_NOT_FOUND)
            
            updated_todo = collection.find_one({'_id': object_id})
            
            return Response({
                'success': True,
                'message': 'Todo updated successfully',
                'data': serialize_todo(updated_todo)
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error updating todo {todo_id}: {e}")
            return Response({
                'success': False,
                'error': 'An error occurred.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def delete(self, request, todo_id):
        """delete a specific todo item."""
        try:
            db_conn = get_db_connection()
            collection = db_conn.todos_collection
            
            try:
                object_id = ObjectId(todo_id)
            except InvalidId:
                return Response({
                    'success': False,
                    'error': 'Invalid todo ID format.'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            result = collection.delete_one({'_id': object_id})
            
            if result.deleted_count == 0:
                return Response({
                    'success': False,
                    'error': 'Todo not found.'
                }, status=status.HTTP_404_NOT_FOUND)
            
            return Response({
                'success': True,
                'message': 'Todo deleted successfully'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error deleting todo {todo_id}: {e}")
            return Response({
                'success': False,
                'error': 'An error occurred.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

