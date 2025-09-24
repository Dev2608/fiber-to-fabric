const express = require("express");
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const { brokerController } = require("../../controllers");
const router = express.Router()

router.route('/get/:id').get(authVerification ,brokerController.getBrokerById)
router.route('/list').get(authVerification ,brokerController.getBrokers)

module.exports = router