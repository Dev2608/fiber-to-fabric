const express = require("express");
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const { employeController } = require("../../controllers");
const router = express.Router()

router.route('/get/:id').get(authVerification,employeController.getEmployerById)
router.route('/list').get(authVerification ,employeController.getEmployers)


router.route('/machine/rate-diff').post(adminVerification,employeController.createMachineRateDiff)

router.route('/attandance/create').post(adminVerification,employeController.createAttandance)
router.route('/attandance/list').get(adminVerification,employeController.getAttandanceCounts)

module.exports = router