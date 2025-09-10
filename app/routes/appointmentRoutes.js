const express = require("express");
const router = express.Router();
const appointmentController = require("../controller/appointmentController");
const ensureAuth = require("../middleware/ensureAuth");
const { allowRoles } = require("../middleware/roles");

// Patients
router.get("/my", ensureAuth, allowRoles("patient"), appointmentController.myAppointments);

// Generic booking page (no doctor selected)
router.get("/book", ensureAuth, allowRoles("patient"), appointmentController.showBookingPage);

// Booking page for a specific doctor
router.get("/book/:id", ensureAuth, allowRoles("patient"), appointmentController.showBookingPageForDoctor);

// Handle booking form submission
router.post("/book/:id", ensureAuth, allowRoles("patient"), appointmentController.book);

// Doctors
router.get("/doctor", ensureAuth, allowRoles("doctor"), appointmentController.doctorAppointments);
router.post("/status/:id", ensureAuth, allowRoles("doctor"), appointmentController.updateStatus);


// Show my appointments with a specific doctor
router.get(
  "/my/:doctorId",
  ensureAuth,
  allowRoles("patient"),
  appointmentController.myAppointmentsByDoctor
);

module.exports = router;
