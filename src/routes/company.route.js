const express = require("express");
const {companyController} = require("../controllers")
const router = express.Router()
const { adminVerification, checkPermission, authVerification } = require("../middleware/admin.middleware.js")

// crud for company
router.route('/create').post(authVerification,companyController.createCompany);
router.route('/list').get(authVerification,companyController.getCompanies );
router.route('/get/:id').get(authVerification,checkPermission, companyController.getCompany);
router.route('/update/:id').put(authVerification, checkPermission,companyController.updateCompany);
router.route('/delete/:id').delete(authVerification,checkPermission,companyController.deleteCompany);


router.route('/bank-detail/create').post(adminVerification,companyController.createBankDetails);
router.route('/bank-detail/update/:id').patch(adminVerification,companyController.updateBankDetails);
router.route('/bank-detail/get/:id').get(authVerification,companyController.getCompanyBankDetailById);
router.route('/bank-detail/delete/:id').delete(adminVerification,companyController.deleteCompanyBankDetail);
router.route('/bank-detail/list').get(authVerification,companyController.getCompanyBankDetail);


// crud company partner
router.route("/partner/add").post(adminVerification, companyController.createCompanyPartner)
router.route("/partner/get/:id").get(adminVerification, companyController.getCompanyPartner)
router.route('/partner/update/:id').patch(adminVerification,companyController.updateCompanyPartner)
router.route('/partner/delete/:id').delete(adminVerification,companyController.deleteCompanyPartner)

// opening balance of company 
router.route('/opening/balance').post(adminVerification, companyController.updateCompanyOpeningBalance)

router.route('/email').post(adminVerification, companyController.sendBillsInEmails)

module.exports = router


