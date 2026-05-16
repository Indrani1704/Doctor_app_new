const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Specialization = require("../models/Specialization");
const Appointment = require("../models/Appointment");

exports.dashboard = async (req, res) => {
  try {
    // ---- Stats ----
    const [patientCount, doctorCount, appointmentCount, specializationCount] =
      await Promise.all([
        User.countDocuments({ role: "patient" }),
        Doctor.countDocuments(),
        Appointment.countDocuments(),
        Specialization.countDocuments(),
      ]);

    // ---- Patients ----
    const patientList = await User.find({ role: "patient" })
      .select("name email isBlocked")
      .lean();

    // ---- Doctors ----
    const doctorList = await Doctor.find()
      .populate("user", "name email isBlocked") // get doctor’s linked user
      .lean();

    // Map specialization directly (no .specializationObj nonsense)
    doctorList.forEach((doc) => {
      doc.specializationName = doc.specialization?.trim() || "N/A";
    });

    // ---- Appointments ----
    const appointmentList = await Appointment.find()
      .populate("patient", "name")
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name" },
      })
      .lean();

    appointmentList.forEach((appt) => {
      appt.specializationName = appt.doctor?.specialization || "N/A";
    });

    // ---- Render ----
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
    req.flash("error", "Failed to load dashboard");
    res.redirect("/");
  }
};

// ==================== LIST SPECIALIZATIONS ====================
exports.specializations = async (req, res) => {
  try {
    const list = await Specialization.find().sort("name").lean();
    res.render("admin/specializations", {
      title: "Specializations",
      list,
      messages: req.flash(),
    });
  } catch (err) {
    console.error("Specialization Load Error:", err);
    req.flash("error", "Unable to load specializations");
    res.redirect("/admin/dashboard");
  }
};

// ==================== ADD NEW SPECIALIZATION ====================
exports.addSpecialization = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      req.flash("error", "Specialization name cannot be empty");
      return res.redirect("/admin/specializations");
    }

    // Check duplicate
    const exists = await Specialization.findOne({
      name: new RegExp(`^${name}$`, "i"),
    });
    if (exists) {
      req.flash("error", "Specialization already exists");
      return res.redirect("/admin/specializations");
    }

    await Specialization.create({ name });
    req.flash("success", "Specialization added successfully");
  } catch (err) {
    console.error("Add Specialization Error:", err);
    req.flash("error", err.message);
  }
  res.redirect("/admin/specializations");
};

// ==================== TOGGLE USER BLOCK ====================
exports.toggleUserBlock = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      req.flash("error", "User not found");
      return res.redirect("/admin/dashboard");
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    req.flash(
      "success",
      `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`
    );
    res.redirect("/admin/dashboard");
  } catch (err) {
    console.error("Toggle Block Error:", err);
    req.flash("error", "Error updating user status");
    res.redirect("/admin/dashboard");
  }
};
// ======================================
// PATIENTS PAGE
// ======================================

exports.getPatientsPage = async (req, res) => {

  try {

    const patientList = await User.find({
      role: "patient",
    }).sort({ createdAt: -1 });

    res.render("admin/patients", {
      patientList,
      messages: req.flash(),
    });

  } catch (error) {

    console.log(error);

    req.flash("error", "Patients loading failed");

    res.redirect("/admin");
  }
};


// ======================================
// DOCTORS PAGE
// ======================================

exports.getDoctorsPage = async (req, res) => {

  try {

    const doctorList = await Doctor.find()
      .populate("user")
      .sort({ createdAt: -1 });

    res.render("admin/doctors", {
      doctorList,
      messages: req.flash(),
    });

  } catch (error) {

    console.log(error);

    req.flash("error", "Doctors loading failed");

    res.redirect("/admin");
  }
};


// ======================================
// APPOINTMENTS PAGE
// ======================================

exports.getAppointmentsPage = async (req, res) => {

  try {

    const appointmentList = await Appointment.find()

      .populate("patient")

      .populate({
        path: "doctor",
        populate: {
          path: "user",
        },
      })

      .sort({ createdAt: -1 });

    res.render("admin/appointments", {
      appointmentList,
      messages: req.flash(),
    });

  } catch (error) {

    console.log(error);

    req.flash("error", "Appointments loading failed");

    res.redirect("/admin");
  }
};