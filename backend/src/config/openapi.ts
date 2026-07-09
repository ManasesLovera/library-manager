export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Library Manager API",
    version: "0.1.0",
    description: "Minimal API for a library management system with Reader and Librarian roles.",
  },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: {
              code: { type: "string" },
              message: { type: "string" },
              details: {},
            },
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          role: { type: "string", enum: ["READER", "LIBRARIAN"] },
        },
      },
      AuthResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          user: { $ref: "#/components/schemas/User" },
        },
      },
      Book: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          author: { type: "string" },
          isbn: { type: "string" },
          description: { type: "string", nullable: true },
          publishedYear: { type: "integer", nullable: true },
        },
      },
      BookInput: {
        type: "object",
        required: ["title", "author", "isbn"],
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          author: { type: "string" },
          isbn: { type: "string" },
          description: { type: "string" },
          publishedYear: { type: "integer" },
        },
      },
      Copy: {
        type: "object",
        properties: {
          id: { type: "string" },
          bookId: { type: "string" },
          status: {
            type: "string",
            enum: ["AVAILABLE", "LOANED", "RESERVED", "LOST", "MAINTENANCE"],
          },
        },
      },
      Loan: {
        type: "object",
        properties: {
          id: { type: "string" },
          copyId: { type: "string" },
          userId: { type: "string" },
          loanedAt: { type: "string", format: "date-time" },
          dueAt: { type: "string", format: "date-time" },
          returnedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      Reservation: {
        type: "object",
        properties: {
          id: { type: "string" },
          bookId: { type: "string" },
          userId: { type: "string" },
          status: {
            type: "string",
            enum: ["PENDING", "FULFILLED", "CANCELLED", "EXPIRED"],
          },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        summary: "Liveness check",
        tags: ["Health"],
        responses: { "200": { description: "API is up" } },
      },
    },
    "/auth/register": {
      post: {
        summary: "Register a new reader account",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string" },
                  password: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Account created",
            content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } },
          },
          "409": { description: "Email already in use" },
        },
      },
    },
    "/auth/login": {
      post: {
        summary: "Login and receive a JWT",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login successful",
            content: { "application/json": { schema: { $ref: "#/components/schemas/AuthResponse" } } },
          },
          "401": { description: "Invalid credentials" },
        },
      },
    },
    "/auth/me": {
      get: {
        summary: "Get the current authenticated user",
        tags: ["Auth"],
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Current user",
            content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } },
          },
        },
      },
    },
    "/books": {
      get: {
        summary: "List books",
        tags: ["Books"],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
          { name: "search", in: "query", schema: { type: "string" } },
        ],
        responses: { "200": { description: "Paginated list of books" } },
      },
      post: {
        summary: "Create a book (librarian only)",
        tags: ["Books"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/BookInput" } } },
        },
        responses: { "201": { description: "Book created" }, "403": { description: "Forbidden" } },
      },
    },
    "/books/{id}": {
      get: {
        summary: "Get a book by id, including copy availability",
        tags: ["Books"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Book detail" }, "404": { description: "Not found" } },
      },
      patch: {
        summary: "Update a book (librarian only)",
        tags: ["Books"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Book updated" } },
      },
      delete: {
        summary: "Delete a book (librarian only, must have no copies)",
        tags: ["Books"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "204": { description: "Deleted" }, "409": { description: "Book still has copies" } },
      },
    },
    "/books/{bookId}/copies": {
      get: {
        summary: "List copies for a book",
        tags: ["Copies"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "bookId", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "List of copies" } },
      },
      post: {
        summary: "Add a copy to a book (librarian only)",
        tags: ["Copies"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "bookId", in: "path", required: true, schema: { type: "string" } }],
        responses: { "201": { description: "Copy created" } },
      },
    },
    "/copies/{id}": {
      patch: {
        summary: "Update copy status (librarian only)",
        tags: ["Copies"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Copy updated" } },
      },
      delete: {
        summary: "Delete a copy (librarian only, no active loan)",
        tags: ["Copies"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "204": { description: "Deleted" } },
      },
    },
    "/loans": {
      get: {
        summary: "List loans (librarian: all, reader: own)",
        tags: ["Loans"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Paginated list of loans" } },
      },
      post: {
        summary: "Check out a copy to a reader (librarian only)",
        tags: ["Loans"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["copyId", "userId"],
                properties: { copyId: { type: "string" }, userId: { type: "string" } },
              },
            },
          },
        },
        responses: { "201": { description: "Loan created" } },
      },
    },
    "/loans/{id}/return": {
      patch: {
        summary: "Return a loaned copy (librarian only)",
        tags: ["Loans"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Loan returned" } },
      },
    },
    "/reservations": {
      get: {
        summary: "List reservations (librarian: all, reader: own)",
        tags: ["Reservations"],
        security: [{ bearerAuth: [] }],
        responses: { "200": { description: "Paginated list of reservations" } },
      },
      post: {
        summary: "Create a reservation on a book (reader only)",
        tags: ["Reservations"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["bookId"],
                properties: { bookId: { type: "string" } },
              },
            },
          },
        },
        responses: { "201": { description: "Reservation created" } },
      },
    },
    "/reservations/{id}": {
      delete: {
        summary: "Cancel a reservation (owner or librarian)",
        tags: ["Reservations"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Reservation cancelled" } },
      },
    },
  },
};
