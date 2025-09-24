const authController = require("./auth.controller");
const companyController = require("./company.controller");
const userController = require("./users.controller")
const supervisorController = require("./userMaster/supervisor.controller")
const brokerController = require("./userMaster/broker.controller")
const partyController = require("./userMaster/party.controller")
const supplierController = require("./userMaster/supplier.controller")
const employeController = require("./userMaster/employe.controller")
const vehicleController = require("./userMaster/vehicle.controller")
const machineController = require("./machine/machine.controller")
const yarnStockController = require("./yarnStock/yarnStockCompany.controller")
const taskAssignmentController = require("./Tasks/taskAssignment.controller")
const reportController = require("./TaskReports/report.controller")
const permissionController = require("./permission.controller")
const userActivityController =  require("./userActivity/user_activity.controller")
const orderMaterController = require("./orderMaster/orderMaster.controller")
const qualityMasterController = require("./qualityMaster/qualityMaster.controller")
const moreModuleController = require("./moreModule.controller")
const jobController = require("./job/job.controller")
const saleController = require("./sale/sale.controller")
const purchaseController = require("./purchase/purchase.controller")
const productionController = require("./production/production.controller")
const accountController = require("./account/account.controller")
const dashboardController = require("./dashboard/dashboard.controller")

module.exports = {
    authController,
    companyController,
    userController,
    supervisorController,
    brokerController,
    partyController,
    supplierController,
    employeController,
    vehicleController,
    machineController,
    yarnStockController,
    taskAssignmentController,
    reportController,
    permissionController,
    userActivityController,
    orderMaterController,
    qualityMasterController,
    moreModuleController,
    jobController,
    saleController,
    purchaseController,
    productionController,
    accountController,
    dashboardController
}