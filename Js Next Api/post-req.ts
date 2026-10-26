import { NextRequest, NextResponse } from "next/server";

const users: {
  id: number;
  name: string;
  email: string;
}[] = [];

export async function POST(request: NextRequest) {
  const body = await request.json();

  const { name, email } = body;

  if (!name || !email) {
    return NextResponse.json(
      {
        success: false,
        message: "Name and email are required",
      },
      { status: 400 }
    );
  }

  const user = {
    id: users.length + 1,
    name,
    email,
  };

  users.push(user);

  return NextResponse.json(
    {
      success: true,
      data: user,
    },
    {
      status: 201,
    }
  );
}

/*
curl -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{
  "name": "John Doe",
  "email": "john@example.com"
}'

Response:
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}

curl -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{}'

{
  "success": false,
  "message": "Name and email are required"
}
*/

