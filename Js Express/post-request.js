require("dotenv").config();

import express, { json } from "express";
const app = express();

app.use(json());

// In-memory data store
const users = [];

// POST Request
app.post("/api/users", (req, res) => {
  const { name, email } = req.body;

  // Basic validation
  if (!name || !email) {
    return res.status(400).json({
      success: false,
      message: "Name and email are required"
    });
  }

  const newUser = {
    id: users.length + 1,
    name,
    email
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: newUser
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/*
Test:
curl -X POST http://localhost:3000/api/users \
-H "Content-Type: application/json" \
-d '{
  "name": "Ajnas",
  "email": "ajnas@example.com"
}'
*/

//Expected output:
/*
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 1,
    "name": "Ajnas",
    "email": "ajnas@example.com"
  }
}
*/