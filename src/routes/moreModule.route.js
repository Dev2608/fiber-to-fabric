const express = require("express");
const router = express.Router()
const {moreModuleController} = require("../controllers"); 
const { authVerification } = require("../middleware/admin.middleware");

// gate pass
router.route('/gate-pass/create').post(authVerification, moreModuleController.createGatePass)
router.route('/gate-pass/update/:id').patch(authVerification, moreModuleController.updateGatePass)
router.route('/gate-pass/list').get(authVerification, moreModuleController.getGatePassList)
router.route('/gate-pass/get/:id').get(authVerification, moreModuleController.getGatePassById)
router.route('/gate-pass/delete/:id').delete(authVerification, moreModuleController.deleteGatePass)

// milgine routes 
router.route('/material/millgine/store/create').post(authVerification, moreModuleController.createMillgineAudit)
router.route('/material/millgine/list').get(authVerification, moreModuleController.getMillgineList)
router.route('/material/millgine/update/:code').patch(authVerification, moreModuleController.updateMillgine)
router.route('/millgine/get/report').get(authVerification, moreModuleController.getMillgineReport)
router.route('/material/millgine/delete/:id').delete(authVerification, moreModuleController.deleteMillgineAudit)

// material store route
router.route('/material/store/list').get(authVerification, moreModuleController.getMaterialList)
router.route('/material/store/update').patch(authVerification, moreModuleController.updateMaterialStore)
module.exports = router