const express = require("express");
const { adminVerification, authVerification } = require("../../middleware/admin.middleware");
const { employeController, machineController, yarnStockController, userController, supplierController, reportController, orderMaterController, qualityMasterController, jobController, purchaseController, accountController } = require("../../controllers");
const router = express.Router()

// employee type dropdown
router.route('/employee_type/list').get(employeController.getEmployeeTypeList)
router.route("/employee_type/add").post(authVerification, employeController.createEmployeeType)

// machine type dropdown
router.route('/machine_name/list').get(machineController.getMachineTypeList)
router.route("/machine_name/add").post(authVerification, machineController.createMachineTypewithName)

// yarn sub type drop down yarn stock company 
router.route('/yarn_sub_type/list').get(yarnStockController.getYarnSubTypeList)
router.route("/yarn_color/list").get(yarnStockController.getYarnColorList)

// yarn company drop down
router.route('/yarn_company/list').get(yarnStockController.getYarnCompanyDropDownList)
router.route('/permission-user').get(userController.getUserListingForPermission)

router.route('/supplier/list').get(supplierController.getSupplierDropDownList)
router.route('/supplier_names/list').get(supplierController.getSupplierNamesDropDownList)

router.route('/particular_wastage/list').get(reportController.getParticularWastageList)
router.route('/yarn_order_no/list/:yarn_company_id').get(orderMaterController.yarnOrderNoList)

router.route('/quality_name/list').get(qualityMasterController.getQualityNameList)
router.route('/quality_name/create').post(qualityMasterController.createQualityname)

router.route('/quality/design/list').get(qualityMasterController.getDesignlist)
router.route('/quality/design/create').post(qualityMasterController.createDesignName)

router.route('/yarn-company-name/list').get(yarnStockController.getYarnCompanyNameList)
router.route('/yarn-company-name/create').post(yarnStockController.createYarnCompanyName)

router.route('/job/challan/rework/options/list').get(jobController.getReworkChallanOptions)
router.route('/job/challan/rework/options/create').post(jobController.createReworkChallanOptions)

// get all taka that belong to a company
// for dropdown
router.route('/sale/taka-challan/list').get(purchaseController.getInStockTakaChallanList)

router.route('/passbook_particular_type/list').get(authVerification, accountController.getPassbookParticularTypeList)
router.route('/passbook_particular_type/create').post(authVerification,accountController.createPassbookParticularType)
router.route('/passbook_particular_type/update').patch(authVerification,accountController.updatepassbookParticularType)
module.exports = router