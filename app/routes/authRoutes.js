const express = require("express");
const router = express.Router();
const authController = require("../controller/authController");
const passport = require("passport");

// 🔹 Multer setup
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

// --- Show forms ---
router.get("/login", authController.getLogin);
router.get("/register", authController.getRegister);

// --- Handle forms ---
router.post("/register", upload.single("photo"), authController.register);

// --- Login ---
router.post("/login", passport.authenticate("local", {
  failureRedirect: "/auth/login",
  failureFlash: true,
}), (req, res) => {
  if (req.user.role === "admin") {
    return res.redirect("/admin/dashboard");
  } else if (req.user.role === "doctor") {
    return res.redirect("/doctors/dashboard");
  } else {
    return res.redirect("/patient/dashboard");
  }
});

// --- Logout ---
router.get("/logout", authController.logout);

module.exports = router;
