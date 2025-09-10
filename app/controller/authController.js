// app/controller/authController.js
const User = require("../models/User");
const Doctor = require("../models/Doctor");

// 🔹 Show register page
exports.getRegister = (req, res) => {
  res.render("auth/register", { title: "Register" });
};

// 🔹 Show login page
exports.getLogin = (req, res) => {
  res.render("auth/login", { title: "Login" });
};

// 🔹 Handle registration
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // 1️⃣ Create user
    const user = new User({ name, email, password, role });
    await user.save();

    // 2️⃣ If doctor, create doctor profile
    if (role === "doctor") {
      const { specialization, qualification, experience, location, about } = req.body;

      await Doctor.create({
        user: user._id,
        specialization, // assuming ObjectId to Specialization model
        qualification,
        experienceYears: experience,
        location,
        about,
        photo: req.file ? req.file.filename : null, // multer upload
      });
    }

    req.flash("success", "Registration successful. Please login.");
    res.redirect("/auth/login");
  } catch (err) {
    console.error("Error registering user:", err);
    req.flash("error", "Error registering user: " + err.message);
    res.redirect("/auth/register");
  }
};

// 🔹 Handle login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/auth/login");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash("error", "Invalid email or password");
      return res.redirect("/auth/login");
    }

    // store user in session
    req.session.user = {
      id: user._id,
      name: user.name,
      role: user.role,
    };

    req.flash("success", "Welcome, " + user.name);

    // Redirect based on role
    if (user.role === "doctor") {
  return res.redirect("/doctors/dashboard");
} else if (user.role === "patient") {
  return res.redirect("/patient/dashboard");
} else {
  return res.redirect("/admin/dashboard");
}

  } catch (err) {
    console.error("Login error:", err);
    req.flash("error", "Login failed: " + err.message);
    res.redirect("/auth/login");
  }
};

// 🔹 Handle logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/auth/login");
  });
};
