require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const flash = require("connect-flash");
const methodOverride = require("method-override");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");


const app = express();

// Passport config
require("./app/config/passport")(passport);

// DB connection
require("./app/config/db");

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method override (for PUT/DELETE in forms)
app.use(methodOverride("_method"));

// Static folders
app.use(express.static(path.join(__dirname, "public")));

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Enable layouts
app.use(expressLayouts);
app.set("layout", "layouts/main"); // default layout file

// View engine
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Express session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: "sessions",
    }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Flash messages
app.use(flash());

// Global variables for views
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.messages = {
    success: req.flash("success"),
    error: req.flash("error"),
  };
  next();
});

// Routes
app.use("/", require("./app/routes/index"));
app.use("/auth", require("./app/routes/authRoutes"));
app.use("/doctors", require("./app/routes/doctorRoutes"));   // ✅ keep only once
app.use("/appointments", require("./app/routes/appointmentRoutes"));
app.use("/admin", require("./app/routes/adminRoutes"));
app.use("/patient", require("./app/routes/patientRoutes"));
app.use("/dashboard", require("./app/routes/doctorRoutes"));  


// Start server
const PORT = process.env.PORT || 3009;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(` Admin Dashboard: http://localhost:${PORT}/admin/dashboard`);
});
