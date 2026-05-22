const express = require("express");
const app = express();

// homepage route (VERY IMPORTANT)
app.get("/", (req, res) => {
  res.send("Blocky Panel is running ✔");
});

// Railway port fix (VERY IMPORTANT)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
