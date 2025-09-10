const express = require("express");
const router = express.Router();
const doctorController = require("../controller/doctorController");
const ensureAuth = require("../middleware/ensureAuth");
const { allowRoles } = require("../middleware/roles");

// Dashboard (doctor-only)
router.get("/dashboard", ensureAuth, allowRoles("doctor"), doctorController.dashboard);

// Public routes
router.get("/list", doctorController.list);
router.get("/:id([0-9a-fA-F]{24})", doctorController.profile);

// Doctor-only routes
router.get("/profile/edit", ensureAuth, allowRoles("doctor"), doctorController.editProfile);
router.post("/profile", ensureAuth, allowRoles("doctor"), doctorController.upsertProfile);
router.get("/availability", ensureAuth, allowRoles("doctor"), doctorController.availabilityPage);

module.exports = router;
