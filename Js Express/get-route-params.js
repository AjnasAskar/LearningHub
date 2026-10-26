require("dotenv").config();

import express, { json } from "express";
const app = express();

app.use(json());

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