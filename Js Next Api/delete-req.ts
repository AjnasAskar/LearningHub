import { NextRequest, NextResponse } from "next/server";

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

// DELETE /api/users/:id
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const userId = Number(id);

  const userIndex = users.findIndex(
    (user) => user.id === userId
  );

  if (userIndex === -1) {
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

  const deletedUser = users[userIndex];

  users.splice(userIndex, 1);

  return NextResponse.json(
    {
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    },
    {
      status: 200,
    }
  );
}

/*
curl -X DELETE http://localhost:3000/api/users/1

resposne:

{
  "success": true,
  "message": "User deleted successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}

{
  "success": false,
  "message": "User not found"
}
*/