import { NextRequest, NextResponse } from "next/server";

const users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
  },
];

// PUT /api/users/:id
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const userId = Number(id);

  const { name, email } = await request.json();

  const userIndex = users.findIndex(
    (user) => user.id === userId
  );

  if (userIndex === -1) {
    return NextResponse.json(
      {
        success: false,
        message: "User not found",
      },
      { status: 404 }
    );
  }

  if (!name || !email) {
    return NextResponse.json(
      {
        success: false,
        message: "Name and email are required",
      },
      { status: 400 }
    );
  }

  users[userIndex] = {
    id: userId,
    name,
    email,
  };

  return NextResponse.json(
    {
      success: true,
      data: users[userIndex],
    },
    { status: 200 }
  );
}

/*
curl -X PUT http://localhost:3000/api/users/1 \
-H "Content-Type: application/json" \
-d '{
  "name":"Jane Doe",
  "email":"jane@example.com"
}'

Response example:
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com"
  }
}

{
  "success": false,
  "message": "User not found"
}
*/