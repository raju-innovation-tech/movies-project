// server ko create krna
const express = require("express");
const app = express(); //server instense

app.use(express.json());

/* delete /notes:index */
app.get("/", (req, res) => {
  console.log("javaScript developer");
});

module.exports = app;
