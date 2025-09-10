const Doctor = require("../models/Doctor");
const Specialization = require("../models/Specialization");

// Dashboard (doctor-only)
exports.dashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id }).populate("specialization");
    res.render("doctors/dashboard", { title: "Doctor Dashboard", user: req.user, doctor });
  } catch (err) {
    console.error("Dashboard error:", err);
    req.flash("error", "Unable to load dashboard");
    res.redirect("/");
  }
};

// List all doctors (public)
exports.list = async (req, res) => {
  try {
    const { spec, q } = req.query;
    const filter = {};
    if (spec) filter.specialization = spec;

    const doctors = await Doctor.find(filter)
      .populate("user", "name email photo")
      .populate("specialization", "name");

    const results = q
      ? doctors.filter((d) => new RegExp(q, "i").test(d.user.name))
      : doctors;

    const specs = await Specialization.find();

    res.render("doctors/list", {
      title: "Find Doctors",
      user: req.user,
      doctors: results,
      specs,
      q,
      specParam: spec,
    });
  } catch (err) {
    console.error("Error fetching doctors:", err);
    res.status(500).send("Server error");
  }
};

// Public doctor profile view
exports.profile = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate("user specialization");
    if (!doctor) return res.status(404).send("Doctor not found");
    res.render("doctors/profile", { title: doctor.user.name, user: req.user, doctor });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).send("Server error");
  }
};

// Edit profile page (doctor-only)
exports.editProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const specs = await Specialization.find(); // ✅ fetch all specializations
    res.render("doctors/editProfile", {
      title: "Edit Profile",
      user: req.user,
      doctor,
      specs, // ✅ pass specs to template
    });
  } catch (err) {
    console.error("Edit profile error:", err);
    req.flash("error", "Unable to load profile");
    res.redirect("/doctors/dashboard");
  }
};


// Create/update profile (doctor-only)
exports.upsertProfile = async (req, res) => {
  try {
    const { qualification, specialization, experienceYears, location, about } = req.body;
    const doc = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { qualification, specialization, experienceYears, location, about },
      { upsert: true, new: true, runValidators: true }
    );

    req.flash("success", "Profile updated");
    res.redirect(`/doctors/${doc._id}`);
  } catch (err) {
    console.error("Profile update error:", err);
    req.flash("error", err.message);
    res.redirect("back");
  }
};

// Availability page (doctor-only)
exports.availabilityPage = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    res.render("doctors/availability", { title: "Manage Availability", user: req.user, doctor });
  } catch (err) {
    console.error("Availability error:", err);
    req.flash("error", "Unable to load availability page");
    res.redirect("/doctors/dashboard");
  }
};

exports.createDoctor = async (req, res) => {
  try {
    const { specialization, experienceYears, user } = req.body;

    const doctor = new Doctor({
      specialization,
      experienceYears,
      user,
      photo: req.file ? req.file.filename : null, // ✅ save only filename
    });

    await doctor.save();
    res.redirect("/doctors/list");
  } catch (err) {
    console.error("Error creating doctor:", err);
    res.status(500).send("Server Error");
  }
};

