const express = require("express");
const router = express.Router()
const {permissionController} = require("../controllers");
const { adminVerification, authVerification } = require("../middleware/admin.middleware");


router.route('/get/:company_id/:user_id').get(authVerification,permissionController.getPermission)
router.route('/modules/get').get(authVerification,permissionController.getModules)
router.route('/update/:company_id/:user_id').patch(adminVerification,permissionController.updatePermission)

module.exports =  router