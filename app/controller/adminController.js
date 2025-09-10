const User = require("../models/User");
const Specialization = require("../models/Specialization");
const Appointment = require("../models/Appointment");

exports.dashboard = async (req, res) => {
  const [patients, doctors, appts] = await Promise.all([
    User.countDocuments({ role: "patient" }),
    User.countDocuments({ role: "doctor" }),
    Appointment.countDocuments(),
  ]);
  res.render("admin/dashboard", { title: "Admin Dashboard", stats: { patients, doctors, appts } });
};

exports.specializations = async (req, res) => {
  const list = await Specialization.find().sort("name");
  res.render("admin/specializations", { title: "Specializations", list });
};

exports.addSpecialization = async (req, res) => {
  try {
    await Specialization.create({ name: req.body.name });
    req.flash("success", "Specialization added");
  } catch (err) {
    req.flash("error", err.message);
  }
  res.redirect("/admin/specializations");
};

exports.blockUser = async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isBlocked: true });
  res.redirect("back");
};

exports.unblockUser = async (req, res) => {
  await User.findByIdAndUpdate(req.params.id, { isBlocked: false });
  res.redirect("back");
};
