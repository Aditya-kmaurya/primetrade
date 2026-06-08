const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Management System API',
      version: '1.0.0',
      description:
        'Comprehensive API documentation for the Task Management System with JWT Authentication and Role-Based Access Control (RBAC). Built as a backend/full-stack internship assignment.',
      contact: {
        name: 'Developer Support',
        email: 'student.dev@nit.edu',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '60c72b2f9b1d8a0015d8f6d1' },
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', example: 'jane@example.com' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            createdAt: { type: 'string', format: 'date-time', example: '2026-06-08T10:00:00.000Z' },
          },
        },
        Task: {
          type: 'object',
          required: ['title'],
          properties: {
            id: { type: 'string', example: '60c72b2f9b1d8a0015d8f6d5' },
            title: { type: 'string', example: 'Implement Swagger UI' },
            description: { type: 'string', example: 'Add Swagger documentation endpoints' },
            status: { type: 'string', enum: ['pending', 'in-progress', 'completed'], example: 'in-progress' },
            createdBy: { type: 'string', example: '60c72b2f9b1d8a0015d8f6d1' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    paths: {
      '/api/v1/auth/register': {
        post: {
          summary: 'Register a new user',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string', example: 'Jane Doe' },
                    email: { type: 'string', example: 'jane@example.com' },
                    password: { type: 'string', example: 'password123' },
                    role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'User registered successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      message: { type: 'string', example: 'Registration successful' },
                      token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsIn...' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad Request / Email already exists' },
          },
        },
      },
      '/api/v1/auth/login': {
        post: {
          summary: 'Log in an existing user',
          tags: ['Authentication'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', example: 'jane@example.com' },
                    password: { type: 'string', example: 'password123' },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'User logged in successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      message: { type: 'string', example: 'Login successful' },
                      token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsIn...' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized / Invalid credentials' },
          },
        },
      },
      '/api/v1/tasks': {
        post: {
          summary: 'Create a new task',
          tags: ['Tasks'],
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['title'],
                  properties: {
                    title: { type: 'string', example: 'Buy groceries' },
                    description: { type: 'string', example: 'Milk, Eggs, Bread' },
                    status: { type: 'string', enum: ['pending', 'in-progress', 'completed'], example: 'pending' },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: 'Task created successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      data: {
                        type: 'object',
                        properties: {
                          task: { $ref: '#/components/schemas/Task' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad Request / Validation errors' },
            401: { description: 'Unauthorized' },
          },
        },
        get: {
          summary: 'Get list of tasks',
          description: 'Regular users retrieve only their own tasks. Admins retrieve all tasks. Supports search and pagination.',
          tags: ['Tasks'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search tasks by title' },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['pending', 'in-progress', 'completed'] }, description: 'Filter tasks by status' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number for pagination' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 }, description: 'Number of items per page' },
          ],
          responses: {
            200: {
              description: 'List of tasks retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      pagination: {
                        type: 'object',
                        properties: {
                          total: { type: 'integer', example: 25 },
                          page: { type: 'integer', example: 1 },
                          limit: { type: 'integer', example: 10 },
                          pages: { type: 'integer', example: 3 },
                        },
                      },
                      results: { type: 'integer', example: 10 },
                      data: {
                        type: 'object',
                        properties: {
                          tasks: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
          },
        },
      },
      '/api/v1/tasks/{id}': {
        get: {
          summary: 'Get task by ID',
          tags: ['Tasks'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Task ID' },
          ],
          responses: {
            200: {
              description: 'Task details retrieved',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      data: {
                        type: 'object',
                        properties: {
                          task: { $ref: '#/components/schemas/Task' },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden / Not your task' },
            404: { description: 'Task not found' },
          },
        },
        put: {
          summary: 'Update task',
          tags: ['Tasks'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Task ID' },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    title: { type: 'string', example: 'Clean room' },
                    description: { type: 'string', example: 'Sweep and dust' },
                    status: { type: 'string', enum: ['pending', 'in-progress', 'completed'] },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'Task updated successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      data: {
                        type: 'object',
                        properties: {
                          task: { $ref: '#/components/schemas/Task' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad Request' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'Task not found' },
          },
        },
        delete: {
          summary: 'Delete task',
          tags: ['Tasks'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'Task ID' },
          ],
          responses: {
            200: {
              description: 'Task deleted successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      message: { type: 'string', example: 'Task deleted successfully' },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'Task not found' },
          },
        },
      },
      '/api/v1/admin/users': {
        get: {
          summary: 'Get all users',
          tags: ['Admin operations'],
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'List of all users',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      results: { type: 'integer', example: 5 },
                      data: {
                        type: 'object',
                        properties: {
                          users: { type: 'array', items: { $ref: '#/components/schemas/User' } },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden / Admin only' },
          },
        },
      },
      '/api/v1/admin/users/{id}/role': {
        put: {
          summary: 'Update user role',
          tags: ['Admin operations'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'User ID' },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['role'],
                  properties: {
                    role: { type: 'string', enum: ['user', 'admin'], example: 'admin' },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: 'User role updated successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      message: { type: 'string', example: 'User role updated to admin successfully' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad Request' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'User not found' },
          },
        },
      },
      '/api/v1/admin/users/{id}': {
        delete: {
          summary: 'Delete user and cascading delete their tasks',
          tags: ['Admin operations'],
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: 'User ID' },
          ],
          responses: {
            200: {
              description: 'User deleted successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'success' },
                      message: { type: 'string', example: 'User and all associated tasks deleted successfully' },
                    },
                  },
                },
              },
            },
            400: { description: 'Bad Request (e.g. self-deletion)' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'User not found' },
          },
        },
      },
    },
  },
  apis: [],
};

const specs = swaggerJsdoc(options);
module.exports = specs;
