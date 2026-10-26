import { NextRequest, NextResponse } from "next/server";

const users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
  },
];

// PATCH /api/users/:id
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const userId = Number(id);

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        message: "User not found",
      },
      {
        status: 404,
      }
    );
  }

  const body = await request.json();

  if (body.name !== undefined) {
    user.name = body.name;
  }

  if (body.email !== undefined) {
    user.email = body.email;
  }

  return NextResponse.json(
    {
      success: true,
      data: user,
    },
    {
      status: 200,
    }
  );
}

/*
curl -X PATCH http://localhost:3000/api/users/1 \
-H "Content-Type: application/json" \
-d '{
  "name":"Jane Doe"
}'

{
  "success": true,
  "data": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}
*/