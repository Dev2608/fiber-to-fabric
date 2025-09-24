const express = require("express");
const { saleController } = require("../../controllers");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const { route } = require("../auth.route");
const router = express.Router()

router.route('/challan/yarn-sale/create').post(authVerification, saleController.createYarnSale)
router.route('/challan/yarn-sale/update/:id').patch(authVerification, saleController.updateYarnSale)
router.route('/challan/yarn-sale/list').get(authVerification, getYearCycle, saleController.getYarnSaleList)
router.route('/challan/yarn-sale/get/:id').get(authVerification, saleController.getYarnSaleById)
router.route('/challan/yarn-sale/delete/:id').delete(authVerification, saleController.deleteYarnSale)
router.route('/challan/yarn-sale/last-challan-no').get(authVerification, saleController.getLastYarnSaleChallanNo)

router.route('/challan/yarn-sale/return/create').post(authVerification, saleController.createYarnSaleReturn)

router.route('/challan/yarn-sale/bill/create').post(authVerification, saleController.createYarnSaleBill)
router.route('/challan/yarn-sale/bill/manual/create').post(authVerification, saleController.createYarnSaleManuallyBill)
router.route('/challan/yarn-sale/bill/list').get(authVerification, getYearCycle, saleController.getYarnSaleListBill)
router.route('/challan/yarn-sale/bill/get/:id').get(authVerification, saleController.getYarnSaleByIdBill)

router.route('/challan/job-work/create').post(authVerification, saleController.createJobWork)
router.route('/challan/job-work/update/:id').patch(authVerification, saleController.updateJobWork)
router.route('/challan/job-work/list').get(authVerification, getYearCycle, saleController.getJobWorkList)
router.route('/challan/job-work/get/:id').get(authVerification, saleController.getJobWorkById)
router.route('/challan/job-work/delete/:id').delete(authVerification, saleController.deleteJobWork)

router.route('/challan/job-work/bill/create').post(authVerification, saleController.createJobWorkBill)
router.route('/challan/job-work/bill/list').get(authVerification, getYearCycle, saleController.getJobWorkListBill)
router.route('/challan/job-work/bill/get/:id').get(authVerification, saleController.getJobWorkByIdBill) 
router.route('/challan/job-work/last-challan-no').get(authVerification, saleController.getLastJobWorkChallanNo)

router.route('/challan/beam-sale/create').post(authVerification, saleController.createBeamSale)
router.route('/challan/beam-sale/update/:id').patch(authVerification, saleController.updateBeamSale)
router.route('/challan/beam-sale/list').get(authVerification, getYearCycle, saleController.getBeamSaleList)
router.route('/challan/beam-sale/get/:id').get(authVerification, saleController.getBeamSaleById)
router.route('/challan/beam-sale/delete/:id').delete(authVerification, saleController.deleteBeamSale)
router.route('/challan/beam-sale/return/create').post(authVerification, saleController.createBeamSaleChallanReturn)
router.route('/challan/beam-sale/last-challan-no').get(authVerification, saleController.getLastBeamSaleChallanNo)


router.route('/job-gray-sale/bill/create').post(authVerification, saleController.createJobGraySaleBill)
router.route('/job-gray-sale/bill/list').get(authVerification, getYearCycle, saleController.JobGraySaleBillList)
router.route('/job-gray-sale/bill/get/:id').get(authVerification, saleController.JobGraySaleBillById)
router.route('/job-gray-sale/bill/delete/:id').delete(authVerification, saleController.deleteJobGraySaleBill)
router.route('/job-gray-sale/bill/last-challan-no').get(authVerification, saleController.getLastJobGrayBillOrderInvoiceNo)
router.route('/job-gray-sale/bill/exist/:invoice_no').get(authVerification, saleController.grayJobBillExist)

router.route('/bill/create').post(authVerification, saleController.createSaleBill)
router.route('/bill/list').get(authVerification, getYearCycle, saleController.SaleBillList)
router.route('/bill/get/:id').get(authVerification, saleController.SaleBillById)
router.route('/bill/delete/:id').delete(authVerification, saleController.deleteSaleBill)
router.route('/bill/last-invoice-no').get(authVerification, saleController.getLastSaleBillInvoiceNo)
router.route('/bill/exist/:invoice_no').get(authVerification, saleController.saleBillExist)


router.route('/challan/beam-sale/bill/create').post(authVerification, saleController.createBeamSaleBill)
router.route('/challan/beam-sale/bill/list').get(authVerification, getYearCycle, saleController.getBeamSaleListBill)
router.route('/challan/beam-sale/bill/get/:id').get(authVerification, saleController.getBeamSaleByIdBill)

router.route('/challan/create').post(authVerification, saleController.createSaleChallan)
router.route('/challan/update/:id').patch(authVerification, saleController.updateSaleChallan)
router.route('/challan/list').get(authVerification, getYearCycle, saleController.SaleChallanList)
router.route('/challan/get/:id').get(authVerification, saleController.SaleChallanById)
router.route('/challan/delete/:id').delete(authVerification, saleController.deleteSaleChallan)
router.route('/challan/last-invoice-no').get(authVerification, saleController.getLastSaleChallanInvoiceNo)
router.route('/challan/taka-detail').post(authVerification, saleController.getTakaBasedOnChallanType)

// router.route('/challan/bill/create').post(authVerification, saleController.createSaleChallanBill)

router.route('/challan/return/create').post(authVerification, saleController.createSaleChallanReturn)
router.route('/challan/return/list').get(authVerification, saleController.getSaleChallanReturnList)
router.route('/challan/return/get/:id').get(authVerification, saleController.getSaleChallanReturnById)
router.route('/challan/return/delete/:id').delete(authVerification, saleController.deleteSaleChallanReturn)


module.exports = router