const express = require("express");
const { jobController } = require("../../controllers");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const router = express.Router()


// job >> receive >> beam receive
router.route('/receive/beam/create').post(authVerification, jobController.createJobBeamReceive)
router.route('/receive/beam/update/:id').patch(authVerification, jobController.updateJobBeamReceive)
router.route('/receive/beam/list').get(authVerification, jobController.getJobBeamReceiveList)
router.route('/receive/beam/get/:id').get(authVerification, jobController.getJobBeamReceiveById)
router.route('/receive/beam/last-beam-no').get(authVerification, jobController.getLastJobBeamReceiveNo)


// job >> sent >> yarn sent
router.route('/sent/yarn/create').post(authVerification, jobController.createJobYarnSent)
router.route('/sent/yarn/update/:id').patch(authVerification, jobController.updateJobYarnSent)
router.route('/sent/yarn/list').get(authVerification, jobController.getJobYarnSentList)
router.route('/sent/yarn/get/:id').get(authVerification, jobController.getJobYarnSentById)
router.route('/sent/yarn/delete/:id').delete(authVerification, jobController.deleteJobYarnSent)
router.route('/sent/yarn/last-challan-no').get(authVerification, jobController.getLastJobYarnSentChallanNo)


// job >> report >> yarn_stock_report
router.route('/report/yarn_stock_report/create').post(authVerification, jobController.createJobYarnStockReport)
router.route('/report/yarn_stock_report/list').get(authVerification, jobController.getJobYarnStockReportList)

// job >> report >> job production
router.route('/report/job_production/create').post(authVerification, jobController.createJobProduction)
router.route('/report/job_production/list').get(authVerification, jobController.getJobProductionList)

// job > job taka
router.route('/taka/create').post(authVerification, jobController.createJobTaka)
router.route('/taka/update/:id').patch(authVerification, jobController.updateJobTaka)
router.route('/taka/get/:id').get(authVerification, jobController.getJobTakaById)
router.route('/taka/list').get(authVerification, getYearCycle, jobController.getJobTakaList)
router.route('/taka/detail/list').get(authVerification, getYearCycle,jobController.getJobTakaDetailList)
router.route('/taka/delete/:id').delete(authVerification, jobController.deleteJobTaka)


// job > bill > job bill
router.route('/taka/bill/create').post(authVerification, jobController.createJobBill)
router.route('/taka/bill/manual/create').post(authVerification, jobController.createJobManualBill)
router.route('/taka/bill/lastBill').get(authVerification, jobController.jobBillLastInvoiceNumber)
router.route('/taka/bill/list').get(authVerification, getYearCycle, jobController.getJobBillList)
router.route('/taka/bill/get').get(authVerification, jobController.getJobBillById)


router.route('/beam/sent/create').post(authVerification, jobController.createJobBeamSent)
router.route('/beam/sent/update/:id').patch(authVerification, jobController.updateJobBeamSent)
router.route('/beam/sent/list').get(authVerification,getYearCycle,jobController.getJobBeamSentList)
router.route('/beam/sent/get/:id').get(authVerification, jobController.getJobBeamSentById)
router.route('/beam/sent/delete/:id').delete(authVerification, jobController.deleteJobBeamSent)
router.route('/beam/sent/report').get(authVerification, jobController.getJobBeamSentReport)
router.route('/beam/sent/last-challan-no').get(authVerification, jobController.getLastJobBeamSentChallanNo)


// job >> challan >> rework challan
router.route('/challan/rework/create').post(authVerification, jobController.createReworkChallan)
router.route('/challan/rework/update/:id').patch(authVerification, jobController.updateReworkChallan)
router.route('/challan/rework/list').get(authVerification, getYearCycle, jobController.getReworkChallanList)
router.route('/challan/rework/get/:id').get(authVerification, jobController.getReworkChallanById)
router.route('/challan/rework/delete/:id').delete(authVerification, jobController.deleteReworkChallan)

router.route('/challan/rework/last-chllan-no').get(authVerification, jobController.getLastReworkChallanNo)

router.route('/challan/rework/bill/create').post(authVerification, jobController.createReworkBillChallan)

// job >> challan >> received rework taka
router.route('/challan/receive/rework-taka/create').post(authVerification, jobController.createReworkTakaChallan)
router.route('/challan/receive/rework-taka/list').get(authVerification, getYearCycle, jobController.getReworkTakaChallanList)
router.route('/challan/receive/rework-taka/get/:id').get(authVerification, jobController.getReworkTakaChallanById)
router.route('/challan/receive/rework-taka/delete/:id').delete(authVerification, jobController.deleteReworkTakaChallan)

module.exports = router