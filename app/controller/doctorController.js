const Doctor = require("../models/Doctor");
const Specialization = require("../models/Specialization");
const mongoose = require("mongoose");

// ==================== DASHBOARD ====================
exports.dashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate("specialization", "name")
      .populate("user", "name email")
      .lean();

    res.render("doctors/dashboard", {
      title: "Doctor Dashboard",
      user: req.user,
      doctor
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    req.flash("error", "Unable to load dashboard");
    res.redirect("/");
  }
};


exports.list = async (req, res) => {
  try {
    const q = req.query.q || "";
    const specParam = req.query.spec || "";
    const cityParam = req.query.city || "";

    const match = {};

    if (cityParam) match.location = { $regex: cityParam, $options: 'i' };
    if (specParam) match.specialization = { $regex: specParam, $options: 'i' };

    const doctors = await Doctor.aggregate([
      { $match: match },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      ...(q ? [{ $match: { "user.name": { $regex: q, $options: "i" } } }] : []),
    ]);

    // Get unique specializations
    const specs = await Doctor.distinct('specialization');

    res.render('doctors/list', { doctors, specs, q, specParam, cityParam });
  } catch (err) {
    console.error("Doctor list error:", err);
    req.flash('error', 'Unable to load doctors. Please try again.');
    res.redirect('back');
  }
};




// ==================== VIEW DOCTOR PROFILE ====================
exports.profile = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email')
      .lean();

    if (!doctor) return res.status(404).render("error", { message: "Doctor not found" });

    // Format availability
    if (doctor.availability?.length) {
      doctor.availability = doctor.availability.map(slot => {
        const start = new Date(`1970-01-01T${slot.startTime}`);
        const end = new Date(`1970-01-01T${slot.endTime}`);
        return {
          ...slot,
          startTimeFormatted: start.toLocaleTimeString("en-US", { hour: 'numeric', minute: '2-digit', hour12: true }),
          endTimeFormatted: end.toLocaleTimeString("en-US", { hour: 'numeric', minute: '2-digit', hour12: true }),
          slotMinutes: slot.slotMinutes || 60
        };
      });
    }

    res.render("doctors/profile", { title: doctor.user?.name || "Doctor Profile", user: req.user, doctor });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).render("error", { message: "Server Error" });
  }
};

// ==================== EDIT PROFILE ====================
exports.editProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id }).lean();
    const specs = await Specialization.find().lean();

    res.render("doctors/editProfile", {
      title: "Edit Profile",
      user: req.user,
      doctor,
      specs,
      success: req.flash("success"),
      error: req.flash("error")
    });
  } catch (err) {
    console.error("Edit profile error:", err);
    req.flash("error", "Unable to load profile");
    res.redirect("/doctors/dashboard");
  }
};

// ==================== UPSERT PROFILE ====================
exports.upsertProfile = async (req, res) => {
  try {
    const { qualification, specialization, experienceYears, location, about } = req.body;
    const updateData = { qualification, experienceYears, location, about };

    if (specialization) {
  // find the specialization document by _id and save its name
  const specDoc = await Specialization.findById(specialization);
  if (specDoc) updateData.specialization = specDoc.name;
}


    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    req.flash("success", "Profile updated successfully");
    res.redirect(`/doctors/${doctor._id}`);
  } catch (err) {
    console.error("Profile update error:", err);
    req.flash("error", err.message);
    res.redirect("back");
  }
};

// ==================== AVAILABILITY ====================
exports.availabilityPage = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id }).lean();
    res.render("doctors/availability", { title: "Manage Availability", user: req.user, doctor });
  } catch (err) {
    console.error("Availability error:", err);
    req.flash("error", "Unable to load availability page");
    res.redirect("/doctors/dashboard");
  }
};

exports.saveAvailability = async (req, res) => {
  try {
    const { dayOfWeek, startTime, endTime } = req.body;
    const doctor = await Doctor.findOne({ user: req.user._id });
    doctor.availability.push({ dayOfWeek, startTime, endTime, slotMinutes: 60 });
    await doctor.save();

    req.flash("success", "Availability saved");
    res.redirect("/doctors/availability");
  } catch (err) {
    console.error("Save availability error:", err);
    req.flash("error", "Unable to save availability");
    res.redirect("back");
  }
};

exports.deleteAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const index = parseInt(req.params.id);
    if (!isNaN(index) && doctor.availability[index]) {
      doctor.availability.splice(index, 1);
      await doctor.save();
      req.flash("success", "Availability removed");
    }
    res.redirect("/doctors/availability");
  } catch (err) {
    console.error("Delete availability error:", err);
    req.flash("error", "Unable to remove availability");
    res.redirect("back");
  }
};
