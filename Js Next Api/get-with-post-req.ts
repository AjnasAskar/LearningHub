import { NextRequest, NextResponse } from "next/server";

// In-memory data store
const users: {
  id: number;
  name: string;
  email: string;
}[] = [];

/**
 * GET /api/users
 */
export async function GET() {
  return NextResponse.json(users, {
    status: 200,
  });
}

/**
 * POST /api/users
 */
export async function POST(request: NextRequest) {
  const { name, email } = await request.json();

  const user = {
    id: users.length + 1,
    name,
    email,
  };

  users.push(user);

  return NextResponse.json(user, {
    status: 201,
  });
}

//Curl response
/*
curl -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{
  "name":"John Doe",
  "email":"john@example.com"
}'

*/

//Response Example:
/*
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com"
}
*/

//curl http://localhost:3000/api/users

/*
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
]
*/