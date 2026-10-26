require("dotenv").config();

import express, { json } from "express";
import cors from "cors";
const app = express();

app.use(json());
app.use(cors());

// GET Request
app.get("/api/users/:id", (req, res) => {
	const userId = req.params.id;

	res.json({
		success: true,
		userId: userId
	});
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Example Output (Note: No Desc):
/*
{
  "success": true,
  "userId": "1"
}
*/