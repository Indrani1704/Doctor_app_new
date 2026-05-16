const express = require("express");
const router = express.Router();
const appointmentController = require("../controller/appointmentController");
const razorpayController = require("../controller/razorpayController");
const ensureAuth = require("../middleware/ensureAuth");
const { allowRoles } = require("../middleware/roles");

// -------------------- PATIENT ROUTES --------------------

// View all appointments for logged-in patient
router.get("/my", ensureAuth, allowRoles("patient"), appointmentController.myAppointments);

// Booking page (all doctors)
router.get("/book", ensureAuth, allowRoles("patient"), appointmentController.showBookingPage);

// Booking page for a specific doctor
router.get("/book/:id", ensureAuth, allowRoles("patient"), appointmentController.showBookingPageForDoctor);

// Handle booking form submission → creates Razorpay order
router.post("/book/:id?", ensureAuth, allowRoles("patient"), appointmentController.book);

// Capture payment after Razorpay checkout success
router.post("/capture-payment", ensureAuth, allowRoles("patient"), razorpayController.capturePayment);

// View appointments with a specific doctor
router.get("/my/:doctorId", ensureAuth, allowRoles("patient"), appointmentController.myAppointmentsByDoctor);

// -------------------- DOCTOR ROUTES --------------------

// View all appointments for logged-in doctor
router.get("/doctor", ensureAuth, allowRoles("doctor"), appointmentController.doctorAppointments);

// Update appointment status (approve/cancel)
router.post("/status/:id", ensureAuth, allowRoles("doctor"), appointmentController.updateStatus);

module.exports = router;
