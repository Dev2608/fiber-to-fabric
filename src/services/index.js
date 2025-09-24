const userService = require("./user.service");
const otpService = require('./otp.service');
const companyService = require('./company.service')
const supervisorService = require("./userMaster/supervisor.service")
const partyService = require('./userMaster/party.service')
const brokerService = require('./userMaster/broker.service')
const supplierService = require('./userMaster/supplier.service')
const employeService = require('./userMaster/employe.service')
const vehicleService = require("./userMaster/vehicle.service")
const machineService = require("./machines/machine.service")
const yarnStockCompanyService = require("./yarnStock/yarnStock.service")
const taskAssignmentService = require('./Tasks/tasktaskAssignment.service')
const reportService = require('./TaskReport/report.service')
const userActivityService = require('./user_activity/user_activity.service')
const permissionService = require('./permission.service')
const orderMasterService = require('./orderMaster/orderMaster.service')
const qualityMasterService = require('./qualityMatser/qualitymaster.service')
const moreModuleService = require('./moreModule.service')
const jobService = require('./job/job.service')
const saleService = require('./sale/sale.service')
const purchaseService = require('./purchase/purchase.service')
const accountService = require('./account/account.service')
module.exports = {
    userService,
    otpService,
    companyService,
    supervisorService,
    partyService,
    brokerService,
    supplierService,
    employeService,
    vehicleService,
    machineService,
    yarnStockCompanyService,
    taskAssignmentService,
    reportService,
    userActivityService,
    permissionService,
    orderMasterService,
    qualityMasterService,
    moreModuleService,
    jobService,
    saleService,
    purchaseService,
    accountService
}