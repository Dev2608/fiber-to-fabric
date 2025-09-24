const express = require("express");
const { purchaseController } = require("../../controllers");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const router = express.Router()


// Purchase > Purchase taka
router.route('/taka/create').post(authVerification, purchaseController.createPurchaseTaka)
router.route('/taka/update/:id').patch(authVerification, purchaseController.updatePurchaseTaka)
router.route('/taka/get/:id').get(authVerification, purchaseController.getPurchaseTakaById)
router.route('/taka/list').get(authVerification, getYearCycle, purchaseController.getPurchaseTakaList)
router.route('/taka/detail/list').get(authVerification, getYearCycle,purchaseController.getPurchaseTakaDetailList)
router.route('/taka/delete/:id').delete(authVerification, purchaseController.deletePurchaseTaka)

router.route('/taka/retrun/create').post(authVerification, purchaseController.createPurchaseTakaReturn)
router.route('/taka/retrun/list').get(authVerification, purchaseController.getPurchaseTakaReturnList)
router.route('/taka/retrun/get/:id').get(authVerification, purchaseController.getPurchaseTakaReturnById)


// Purchase > bill > Purchase bill
router.route('/taka/bill/create').post(authVerification, purchaseController.createPurchaseBill)
router.route('/taka/bill/manual/create').post(authVerification, purchaseController.createPurchaseManualBill)
router.route('/taka/bill/lastBill').get(authVerification, purchaseController.purchaseBillLastInvoiceNumber)
router.route('/taka/bill/list').get(authVerification, getYearCycle, purchaseController.getPurchaseBillList)
router.route('/taka/bill/get').get(authVerification, purchaseController.getPurchaseBillById)

// general purchase entry
router.route('/general/entry/create').post(authVerification, purchaseController.createGeneralPurchaseEntry)
router.route('/general/entry/update/:id').patch(authVerification, purchaseController.updateGeneralPurchaseEntry)
router.route('/general/entry/stock/update').patch(authVerification, purchaseController.updateGeneralStockInformation)
router.route('/general/entry/get/:id').get(authVerification, purchaseController.getGeneralPurchaseEntryById)
router.route('/general/entry/list').get(authVerification, getYearCycle, purchaseController.listGeneralPurchaseEntries)
router.route('/general/entry/delete/:id').delete(authVerification, purchaseController.deleteGeneralPurchaseEntry)
router.route('/general/code/:code').get(authVerification, purchaseController.getGeneralPurchaseEntryByCode)

router.route('/check-unique-taka-no').get(authVerification, purchaseController.checkUniqueTakaNo)
module.exports = router



// todo : give sale challan in purchase and job module 