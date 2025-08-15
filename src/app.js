import express from "express";
import citiesRouter from "./routes/cities.js";

const app = express();
const PORT = process.env.PORT || 5005;

// Use the cities router
app.use("/api", citiesRouter);

// Demo Api endpoint
app.get("/", (req, res) => {
  res.send("Hello, World!");
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
