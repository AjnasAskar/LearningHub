# Express API Starter

A production-ready REST API starter built with Node.js and Express.

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm 9+

## Create Project

```bash
mkdir my-express-api
cd my-express-api
npm init -y
```

## Install Dependencies

```bash
npm install express dotenv cors helmet morgan
npm install --save-dev nodemon eslint
```

## Create Express Server

### server.js

```javascript
require("dotenv").config();

const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Express API is running"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## Environment Variables

Create a `.env` file:

```env
PORT=3000
NODE_ENV=development
```

## Configure npm Scripts

Update `package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

## Configure Git (Project Only)

Initialize Git:

```bash
git init
```

Set local Git username and email for this repository only:

```bash
git config user.name "Your Name"
git config user.email "your-email@example.com"
```

Verify:

```bash
git config --local --list
```

## Create .gitignore

```gitignore
node_modules/
.env
coverage/
dist/
build/
*.log
.vscode/
```

## First Commit

```bash
git add .
git commit -m "Initial commit: Express API starter setup"
```

## Run the Application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Expected output:

```text
Server running on port 3000
```

## Test the API

Open:

```text
http://localhost:3000
```

Expected response:

```json
{
  "message": "Express API is running"
}
```

## Recommended Structure

```text
my-express-api
│
├── src
│   ├── controllers
│   ├── routes
│   ├── services
│   ├── middleware
│   └── app.js
│
├── .env
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Recommended Additional Packages

```bash
npm install mongoose joi jsonwebtoken bcryptjs
npm install swagger-ui-express swagger-jsdoc
```

## Validation

Install Zod:

```bash
npm install zod
```


## Production Best Practices

- Use environment variables for secrets.
- Validate requests using Joi.
- Add centralized error handling.
- Use JWT authentication.
- Enable API documentation with Swagger.
- Configure CI/CD using GitHub Actions.
- Containerize with Docker.

## License

MIT