const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.render("home"); // looks for views/home.ejs
});

module.exports = router;
