require("dotenv").config();

import express, { json } from "express";
import cors from "cors";
const app = express();

app.use(json());
app.use(cors());

// GET Request
app.get("/api/users", (req, res) => {
  res.status(200).json({
    success: true,
    data: [
      {
        id: 1,
        name: "John Doe",
        email: "john@example.com"
      },
      {
        id: 2,
        name: "Jane Smith",
        email: "jane@example.com"
      }
    ]
  });
});

// READ ONE
app.get("/api/users/:id", (req, res) => {
  const user = users.find(
    u => u.id === Number(req.params.id)
  );

  if (!user) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  res.json(user);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Example Output (Note: No Desc):
/*
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
    }
  ]
}
*/