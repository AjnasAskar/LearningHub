import { NextResponse } from "next/server";

const users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
  },
];

// GET /api/users/:id
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const user = users.find(
    (u) => u.id === Number(id)
  );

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

  return NextResponse.json(user, {
    status: 200,
  });
}

//Example Output:
/*

GET /api/users/1

{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com"
}

GET /api/users/100

{
  "success": false,
  "message": "User not found"
}
*/