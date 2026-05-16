const express = require("express");
const router = express.Router();
const ensureAuth = require("../middleware/ensureAuth");
const { allowRoles } = require("../middleware/roles");
const adminController = require("../controller/adminController");

// Models
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Specialization = require("../models/Specialization");

// ==================== DASHBOARD ROUTE ====================
router.get("/dashboard", ensureAuth, allowRoles("admin"), async (req, res) => {
  try {
    // ===== Stats =====
    const [patientCount, doctorCount, appointmentCount, specializationCount] =
      await Promise.all([
        User.countDocuments({ role: "patient" }),
        User.countDocuments({ role: "doctor" }),
        Appointment.countDocuments(),
        Specialization.countDocuments(),
      ]);

    // ===== Fetch Patients =====
    const patientList = await User.find({ role: "patient" }).lean();

    // ===== Fetch Doctors with user info =====
    const doctorList = await Doctor.find()
      .populate("user", "name email isBlocked")
      .lean();

    // ===== Ensure readable specialization =====
    doctorList.forEach((doc) => {
      doc.specializationName = doc.specialization?.trim() || "N/A";
    });

    // ===== Fetch Appointments with patient + doctor info =====
    const appointmentList = await Appointment.find()
      .populate("patient", "name email")
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name email" },
      })
      .lean();

    // ===== Attach specialization in appointments =====
    appointmentList.forEach((appt) => {
      if (appt.doctor) {
        appt.doctor.specializationName = appt.doctor.specialization?.trim() || "N/A";
      } else {
        appt.doctor = { specializationName: "N/A" };
      }
    });

    res.render("admin/dashboard", {
      title: "Admin Dashboard",
      stats: {
        patients: patientCount,
        doctors: doctorCount,
        appts: appointmentCount,
        specs: specializationCount,
      },
      patientList,
      doctorList,
      appointmentList,
      messages: req.flash(),
    });
  } catch (err) {
    console.error("Dashboard Error:", err);
    res.status(500).send("Server Error: " + err.message);
  }
});

// ==================== SPECIALIZATIONS ROUTES ====================
router.get("/specializations", ensureAuth, allowRoles("admin"), adminController.specializations);
router.post("/specializations", ensureAuth, allowRoles("admin"), adminController.addSpecialization);

// ==================== TOGGLE DOCTOR BLOCK/UNBLOCK ====================
router.post("/doctor/toggle/:id", ensureAuth, allowRoles("admin"), async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);
    if (!doctor || doctor.role !== "doctor") {
      req.flash("error", "Doctor not found");
      return res.redirect("/admin/dashboard");
    }

    doctor.isBlocked = !doctor.isBlocked;
    await doctor.save();

    req.flash("success", `Doctor has been ${doctor.isBlocked ? "blocked" : "unblocked"}`);
    res.redirect("/admin/dashboard");
  } catch (err) {
    console.error("Toggle Doctor Block Error:", err);
    req.flash("error", "Error updating doctor status");
    res.redirect("/admin/dashboard");
  }
});


// ==================== TOGGLE DOCTOR BLOCK/UNBLOCK ====================
router.post("/patient/toggle/:id", ensureAuth, allowRoles("admin"), async (req, res) => {
  try {
    const patient = await User.findById(req.params.id);
    if (!patient || patient.role !== "patient") {
      req.flash("error", "Patient not found");
      return res.redirect("/admin/dashboard");
    }

    patient.isBlocked = !patient.isBlocked;
    await patient.save();

    req.flash("success", `Patient has been ${patient.isBlocked ? "blocked" : "unblocked"}`);
    res.redirect("/admin/dashboard");
  } catch (err) {
    console.error("Toggle Patient Block Error:", err);
    req.flash("error", "Error updating patient status");
    res.redirect("/admin/dashboard");
  }
});


// PATIENTS PAGE
router.get("/patients", adminController.getPatientsPage);

// DOCTORS PAGE
router.get("/doctors", adminController.getDoctorsPage);

// APPOINTMENTS PAGE
router.get("/appointments", adminController.getAppointmentsPage);


module.exports = router;
