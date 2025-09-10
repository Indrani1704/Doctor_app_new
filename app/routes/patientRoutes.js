const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");

// Try to import ensureAuthenticated middleware (fallback to no-auth if missing)
let ensureAuthenticated;
try {
  ({ ensureAuthenticated } = require("../middlewares/auth"));
} catch (err) {
  console.warn("⚠️ Auth middleware not found, continuing without authentication.");
  ensureAuthenticated = (req, res, next) => next(); // bypass
}

// 📌 Patient Dashboard
router.get("/dashboard", ensureAuthenticated, async (req, res) => {
  try {
    // If you have login: use req.user._id
    // For now fallback to all appointments
    const appointments = await Appointment.find()
      .populate("doctor")
      .populate("patient")
      .sort({ date: 1 });

    res.render("patients/dashboard", {
      title: "Patient Dashboard",
      appointments,
      user: req.user || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// 📌 Cancel Booking
router.post("/appointments/:id/cancel", ensureAuthenticated, async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    req.flash("success", "Appointment cancelled successfully.");
    res.redirect("/patient/dashboard");
  } catch (err) {
    console.error(err);
    req.flash("error", "Failed to cancel appointment.");
    res.redirect("/patient/dashboard");
  }
});

module.exports = router;
