const express = require("express");
const { productionController } = require("../../controllers");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const router = express.Router()


// inhouse production
router.route('/create').post(authVerification, productionController.createProductionInhouse)
router.route('/update/:id').patch(authVerification, productionController.updateProductionInhouse)
router.route('/list').get(authVerification, productionController.getProductionInhouseList)
router.route('/get/:id').get(authVerification, productionController.getProductionInhouseById)
router.route('/delete').post(authVerification, productionController.deleteProductionInhouse)
router.route('/last-taka').get(authVerification, productionController.getLastTakaNo)
router.route('/get/taka-no/:id').get(authVerification, productionController.getInhouseProductionByTakaNo)


// opning production
router.route('/opning/create').post(authVerification, productionController.createOpeningProduction)
router.route('/opning/get/:id').get(authVerification, productionController.getOpeningProductionById)
router.route('/opning/get-last-taka-order').get(authVerification, productionController.getOpeningTakaOrderNo)

// opening production stock 
router.post('/opning/stock/create', authVerification, productionController.createOpeningProductionStock)
router.get('/opning/stock/list', authVerification, productionController.getOpeningProductionStock)


// taka and tp cutting 
router.route('/taka-cutting/create').post(authVerification, productionController.createTakaCutting)
// router.route('/taka-cutting/get/:id').get(authVerification, productionController.getTakaCuttingById)
router.route('/taka-cutting/list').get(authVerification, getYearCycle, productionController.getTakaCuttingList)
router.route('/taka-cutting/delete/:id').delete(authVerification, productionController.deleteTakaCutting)
// router.route('/taka-cutting/update/:id').patch(authVerification, productionController.updateTakaCutting)
// router.route('/taka-cutting/taka-no').post(authVerification, productionController.createAssignRollReports)

router.route('/taka-cutting/sr_no').get(authVerification, productionController.getTakaCuttingBySrNo)


router.route('/folding/create').post(authVerification, productionController.foldingProductionCreate)
router.route('/folding/list').get(authVerification, productionController.getFoldingProductionList)
router.route('/folding/update').patch(authVerification, productionController.updateFoldingProduction)

router.route('/montly-production/report/get').get(authVerification, productionController.getMonthlyProductionReport)
router.route('/instock-taka/report/get').get(authVerification, productionController.inhouseProductionStock)
router.route('/production/stock/report/get').get(authVerification, productionController.createProductionStock)

module.exports = router