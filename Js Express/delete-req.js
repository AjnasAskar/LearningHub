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

// DELETE
app.delete("/api/users/:id", (req, res) => {
  const index = users.findIndex(
    u => u.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      message: "User not found"
    });
  }

  users.splice(index, 1);

  res.json({
    message: "User deleted successfully"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/*
Test:
curl -X DELETE http://localhost:5000/api/users/1
*/

//Expected output:
/*
{
  "message": "User deleted successfully"
}
*/