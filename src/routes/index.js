const express = require('express');
const router = express.Router();
const authRoutes = require("./auth.route")
const companyRoutes = require("./company.route")
const userRoutes = require("./user.route")
const supervisorRoutes = require('./userMaster/supervisor.route')
const brokerRoutes = require('./userMaster/broker.route')
const partyRoutes = require('./userMaster/party.route')
const supplierRoutes = require('./userMaster/supplier.router')
const employeeRoutes = require('./userMaster/employe.route')
const vehicleRoute = require('./userMaster/vehicle.route')
const dropdownRoutes = require('./dropDownOptions/dropdown.route')
const machineRoute = require('./machine/machine.route')
const yarnStockRoute = require('./yarnStock/yarnStockCompany.route')
const taskAssignmentRoute = require('./Tasks/Task_assignment.route')
const reportsRoutes = require('./taskReports/otherReports.route');
const permissionRoute =  require('./permission.route') 
const userActivityRoute = require('./userActivity/userActivity.route')
const orderMasterRoute = require('./orderMaster/orderMaster.route') 
const qualityMasterRoute = require('./qualityMaster/qualityMaster.route')
const moreModuleRoute = require('./moreModule.route')
const jobRoute = require('./job/job.route')
const saleRoute = require('./sale/sale.route')
const purchaseRoute = require('./purchase/purchase.route')
const productionRoutes = require('./production/production.route')
const accountRoutes = require('./account/account.route')
const dashboardRoutes = require('./dashboard/dashboard.route')

router.use("/auth", authRoutes);
router.use("/company",companyRoutes);
// user master routes
router.use("/users", userRoutes)
router.use("/supervisor",supervisorRoutes)
router.use("/broker", brokerRoutes)
router.use("/party",partyRoutes)
router.use('/supplier',supplierRoutes)
router.use("/employee", employeeRoutes )
router.use("/vehicle", vehicleRoute)



// drop down options route
router.use("/dropdown", dropdownRoutes)

// machine routes
router.use("/machine",machineRoute)

//  yarn stock
router.use("/yarn-stock", yarnStockRoute)

// task assignment
router.use("/task-assignment", taskAssignmentRoute)

// order master
router.use("/order-master", orderMasterRoute)

// reprots routes
router.use('/reports', reportsRoutes);

router.use('/user_activity',userActivityRoute)

// permission route
router.use('/permission',permissionRoute)

router.use('/quality-master', qualityMasterRoute)

// more routes
router.use('/more', moreModuleRoute)

router.use('/job', jobRoute)

router.use("/sale", saleRoute);

router.use('/purchase', purchaseRoute)

router.use('/beam', reportsRoutes);

router.use("/production", productionRoutes)

router.use('/account', accountRoutes)

router.use("/dashboard", dashboardRoutes);
module.exports = router;