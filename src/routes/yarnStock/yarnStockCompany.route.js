const express = require("express");
const { authVerification, checkPermission, getYearCycle } = require("../../middleware/admin.middleware");
const { yarnStockController } = require("../../controllers");
const router = express.Router()


router.route('/company/add').post(authVerification,yarnStockController.createYarnStockCompany)
router.route('/company/update/:id').patch(authVerification,yarnStockController.updateYarnStockCompany)
router.route('/company/list/:company_id').get(authVerification,yarnStockController.getYarnStockCompanyList)
router.route('/company/get/:id').get(authVerification,yarnStockController.getYarnStockCompanyById)
router.route('/company/delete/:id').delete(authVerification,yarnStockController.deleteYarnStockCompany)

// yarn report 
router.route('/yarn-report/create').post(authVerification,yarnStockController.createYarnStockReport)
router.route('/yarn-report/get/:yarn_company_id').get(authVerification,yarnStockController.getYarnStockReportById)
router.route('/yarn-report/list/:company_id').get(authVerification,yarnStockController.getYarnStockReportList)
router.route('/yarn-report/update').patch(authVerification,yarnStockController.updateYarnStockReport)
router.route('/yarn-report/delete/:yarn_company_id').delete(authVerification,yarnStockController.deleteYarnStockReport)


router.route('/yarn-receive-challan/create').post(authVerification,yarnStockController.yarnReciveCreate)
router.route('/yarn-receive-challan/multiple/create/:id').post(authVerification,yarnStockController.yarnReciveMultipleChallanCreate)
router.route('/yarn-receive-challan/update/:id').put(authVerification,yarnStockController.yarnReciveUpdate)
router.route('/yarn-receive-challan/list').get(authVerification,getYearCycle,yarnStockController.yarnReciveList)
router.route('/yarn-receive-challan/get/:id').get(authVerification,yarnStockController.yarnReciveById)
router.route('/yarn-receive-challan/delete/:id').delete(authVerification,yarnStockController.yarnReciveDelete)


router.route('/yarn-receive-challan/bill/create').post(authVerification,yarnStockController.createYarnReciveBill)
router.route('/yarn-receive-challan/bill/manual/create').post(authVerification,yarnStockController.createYarnReciveManualBill)
router.route('/yarn-receive-challan/bill/lastBill').get(authVerification,yarnStockController.getYarnReceiveLastBillInfo)
router.route('/yarn-receive-challan/bill/list').get(authVerification,getYearCycle,yarnStockController.yarnReciveBillList)
router.route('/yarn-receive-challan/bill/get/:id').get(authVerification,yarnStockController.yarnReciveBillById)
router.route('/yarn-receive-challan/bill/delete/:id').delete(authVerification,yarnStockController.yarnReciveBillDelete)

router.route('/yarn-receive-challan/return/create').post(authVerification,yarnStockController.yarnReciveReturnCreate)

router.route('/yarn-company/entries/detail').get(authVerification,yarnStockController.yarnCompanyEntriesDetail)


module.exports = router