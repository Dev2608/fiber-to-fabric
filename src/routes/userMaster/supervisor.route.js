const express = require("express");
const router = express.Router()
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const {supervisorController} = require("../../controllers")

router.get('/get/:id', authVerification , supervisorController.getSupervisorById)
router.get('/list', adminVerification , supervisorController.getSupervisors)
module.exports = router