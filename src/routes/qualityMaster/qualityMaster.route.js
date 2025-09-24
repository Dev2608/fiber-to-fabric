const express = require("express");
const { authVerification } = require("../../middleware/admin.middleware");
const { qualityMasterController } = require("../../controllers");

const router = express.Router()

router.route('/inhouse-quality/create').post(authVerification, qualityMasterController.createInhouseQuality)
router.route('/inhouse-quality/update/:id').patch(authVerification, qualityMasterController.updateInhouseQuality)
router.route('/inhouse-quality/list').get(authVerification, qualityMasterController.getInhouseQualityList)
router.route('/inhouse-quality/get/:id').get(authVerification, qualityMasterController.getInhouseQualityById)

router.route('/trading_quality/create').post(authVerification, qualityMasterController.createTradingQuality)
router.route('/trading_quality/update/:id').patch(authVerification, qualityMasterController.updateTradingQuality)
router.route('/trading_quality/list').get(authVerification, qualityMasterController.getTradingQualityList)
router.route('/trading_quality/get/:id').get(authVerification, qualityMasterController.getTradingQualityById)

module.exports = router