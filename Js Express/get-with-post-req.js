require("dotenv").config();

import express, { json } from "express";
const app = express();

app.use(json());

// In-memory data store
const users = [];

app.get("/api/users", (req, res) => {
  res.json(users);
});

app.post("/api/users", (req, res) => {
  const { name, email } = req.body;

  const user = {
    id: users.length + 1,
    name,
    email
  };

  users.push(user);

  res.status(201).json(user);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/*
Test:
POST /api/users
GET /api/users
*/