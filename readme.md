# CodeSquare API 🚀

CodeSquare is a TypeScript + Express backend for a simple social feed with users, posts, comments, and likes.

## Tech Stack 🛠️

- Node.js + TypeScript
- Express 5
- SQLite (`sqlite` + `sqlite3`)
- JWT auth (`jsonwebtoken`)
- `dotenv` for environment variables
- `nodemon` + `ts-node` for development runtime

## Project Structure 🗂️

```
.
|-- readme.md
`-- server/
  |-- package.json
  |-- tsconfig.json
  `-- src/
    |-- server.ts                 # App bootstrap and route registration
    |-- auth.ts                   # JWT sign/verify helpers
    |-- api.ts                    # API request/response TypeScript types
    |-- types.ts                  # Core domain types
    |-- handlers/                 # Route handlers
    |   |-- authHandller.ts
    |   |-- postHandlers.ts
    |   |-- commentHandlers.ts
    |   `-- likeHandlers.ts
    |-- middleware/
    |   |-- authMiddleware.ts
    |   |-- loggerMiddleware.ts
    |   `-- errorMiddleware.ts
    `-- datastore/
      |-- index.ts              # Datastore interface and initDb()
      |-- dao/                  # DAO interfaces
      |   |-- UserDao.ts
      |   |-- PostDao.ts
      |   |-- CommentDao.ts
      |   `-- LikeDao.ts
      |-- memorydb/             # In-memory datastore (not active)
      |   `-- index.ts
      `-- sql/                  # SQLite implementation
        |-- index.ts
        `-- migrations/
          `-- 001-initial.sql
```

## How It Runs ⚙️

1. `server/src/server.ts` loads environment variables and initializes the database with `initDb()`.
2. Global middleware:
   - `express.json()`
   - request logger middleware
3. Public routes are registered (`/signup`, `/signin`).
4. `authMiddleware` is applied globally for all routes after that point.
5. Protected routes are registered (`/signout`, `/posts`, `/comments`, `/likes`, ...).
6. Global error middleware handles uncaught exceptions.
7. Server listens on port `5000`.

Base URL in local development:

```
http://localhost:5000
```

## Setup 🧰

### 1) Install dependencies 📦

```bash
cd server
npm install
```

### 2) Create environment variables 🔐

Create `server/.env`:

```env
JWT_SECRET=your_jwt_secret_here
PASSWORD_SALT=your_password_salt_here
```

Required variables:

- `JWT_SECRET`
  - Used to sign and verify JWTs.
  - If missing, the app exits on first JWT operation.
- `PASSWORD_SALT`
  - Used in password hashing via PBKDF2.
  - Must be set for signup/signin to work correctly.

### 3) Start the server ▶️

```bash
npm start
```

The start script is:

```json
"start": "nodemon --ext ts,json --exec ts-node src/server.ts"
```

## Authentication 🔑

## JWT format 🪪

- JWT payload: `{ "userId": "<user-id>" }`
- Token expiration: `15d`

## Sending JWT 📬

For protected endpoints, send:

```
Authorization: Bearer <jwt>
```

If token is missing or invalid, API returns `401`.

## Route protection summary 🧭

Public routes (no JWT) 🌍:

- `POST /signup`
- `POST /signin`

Protected routes (JWT required) 🔒:

- `POST /signout`
- `GET /posts`
- `POST /posts`
- `GET /posts/:id`
- `DELETE /posts/:id`
- `POST /likes`
- `POST /comments`
- `GET /comments?postId=<id>`
- `DELETE /comments/:id`

## API Endpoints 📚

All request and response shapes below reflect current handler implementations.

### Endpoint Index

| Domain   | Method | Endpoint                | JWT Required |
| -------- | ------ | ----------------------- | ------------ |
| Auth     | POST   | `/signup`               | No           |
| Auth     | POST   | `/signin`               | No           |
| Auth     | POST   | `/signout`              | Yes          |
| Posts    | GET    | `/posts`                | Yes          |
| Posts    | POST   | `/posts`                | Yes          |
| Posts    | GET    | `/posts/:id`            | Yes          |
| Posts    | DELETE | `/posts/:id`            | Yes          |
| Likes    | POST   | `/likes`                | Yes          |
| Comments | POST   | `/comments`             | Yes          |
| Comments | GET    | `/comments?postId=<id>` | Yes          |
| Comments | DELETE | `/comments/:id`         | Yes          |

### 1) Auth 👤

| Method | Endpoint   | JWT | Request Body                                         | Success Response         | Error Responses                                 | Notes                                               |
| ------ | ---------- | --- | ---------------------------------------------------- | ------------------------ | ----------------------------------------------- | --------------------------------------------------- |
| POST   | `/signup`  | No  | `{ firstName, lastName, username, email, password }` | `200` -> `{ jwt }`       | `400` missing fields, `403` user exists         | Creates user and returns token                      |
| POST   | `/signin`  | No  | `{ login, password }`                                | `200` -> `{ user, jwt }` | `400` missing fields, `403` invalid credentials | `login` accepts email or username                   |
| POST   | `/signout` | Yes | none                                                 | `200`                    | `401` bad/missing token                         | Stateless signout, token is not revoked server-side |

### 2) Posts 📝

| Method | Endpoint     | JWT | Request Body / Params  | Success Response             | Error Responses                                                             | Notes                                            |
| ------ | ------------ | --- | ---------------------- | ---------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------ |
| GET    | `/posts`     | Yes | none                   | `200` -> `{ posts: Post[] }` | `401` bad/missing token                                                     | Returns all posts                                |
| POST   | `/posts`     | Yes | Body: `{ title, url }` | `200` (empty body)           | `400` title/url required, `401` bad/missing token                           | `userId` comes from JWT                          |
| GET    | `/posts/:id` | Yes | Param: `id`            | `200` -> `{ post }`          | `400` missing id, `404` not found, `401` bad/missing token                  | Returns one post                                 |
| DELETE | `/posts/:id` | Yes | Param: `id`            | `200`                        | `400` missing id, `403` not owner, `404` not found, `401` bad/missing token | Deletes likes/comments for post first, then post |

### 3) Likes ❤️

| Method | Endpoint | JWT | Request Body | Success Response | Error Responses                                                      | Notes                                                                |
| ------ | -------- | --- | ------------ | ---------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| POST   | `/likes` | Yes | `{ postId }` | `200`            | `400` postId required, `404` post not found, `401` bad/missing token | SQL uses `INSERT OR IGNORE` to prevent duplicate likes per user/post |

### 4) Comments 💬

| Method | Endpoint                | JWT | Request Body / Params       | Success Response                   | Error Responses                                                              | Notes                                       |
| ------ | ----------------------- | --- | --------------------------- | ---------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------- |
| POST   | `/comments`             | Yes | Body: `{ postId, comment }` | `200`                              | `400` postId/comment required, `404` post not found, `401` bad/missing token | Creates comment for authenticated user      |
| GET    | `/comments?postId=<id>` | Yes | Query: `postId`             | `200` -> `{ comments: Comment[] }` | `400` postId query required, `401` bad/missing token                         | Ordered by `postedAt DESC` in SQL datastore |
| DELETE | `/comments/:id`         | Yes | Param: `id`                 | `200`                              | `400` missing id, `403` not owner, `404` not found, `401` bad/missing token  | Only comment owner can delete               |

## Data Model 🧱

From `server/src/types.ts` and SQL migration:

- `User`
  - `id`, `firstName`, `lastName`, `username`, `email`, `password`
- `Post`
  - `id`, `title`, `url`, `userId`, `postedAt`
- `Like`
  - `userId`, `postId` (composite primary key)
- `Comment`
  - `id`, `userId`, `postId`, `comment`, `postedAt`

Core table constraints:

- `users.username` unique
- `users.email` unique
- `posts.url` unique
- `likes` primary key `(userId, postId)`
- foreign keys enabled (`PRAGMA foreign_keys = ON`)

## Password Handling 🔐

- Passwords are not stored in plain text.
- Hash function in current implementation:
  - PBKDF2 (`sha512`)
  - iterations: `42`
  - key length: `64`
  - salt: `PASSWORD_SALT` from env

## Logging and Errors 🧾

- Request logger logs method, path, and body for each request.
- Global error middleware returns `500 Internal Server Error` for uncaught exceptions.

## Notes and Limitations ⚠️

- Port is hardcoded to `5000`.
- `POST /signout` is stateless and does not revoke tokens.
- In-memory datastore exists but is currently disabled; SQL datastore is active.

## Quick cURL Examples 🧪

Signup ✍️:

```bash
curl -X POST http://localhost:5000/signup \
	-H "Content-Type: application/json" \
	-d '{"firstName":"John","lastName":"Doe","username":"john","email":"john@example.com","password":"secret123"}'
```

Signin 🔓:

```bash
curl -X POST http://localhost:5000/signin \
	-H "Content-Type: application/json" \
	-d '{"login":"john@example.com","password":"secret123"}'
```

List posts (protected) 🔒:

```bash
curl http://localhost:5000/posts \
	-H "Authorization: Bearer <jwt>"
```
