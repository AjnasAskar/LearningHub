require("dotenv").config();

import express, { json } from "express";
import { z } from "zod";

export const createUserSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters"),
  email: z
    .string()
    .email("Invalid email address"),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .optional(),
  email: z
    .string()
    .email("Invalid email address")
    .optional(),
});

const app = express();

app.use(json());

// In-memory data store
const users = [];

//Reusable Validation Middleware
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }

  req.body = result.data;
  next();
};

// POST Request
app.post("/api/users", (req, res) => {
  const result = createUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }

  const user = {
    id: users.length + 1,
    ...result.data,
  };

  users.push(user);

  res.status(201).json({
    message: "User created successfully",
    user,
  });
});

app.patch("/api/users/:id", (req, res) => {
  const user = users.find(
    u => u.id === Number(req.params.id)
  );

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const result = updateUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }

  Object.assign(user, result.data);

  res.json({
    message: "User updated successfully",
    user,
  });
});

//With reusable middleware
app.post(
  "/api/users",
  validate(createUserSchema),
  createUser
);

app.patch(
  "/api/users/:id",
  validate(updateUserSchema),
  updateUser
);


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/*
Test:
curl -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{
  "name":"John Doe",
  "email":"john@example.com"
}'

curl -X PATCH http://localhost:3000/api/users/1 \
-H "Content-Type: application/json" \
-d '{
  "name":"Jane Doe"
}'

curl -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{
  "name":"J",
  "email":"invalid-email"
}'
*/

//Expected outputs:
/*
{
  "message": "User created successfully",
  "user": {
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com"
  }
}

{
  "message": "User updated successfully",
  "user": {
    "id": 1,
    "name": "Jane Doe",
    "email": "john@example.com"
  }
}

{
  "message": "Validation failed",
  "errors": {
    "name": [
      "Name must be at least 2 characters"
    ],
    "email": [
      "Invalid email address"
    ]
  }
}
*/