# Next.js API Project Setup Guide

A complete guide for setting up, configuring, and developing API-driven applications using Next.js App Router.

---

# Prerequisites

Before getting started, ensure you have the following installed:

- Node.js 18+ (LTS recommended)
- npm 9+ or yarn
- Git
- VS Code (recommended)

Verify installation:

```bash
node -v
npm -v
git --version
```

---

# Create a Next.js Project

Create a new Next.js application:

```bash
npx create-next-app@latest my-next-app
```

Move into the project:

```bash
cd my-next-app
```

Recommended setup:

```text
✔ TypeScript → Yes
✔ ESLint → Yes
✔ Tailwind CSS → Yes
✔ App Router → Yes
✔ src directory → Yes
✔ Import Alias → @/*
```

---

# Install Dependencies

### Core Dependencies

```bash
npm install axios zod dotenv
```

### Database & Authentication

```bash
npm install mongoose
npm install jsonwebtoken
npm install bcryptjs
```

### Optional Packages

```bash
npm install prisma @prisma/client
npm install next-auth
npm install swagger-ui-react
npm install @upstash/ratelimit
```

---

# Environment Configuration

Create an environment file:

```bash
touch .env.local
```

Example:

```env
NODE_ENV=development

NEXT_PUBLIC_APP_URL=http://localhost:3000

API_BASE_URL=http://localhost:3000

JWT_SECRET=your-secret-key

MONGODB_URI=mongodb://localhost:27017/mydb
```

### Environment Variable Rules

#### Client Side

Must start with:

```env
NEXT_PUBLIC_
```

Example:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Accessible in browser:

```typescript
process.env.NEXT_PUBLIC_API_URL
```

#### Server Side

Keep secrets without `NEXT_PUBLIC`.

Example:

```env
JWT_SECRET=secret
DATABASE_URL=database_url
```

Accessible only on server:

```typescript
process.env.JWT_SECRET
```

---

# Run the Application

Development:

```bash
npm run dev
```

Production Build:

```bash
npm run build
npm start
```

Application will run at:

```text
http://localhost:3000
```

---

# Creating Your First API Route

Create:

```text
src/app/api/hello/route.ts
```

```typescript
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    message: "API Running Successfully"
  });
}
```

Test:

```text
http://localhost:3000/api/hello
```

Response:

```json
{
  "message": "API Running Successfully"
}
```

---

# API Request Examples

## GET Request

```typescript
export async function GET() {
  return Response.json({
    success: true
  });
}
```

---

## POST Request

```typescript
export async function POST(request: Request) {
  const body = await request.json();

  return Response.json({
    success: true,
    data: body
  });
}
```

---

## PUT Request

```typescript
export async function PUT(request: Request) {
  const body = await request.json();

  return Response.json({
    updated: true,
    data: body
  });
}
```

---

## DELETE Request

```typescript
export async function DELETE() {
  return Response.json({
    deleted: true
  });
}
```

---

# Calling APIs

## Client Component

```tsx
"use client";

import { useEffect, useState } from "react";

export default function Users() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then(setData);
  }, []);

  return <pre>{JSON.stringify(data)}</pre>;
}
```

---

## Server Component

```typescript
const response = await fetch(
  `${process.env.API_BASE_URL}/api/users`,
  {
    cache: "no-store"
  }
);

const users = await response.json();
```

---

## Axios Example

Create:

```text
src/lib/api.ts
```

```typescript
import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
});
```

Usage:

```typescript
const response = await api.get("/users");
```

---

# Request Validation

Install:

```bash
npm install zod
```

Create schema:

```typescript
import { z } from "zod";

export const UserSchema = z.object({
  name: z.string().min(3),
  email: z.string().email()
});
```

Validate:

```typescript
const body = await request.json();

const validated = UserSchema.parse(body);
```

---

# Error Handling

```typescript
import { NextResponse } from "next/server";

export async function GET() {
  try {
    return NextResponse.json({
      success: true
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error"
      },
      {
        status: 500
      }
    );
  }
}
```

---

# Authentication Setup

Install JWT package:

```bash
npm install jsonwebtoken
```

Generate token:

```typescript
import jwt from "jsonwebtoken";

const token = jwt.sign(
  {
    userId: 1
  },
  process.env.JWT_SECRET!,
  {
    expiresIn: "1d"
  }
);
```

Verify token:

```typescript
const decoded = jwt.verify(
  token,
  process.env.JWT_SECRET!
);
```

---

# Recommended Folder Structure

```text
src
│
├── app
│   ├── api
│   │   ├── auth
│   │   ├── users
│   │   ├── products
│   │   └── orders
│   │
│   ├── dashboard
│   └── page.tsx
│
├── components
│
├── services
│
├── repositories
│
├── middleware
│
├── validations
│
├── lib
│   ├── api.ts
│   └── db.ts
│
├── types
│
├── hooks
│
└── utils
```

---

# Git Setup

Initialize repository:

```bash
git init
```

Configure Git locally:

```bash
git config user.name "Your Name"
git config user.email "you@example.com"
```

Verify:

```bash
git config --local --list
```

---

# .gitignore

```gitignore
node_modules/
.next/
.env
.env.local
coverage/
dist/
build/
*.log
.vscode/
```

---

# First Commit

```bash
git add .
git commit -m "Initial project setup"
```

---

# Development Tips

### Use TypeScript Everywhere

```typescript
interface User {
  id: number;
  name: string;
}
```

---

### Keep Business Logic Separate

Avoid:

```typescript
route.ts
```

containing large logic blocks.

Instead:

```text
services/
repositories/
utils/
```

---

### Centralize API Calls

Create:

```text
src/lib/api.ts
```

and reuse throughout the project.

---

### Validate Every Request

Use Zod before database operations.

```typescript
UserSchema.parse(data);
```

---

### Use Async/Await

Preferred:

```typescript
const data = await getUsers();
```

Avoid:

```typescript
getUsers().then(...)
```

---

### Use Proper HTTP Status Codes

```typescript
200  OK
201  Created
400  Bad Request
401  Unauthorized
403  Forbidden
404  Not Found
500  Internal Server Error
```

---

# Production Best Practices

- Store secrets only in environment variables.
- Never expose database credentials to the client.
- Validate all request payloads.
- Implement authentication and authorization.
- Use rate limiting for public APIs.
- Add request logging.
- Use centralized error handling.
- Enable API documentation using Swagger/OpenAPI.
- Use Prisma or Mongoose for database management.
- Configure CI/CD pipelines using GitHub Actions.
- Deploy on Vercel, Azure App Service, AWS, or Docker.

---

# Common Commands

```bash
npm run dev
```

Start development server.

```bash
npm run build
```

Create production build.

```bash
npm run start
```

Run production build.

```bash
npm run lint
```

Run ESLint checks.

---

# License

MIT License