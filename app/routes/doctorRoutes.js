const express = require("express");
const router = express.Router();
const doctorController = require("../controller/doctorController");
const ensureAuth = require("../middleware/ensureAuth");
const { allowRoles } = require("../middleware/roles");
const multer = require("multer");
const upload = multer();

// Public routes
router.get("/list", doctorController.list);
router.get("/:id([0-9a-fA-F]{24})", doctorController.profile);

// Doctor-only routes
router.use(ensureAuth, allowRoles("doctor"));

router.get("/dashboard", doctorController.dashboard);

// Edit profile page
router.get("/edit", doctorController.editProfile);

// Save profile changes
router.post("/edit", upload.none(), doctorController.upsertProfile);

// Availability management
router.get("/availability", doctorController.availabilityPage);      // Show availability page
router.post("/availability", doctorController.saveAvailability);     // Save new availability
router.get("/availability/delete/:id", doctorController.deleteAvailability); // Delete slot

module.exports = router;
