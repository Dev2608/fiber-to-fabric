const express = require("express");
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const { machineController } = require("../../controllers");
const router = express.Router()

router.route('/add').post(authVerification,machineController.createMachine)
router.route('/list/:company_id').get(authVerification,checkPermission,machineController.getMachines)
router.route('/get/:id').get(authVerification,checkPermission,machineController.getMachineById)
router.route('/update/:id').patch(authVerification,checkPermission,machineController.updateMachine)
router.route('/delete/:id').delete(authVerification,checkPermission,machineController.deleteMachine)
module.exports = router
