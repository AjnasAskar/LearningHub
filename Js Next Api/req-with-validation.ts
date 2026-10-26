import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// User type
interface User {
  id: number;
  name: string;
  email: string;
}

// Validation schemas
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

// Infer types from schemas
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

// In-memory data store
const users: User[] = [];

// Validation helper
const validateRequest = (schema: z.ZodSchema, data: unknown) => {
  const result = schema.safeParse(data);
  
  if (!result.success) {
    return {
      success: false,
      error: {
        message: "Validation failed",
        errors: result.error.flatten().fieldErrors,
      },
    };
  }

  return {
    success: true,
    data: result.data,
  };
};

// POST Request - Create User
export async function POST(request: NextRequest) {
  const body = await request.json();

  const validation = validateRequest(createUserSchema, body);

  if (!validation.success) {
    return NextResponse.json(validation.error, { status: 400 });
  }

  const user: User = {
    id: users.length + 1,
    ...validation.data,
  };

  users.push(user);

  return NextResponse.json(
    {
      message: "User created successfully",
      user,
    },
    { status: 201 }
  );
}

// PATCH Request - Update User
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const userId = Number(params.id);
  const user = users.find((u) => u.id === userId);

  if (!user) {
    return NextResponse.json(
      {
        message: "User not found",
      },
      { status: 404 }
    );
  }

  const body = await request.json();
  const validation = validateRequest(updateUserSchema, body);

  if (!validation.success) {
    return NextResponse.json(validation.error, { status: 400 });
  }

  Object.assign(user, validation.data);

  return NextResponse.json({
    message: "User updated successfully",
    user,
  });
}

/*
File structure:
app/api/users/route.ts

Usage:
POST /api/users - Create user
PATCH /api/users/[id]/route.ts - Update user

Test with curl:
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
    "id": 1,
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
