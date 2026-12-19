# KnowledgeHub – Question and Answer Platform API

A RESTful backend API for a collaborative Question and Answer Platform where users can ask questions, share knowledge, provide answers, comment on discussions, and vote on useful contributions.

KnowledgeHub provides secure authentication, role-based authorization, accepted answers, reputation management, email notifications, and administrative functionality.

## Live Deployment

| Resource | Link |
|---|---|
| **Live Backend API** | [KnowledgeHub API](https://knowledge-hub-api-wco5.onrender.com/) |
| **Live Swagger Documentation** | [Explore API Documentation](https://knowledge-hub-api-wco5.onrender.com/api-docs/) |
| **Render Web Service** | [Manage Backend Deployment](https://dashboard.render.com/web/srv-dcinovavcj2c73a6hjp0) |
| **Render PostgreSQL Database** | [Manage Database](https://dashboard.render.com/d/dpg-dcingq3l550s73aira20-a) |
| **GitHub Repository** | [Question-And-Answer-Platform-API](https://github.com/mastars-z/Question-And-Answer-Platform-API) |

**Note:** The database management link requires access to the Render account that owns the database. Database credentials are not included in this repository.

## Project Overview

KnowledgeHub is designed to provide a platform for knowledge sharing and community-driven discussions. Users can create questions, submit answers, interact through comments and votes, and recognize helpful answers.

The API also includes a reputation system that rewards valuable contributions and an administration module for managing platform users.

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Access and refresh token management.
- Email verification.
- Secure password hashing.
- Role-based access control.
- Logout and refresh token handling.

### Question Management
- Create, retrieve, update, and delete questions.
- Search questions.
- Pagination and sorting.
- Filter unanswered and popular questions.
- Assign and remove tags.
- Vote on questions.
- Comment on questions.

### Answer Management
- Submit answers to questions.
- Retrieve answers for individual questions.
- Update and delete answers.
- Accept an answer as the question owner.
- Vote on answers.
- Comment on answers.

### Comments and Voting
- Add comments to questions and answers.
- Retrieve discussion comments.
- Upvote and downvote questions and answers.
- Prevent duplicate votes by the same user on the same target.

### Reputation System

The reputation system rewards users based on their contributions and community feedback.

| Activity | Points |
|---|---:|
| Ask a question | +5 |
| Submit an answer | +10 |
| Receive an upvote | +2 |
| Receive a downvote | -1 |
| Receive an accepted answer | +15 |

### Email Notifications
- Registration email verification.
- Notifications to question owners when their questions receive answers.
- Notifications to answer authors when their answers are accepted.

### User Management
- Retrieve authenticated user profiles.
- Update profile information.
- Upload profile pictures.
- View account and reputation information.

### Administration
- Retrieve registered users.
- Block users.
- Unblock users.
- Delete eligible user accounts.
- Restrict administrative operations to authorized administrators.

### API Documentation
- Interactive Swagger UI.
- OpenAPI 3.0 specification.
- Documented request parameters and responses.
- JWT Bearer authentication support.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and migrations |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Nodemailer | Email notifications |
| Cloudinary | Profile image storage |
| Swagger / OpenAPI | API documentation |
| Helmet | HTTP security |
| CORS | Cross-origin resource sharing |
| Express Rate Limit | Rate limiting |
| Git and GitHub | Version control |
| Render | Backend and database hosting |

## Project Structure
```text

Question-And-Answer-Platform-API/
│
├── prisma/
│   ├── migrations/
│   │   ├── 20261213190222_init/
│   │   │   └── migration.sql
│   │   ├── 20261214091127_init/
│   │   │   └── migration.sql
│   │   ├── 20261214091528_add_comment_vote_target_constraints/
│   │   │   └── migration.sql
│   │   ├── 20261214133630_add_creation_reputation_events/
│   │   │   └── migration.sql
│   │   ├── 20261214222631_add_accepted_answer/
│   │   │   └── migration.sql
│   │   ├── 20261218081804_add_deleted_role/
│   │   │   └── migration.sql
│   │   ├── 20261218144821_add_question_deletion_cascades/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   ├── schema.prisma
│   └── seed.js
│
├── src/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── database.js
│   │   ├── email.js
│   │   ├── index.js
│   │   ├── prisma.js
│   │   └── swagger.js
│   │
│   ├── controllers/
│   │   ├── admin.controller.js
│   │   ├── answer.controller.js
│   │   ├── auth.controller.js
│   │   ├── comment.controller.js
│   │   ├── question.controller.js
│   │   ├── tag.controller.js
│   │   ├── user.controller.js
│   │   └── vote.controller.js
│   │
│   ├── generated/
│   │   └── prisma/
│   │       └── Generated Prisma Client files
│   │
│   ├── middleware/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── upload.js
│   │   └── validate.js
│   │
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── answer.routes.js
│   │   ├── auth.routes.js
│   │   ├── question.routes.js
│   │   ├── tag.routes.js
│   │   └── user.routes.js
│   │
│   ├── services/
│   │   ├── adminService.js
│   │   ├── answerService.js
│   │   ├── commentService.js
│   │   ├── notificationService.js
│   │   ├── reputationService.js
│   │   └── voteService.js
│   │
│   ├── utils/
│   │   └── token.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── question.validator.js
│   │   ├── tag.validator.js
│   │   └── user.validator.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   └── app.test.js
│
├── .env.example
├── .gitignore
├── package-lock.json
├── package.json
├── prisma.config.ts
└── README.md
```
## API Endpoints


### API Route Organization

The API uses versioned route prefixes under `/api/v1`. Each route group is registered in the main Express application (`src/app.js`).

| Module | Base Route | Description |
|---|---|---|
| Authentication | `/api/v1/auth` | Registration, login, email verification, token refresh, and logout |
| Users | `/api/v1/users` | User profile and profile image management |
| Questions | `/api/v1/questions` | Create, retrieve, update, delete, search, and paginate questions |
| Tags | `/api/v1/tags` | Create and retrieve tags and manage question-tag relationships |
| Answers | `/api/v1/answers` | Retrieve, update, and delete answers |
| Admin | `/api/v1/admin` | User administration, blocking, unblocking, and deletion |

Comments and voting operations are integrated into the question and answer route groups.

**Additional endpoints:**
- `GET /` — API health check.
- `/api-docs` — Interactive Swagger API documentation.

**Note:** All endpoints below are relative to the base URL. Protected endpoints require authentication using a Bearer access token, unless they use the refresh-token cookie mechanism.

### 1. Authentication

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/auth/verify-email` | Verify a user's email address |
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Log in an existing user |
| POST | `/api/v1/auth/refresh` | Refresh the access token |
| POST | `/api/v1/auth/logout` | Log out the current user |

### 2. Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/users/me` | Get the authenticated user's profile |
| PATCH | `/api/v1/users/me` | Update the authenticated user's profile |
| POST | `/api/v1/users/me/profile-image` | Upload the authenticated user's profile picture |

### 3. Tags

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/tags` | Get all tags |
| POST | `/api/v1/tags` | Create a new tag (Admin only) |
| POST | `/api/v1/tags/questions/{questionId}` | Assign tags to your own question |
| DELETE | `/api/v1/tags/questions/{questionId}/{tagId}` | Remove a tag from your own question |

### 4. Questions

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/questions` | Get all questions |
| POST | `/api/v1/questions` | Create a new question |
| GET | `/api/v1/questions/{id}` | Get a question by ID |
| PATCH | `/api/v1/questions/{id}` | Update your own question |
| DELETE | `/api/v1/questions/{id}` | Delete your own question |

**Question query parameters:**

- `search` – Search questions using a search term.
- `page` – Specify the page number.
- `limit` – Specify the number of results per page.
- `sort` – Sort using supported values such as `newest`, `popular`, and `unanswered`.

### 5. Answers

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/questions/{questionId}/answers` | Create an answer for a question |
| GET | `/api/v1/questions/{questionId}/answers` | Get all answers for a question |
| PATCH | `/api/v1/questions/{questionId}/answers/{answerId}/accept` | Accept an answer to your question |
| GET | `/api/v1/answers/{answerId}` | Get an answer by ID |
| PATCH | `/api/v1/answers/{answerId}` | Update your own answer |
| DELETE | `/api/v1/answers/{answerId}` | Delete your own answer |

### 6. Comments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/questions/{questionId}/comments` | Get all comments on a question |
| POST | `/api/v1/questions/{questionId}/comments` | Add a comment to a question |
| GET | `/api/v1/answers/{answerId}/comments` | Get all comments on an answer |
| POST | `/api/v1/answers/{answerId}/comments` | Add a comment to an answer |

### 7. Votes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/questions/{questionId}/vote` | Vote on a question |
| POST | `/api/v1/answers/{answerId}/vote` | Vote on an answer |

Supported vote types:

```json
{
  "voteType": "UP"
}
```

Or:

```json
{
  "voteType": "DOWN"
}
```

### 8. Administration

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/users` | Get all users |
| PATCH | `/api/v1/admin/{id}/block` | Block a user |
| PATCH | `/api/v1/admin/{id}/unblock` | Unblock a user |
| DELETE | `/api/v1/admin/{id}` | Delete a user |

Administrative endpoints require an authenticated administrator account.

## API Documentation – Swagger

KnowledgeHub uses Swagger UI with the OpenAPI 3.0 specification to provide interactive API documentation.

**Access the live documentation:**

[Open KnowledgeHub Swagger UI](https://knowledge-hub-api-wco5.onrender.com/api-docs/)

The Swagger interface allows developers to:

- Explore all documented API endpoints.
- Review request bodies and parameters.
- Understand possible HTTP responses.
- Authorize requests using JWT Bearer tokens.
- Test API operations directly from the browser.

## Local Installation and Setup

### Prerequisites

- Node.js and npm.
- PostgreSQL.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/mastars-z/Question-And-Answer-Platform-API.git
```

### 2. Navigate to the Project

```bash
cd Question-And-Answer-Platform-API
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the required environment variables using `.env.example` as a reference.

Never commit real credentials or secrets to GitHub.

### 5. Generate Prisma Client

```bash
npx prisma generate
```

### 6. Apply Database Migrations

```bash
npx prisma migrate deploy
```

For local development, create new migrations using:

```bash
npx prisma migrate dev --name migration_name
```

### 7. Start the Application

Development mode:

```bash
npm run dev
```

Production-style local start:

```bash
npm start
```

The local API will be available at:

```text
http://localhost:5000
```

Local Swagger documentation:

```text
http://localhost:5000/api-docs/
```

## Deployment

KnowledgeHub is deployed using Render.

**Deployment resources:**

- Backend Web Service: [knowledge-hub-api](https://knowledge-hub-api-wco5.onrender.com/)
- PostgreSQL Database: [Render Database Dashboard](https://dashboard.render.com/d/dpg-dcingq3l550s73aira20-a)
- Source Repository: [GitHub](https://github.com/mastars-z/Question-And-Answer-Platform-API)

The backend is configured with the following build and start commands.

**Build Command**

```bash
npm ci && npx prisma generate && npx prisma migrate deploy
```

**Start Command**

```bash
npm run start
```

Production environment variables are configured through the Render dashboard.

## Security

The API incorporates several security practices:

- Password hashing.
- JWT-based authentication.
- Role-based authorization.
- Input validation using Zod.
- HTTP security headers using Helmet.
- Rate limiting.
- CORS configuration.
- Refresh token management and revocation.
- Environment-based secret management.

## Contributors

Developed collaboratively as part of the Nexus Backend Development Project.

## License

This project was developed for educational purposes.