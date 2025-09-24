const express = require("express");
const { adminVerification, getYearCycle } = require("../../middleware/admin.middleware");
const { taskAssignmentController } = require("../../controllers");
const router = express.Router()

router.route('/create').post(adminVerification, taskAssignmentController.createTaskAssignment)
router.route('/list/:company_id').get(adminVerification,getYearCycle,taskAssignmentController.getTaskAssignments)
router.route('/get/:id').get(adminVerification, taskAssignmentController.getTaskAssignmentById)
router.route('/update/:id').patch(adminVerification, taskAssignmentController.updateTaskAssignment)
router.route('/delete/:id').delete(adminVerification, taskAssignmentController.deleteTaskAssignment)

router.route('/status/:id').patch(adminVerification, taskAssignmentController.updateTaskAssignmentStatus)

module.exports = router