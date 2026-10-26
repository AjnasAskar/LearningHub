require("dotenv").config();

import express, { json } from "express";
const app = express();

app.use(json());

// In-memory data store
const users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com"
  }
];

// PUT Request
app.put("/api/users/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, email } = req.body;

  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found"
    });
  }

  user.name = name || user.name;
  user.email = email || user.email;

  res.status(200).json({
    success: true,
    message: "User updated successfully",
    data: user
  });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/*
Test:
curl -X PUT http://localhost:3000/api/users/1 \
-H "Content-Type: application/json" \
-d '{
  "name": "Ajnas Askar",
  "email": "ajnas@company.com"
}'
*/

/*
Request:
PUT /api/users/1
Content-Type: application/json

{
  "name": "Ajnas Askar",
  "email": "ajnas@company.com"
}
*/

//Expected output:
/*
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": 1,
    "name": "Ajnas Askar",
    "email": "ajnas@company.com"
  }
}
*/