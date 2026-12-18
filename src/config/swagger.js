
import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "KnowledgeHub API",
      version: "1.0.0",
      description: "API documentation for the KnowledgeHub Question and Answer Platform",
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
            },
      },

        schemas: {
            RegisterRequest: {
                type: "object",
                required: ["fullName", "email", "password"],
                properties: {
                fullName: {
                    type: "string",
                    minLength: 2,
                    example: "Kokebe Aschalew",
                },
                email: {
                    type: "string",
                    format: "email",
                    example: "user@example.com",
                },
                password: {
                    type: "string",
                    minLength: 8,
                    example: "StrongPassword123",
                },
                },
            },
            LoginRequest: {
                type: "object",
                required: ["email", "password"],
                properties: {
                email: {
                    type: "string",
                    format: "email",
                    example: "user@example.com",
                },
                password: {
                    type: "string",
                    example: "StrongPassword123",
                },
                },
            },
            
            CreateQuestionRequest: {
                type: "object",
                required: ["title", "description"],
                properties: {
                    title: {
                    type: "string",
                    minLength: 10,
                    maxLength: 200,
                    example: "How does JWT authentication work?",
                    },
                    description: {
                    type: "string",
                    minLength: 20,
                    example: "I want to understand how access and refresh tokens work in an Express API.",
                    },
                },
            },
            UpdateQuestionRequest: {
                type: "object",
                minProperties: 1,
                properties: {
                    title: {
                    type: "string",
                    minLength: 10,
                    maxLength: 200,
                    example: "How does JWT authentication work?",
                    },
                    description: {
                    type: "string",
                    minLength: 20,
                    example: "Updated description explaining my question in more detail.",
                    },
                },
            },

        },

    },
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
