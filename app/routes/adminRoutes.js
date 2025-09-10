const express = require("express");
const router = express.Router();
const adminController = require("../controller/adminController");
const ensureAuth = require("../middleware/ensureAuth");
const { allowRoles } = require("../middleware/roles");

router.get("/dashboard", ensureAuth, allowRoles("admin"), adminController.dashboard);

router.get("/specializations", ensureAuth, allowRoles("admin"), adminController.specializations);
router.post("/specializations", ensureAuth, allowRoles("admin"), adminController.addSpecialization);

router.post("/block/:id", ensureAuth, allowRoles("admin"), adminController.blockUser);
router.post("/unblock/:id", ensureAuth, allowRoles("admin"), adminController.unblockUser);

module.exports = router;
