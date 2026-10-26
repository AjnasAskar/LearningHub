require("dotenv").config();

import express, { json } from "express";
import cors from "cors";
const app = express();

app.use(json());
app.use(cors());

// GET Request
app.get("/api/search", (req, res) => {
  const { name, age } = req.query;

  res.json({
    success: true,
    filters: {
      name,
      age
    }
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

//curl "http://localhost:3000/api/search?name=ajnas&age=25"

// Example Output (Note: No Desc):
/*
{
  "success": true,
  "filters": {
    "name": "ajnas",
    "age": "25"
  }
}
*/