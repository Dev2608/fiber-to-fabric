const express = require("express");
// const { adminVerification, checkPermission } = require("../../middleware/admin.middleware");
const {userActivityController} = require("../../controllers");
const router = express.Router()

router.route('/list').get(userActivityController.getCopmanyAcitivty)

module.exports = router