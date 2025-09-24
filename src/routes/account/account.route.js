const express = require("express");
const router = express.Router()

const { accountController } = require("../../controllers");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");

// passbook
router.route('/statement/passbook/create').post(authVerification,  accountController.passbookStatement)
router.route('/statement/passbook/list').get(authVerification, getYearCycle, accountController.passbookStatementList)
router.route('/statement/passbook/update/:id').patch(authVerification, accountController.updatePassbookStatement)
router.route('/statement/passbook/revert/:id').patch(authVerification, accountController.revertPassbookStatement)

// cashbook
router.route('/statement/cashbook/create').post(authVerification, accountController.cashbookStatement)
router.route('/statement/cashbook/update').patch(authVerification, accountController.updateCashbookStatement)
router.route('/statement/cashbook/list').get(authVerification, getYearCycle, accountController.cashbookStatementList)
router.route('/statement/cashbook/get/:id').get(authVerification, accountController.cashbookStatementById)
router.route('/statement/cashbook/revert/:id').patch(authVerification, accountController.revertCashbookStatement)
router.route('/statement/cashbook/delete/:id').delete(authVerification, accountController.deleteCashbookStatement)

// journal
router.route('/statement/journal/voucher/list').get(authVerification, getYearCycle, accountController.journalVoucherList)
router.route('/statement/journal/voucher/get/:id').get(authVerification, accountController.journalVoucherById)
router.route('/statement/journal/voucher/create').post(authVerification,  accountController.createJournalVoucher)
router.route('/statement/journal/voucher/delete/:id').delete(authVerification, accountController.deleteJournalVoucher)

// opening and current update 
 

// contract
// router.route('/statement/contract/list').get(authVerification, getYearCycle, accountController.contractStatementList)
// router.route('/statement/contract/get/:id').get(authVerification, accountController.contractStatementById)
router.route('/statement/contract/create').post(authVerification,  accountController.createContractStatement)
// router.route('/statement/contract/delete/:id').delete(authVerification, accountController.deleteContractStatement)

// get last voucher number 
router.route('/statement/last/voucher').get(authVerification, accountController.getLastPaymentVoucherNo)

// account / statement / emi calculator
router.route('/emi/calculator').get(authVerification, accountController.EMICalculator)
router.route('/emi/calculator/list').get(authVerification, getYearCycle, accountController.emiAccountList)
router.route('/emi/calculator/delete/:id').delete(authVerification, accountController.deleteEMIAccount)


// bill api
router.route('/bill/list').get(authVerification, accountController.getPendingBillListOfCompany)
router.route('/bill/create').post(authVerification, accountController.createAccountBill)
router.route('/bill/get/:id').get(authVerification, accountController.getAccountBillById)
router.route('/bill/statements/list').get(authVerification, getYearCycle, accountController.listAccountBillStatements)
router.route('/bill/payments/list/:id').get(authVerification,accountController.listAccountBillPayments)

// current opning update 
router.route('/current-opening/update').post(authVerification, accountController.updateCurrentOpening)

// credit notes api
router.route('/credit-notes/create').post(authVerification, accountController.createCreditNote)
router.route('/credit-notes/update').patch(authVerification, accountController.updateCreditNote)
router.route('/credit-notes/last-number').get(authVerification, accountController.getLastCreditNoteNumber)
router.route('/credit-notes/get/:id').get(authVerification, accountController.creditNoteById)
router.route('/credit-notes/list').get(authVerification, accountController.creditNoteList)
router.route('/credit-notes/delete/:id').delete(authVerification, accountController.deleteCreditNote)
router.route('/credit-notes/bill/get').get(authVerification, accountController.getBillForCreditNoteDropDown)


router.route('/debit-notes/create').post(authVerification, accountController.createDebitNote)
router.route('/debit-notes/update').patch(authVerification, accountController.updateDebitNote)
router.route('/debit-notes/last-number').get(authVerification, accountController.getLastDebitNoteNumber)
router.route('/debit-notes/challan-no/drop-down/get').get(authVerification, accountController.getChallanNoList)
router.route('/debit-notes/bill/get').get(authVerification, accountController.getBillForDebitNoteDropDown)
router.route('/debit-notes/list').get(authVerification, accountController.debitNoteList)
router.route('/debit-notes/get/:id').get(authVerification, accountController.debitNoteById)
router.route('/debit-notes/delete/:id').delete(authVerification, accountController.deleteDebitNote)


router.route('/reports/sale/report').get(accountController.accountSaleReport)
router.route('/reports/purchase/report').get(authVerification,accountController.accountPurchaseReport)

router.route('/report/passbook-cashbook/report').get(authVerification,accountController.passbookCashbookReport)
router.route("/report/turnover/report").get(authVerification, getYearCycle,accountController.turnoverReport)
router.route("/report/monthly-transaction/report").get(authVerification,accountController.monthlyTransactionReport)

// GSTR reports
router.route("/report/gstr-1/report").get(authVerification,accountController.gstr1Report)
router.route("/report/gstr-1/report/get-confirm-bill").get(authVerification,accountController.gstr1ReportGetConfirmBill)
router.route("/report/gstr-2/report/get-confirm-bill").get(authVerification,accountController.gstr2ReportGetConfirmBill)
router.route("/report/gstr-1/report/gst-confirm").post(authVerification,accountController.gstConfirmReportForGSTR1)
router.route("/report/gstr-2/report/gst-confirm").post(authVerification,accountController.gstConfirmReportForGSTR2)
router.route("/report/gstr-2/report").get(authVerification,accountController.gstr2Report)
router.route("report/gstr-3b/sale-summary/report").get(authVerification,accountController.gstr3BReportSaleSummary)
router.route("report/gstr-3b/sale-return-summary/report").get(authVerification,accountController.gstr3BReportSaleReturnSummary)
router.route("report/gstr-3b/purchase-summary/report").get(authVerification,accountController.gstr3BReportPurchaseSummary)
router.route("report/gstr-3b/purchase-return-summary/report").get(authVerification,accountController.gstr3BReportPurchaseReturnSummary)


// live stock report 
router.route('/report/live-stock/opening/report/create').post(authVerification,accountController.createLiveStockOpeningReport)
router.route('/report/live-stock/opening/report/get').get(authVerification,accountController.getLiveStockOpeningReport)
router.route('/report/live-stock/current/report/get').get(authVerification,accountController.getLiveStockCurrentReport)
router.route('/report/live-stock/current/report/create').post(authVerification,accountController.createLiveStockCurrentReport)


// ledger report
router.route('/report/ledger/generate').get(authVerification,accountController.generateLedgerReport)
router.route('/report/particular-ledger/get').get(authVerification,accountController.generateParticularLedgerReport)


// dundry reports 
router.route('/group-wise-outstanding/debiter/sundry').get(authVerification,accountController.debiterSundryReport)
router.route('/group-wise-outstanding/debiter/sundry/interest/create').post(authVerification,accountController.debiterSundryInterestReport)
router.route('/group-wise-outstanding/crediter/sundry').get(authVerification,accountController.crediterSundryReport)


// profit and loss report 
router.route('/report/profit-and-loss/report').get(authVerification,accountController.profitAndLossReport)

router.route('/salary-report/work-basis/create').post(authVerification,accountController.generateSalaryReportWorkBasis)
router.route('/salary/advanced/create').post(authVerification,accountController.generateSalaryReportAdvanced)
router.route('/salary/advanced/list').get(authVerification,accountController.getSalaryReportAdvancedList)
router.route('/salary/advanced/delete/:id').delete(authVerification,accountController.deleteSalaryReportAdvanced)


router.route('/salary/report/generate').get(authVerification,accountController.generateSalaryReport)
router.route('/salary/report/component/create').post(authVerification,accountController.createSalaryReportComponent)
router.route('/salary/report/component/delete').post(authVerification,accountController.deleteSalaryReportComponent)
router.route('/salary/report/paid/create').post(authVerification,accountController.savePaidSalaryReport)
router.route('/salary/report/work-basis/list').get(authVerification,accountController.getSalaryReportWorkBasisList)


// cost per meter report = cost per meter report
router.route('/report/cost-per-meter/report/generate').get(authVerification,accountController.generateCostPerMeterReport)
router.route('/report/cost-per-meter/report/confirm').post(authVerification,accountController.confirmCostPerMeterReport)

// Profit and Loss report 
router.route('/report/profit-loss').get(authVerification,accountController.profiteLossReport) 
router.route('/report/dashboard').get(authVerification,accountController.dashboardReport) 

module.exports = router