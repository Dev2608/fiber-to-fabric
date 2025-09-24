const express = require("express");
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const { partyController } = require("../../controllers");
const router = express.Router()

router.route('/get/:id').get(authVerification,partyController.getPartyById)
router.route('/list').get(authVerification ,partyController.getParties)
router.route('/user-master/list').get(authVerification ,partyController.getUserMasterParties)
router.route('/company/add').post(adminVerification,partyController.createPartyCompanyUnderExistingUser)
router.route('/amount-info').get(adminVerification,partyController.partyAmountInfo)

module.exports = router