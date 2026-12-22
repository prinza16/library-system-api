# Library System API

REST API for a library management system, built with NestJS and PostgreSQL. The web front end is in [library-system-web](https://github.com/prinza16/library-system-web).

## Tech stack

NestJS 12, TypeScript, PostgreSQL (`pg`), Passport JWT, bcrypt

## Getting started

```bash
git clone https://github.com/prinza16/library-system-api.git
cd library-system-api
npm install
```

1. Create a PostgreSQL database and load the schema:

   ```bash
   psql -d <database> -f database/schema.sql
   ```

2. Copy `.env.example` to `.env` and fill in the values.

3. Start the server on http://localhost:3000:

   ```bash
   npm run start:dev
   ```

To create a password hash for the first user:

```bash
npx ts-node src/scripts/hash-password.ts <password>
```

## Endpoints

All endpoints except login require `Authorization: Bearer <token>`. Tokens expire after 8 hours.

| Method | Path | Roles |
| --- | --- | --- |
| POST | `/auth/login` | Public |
| GET | `/books`, `/books/:id` | Any signed-in user |
| POST | `/books` | admin, librarian |
| PATCH, DELETE | `/books/:id` | admin, librarian |
| POST | `/borrowings/borrow` | member, librarian |
| POST | `/borrowings/return/:id` | member, librarian |
| GET | `/borrowings/my` | member, librarian |
| GET | `/borrowings`, `/borrowings/overdue` | admin, librarian |
| GET, POST | `/users` | admin, librarian |
| PATCH | `/users/:id` | admin (any account), librarian (members only) |

The default loan period is 7 days.
