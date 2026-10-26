# Express API Starter

A production-ready REST API starter built with Node.js and Express.

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+

## Project Setup

### 1. Create Project

```bash
mkdir my-express-api
cd my-express-api
npm init -y
```

### 2. Install Dependencies

```bash
npm install express dotenv cors helmet morgan
npm install --save-dev nodemon eslint
```

## Project Structure

```text
my-express-api
│
├── src
│   ├── app.js
│   ├── routes
│   │   └── userRoutes.js
│   ├── controllers
│   │   └── userController.js
│   ├── services
│   │   └── userService.js
│   └── middleware
│
├── .env
├── .gitignore
├── package.json
└── server.js
```

## Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
```

## Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

## Run the API

```bash
npm run dev
```

Server runs at:

```text
http://localhost:3000
```

## Sample Route

### GET /api/users

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John"
    }
  ]
}
```

## Recommended Packages

```bash
npm install mongoose joi jsonwebtoken bcryptjs
npm install swagger-ui-express swagger-jsdoc
```

## Production Best Practices

- Use environment variables for secrets.
- Enable input validation using Joi.
- Implement centralized error handling.
- Use JWT authentication.
- Add Swagger documentation.
- Configure CI/CD with GitHub Actions.
- Containerize using Docker.

## License

MIT
