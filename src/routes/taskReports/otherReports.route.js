const express = require("express");
const { adminVerification, authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const { reportController } = require("../../controllers");
const router = express.Router()

router.route('/other-report/create').post(adminVerification, reportController.createOtherReport)
router.route('/other-report/list/:company_id').get(adminVerification, reportController.getOtherReports)
router.route('/other-report/get/:id').get(adminVerification, reportController.getOtherReportById)
router.route('/other-report/update/:id').patch(adminVerification, reportController.updateOtherReport)
router.route('/other-report/delete').post(adminVerification, reportController.deleteOtherReport)


// employee attandance report
router.route('/employee-attandance-report/list/').get(authVerification, reportController.getEmployeeAttandanceReport)

router.route('/employee-attandance-report/get/:id').get(authVerification, reportController.getEmployeeAttandanceReportById)
router.route('/employee-attandance-report/update/:id').patch(authVerification, reportController.updateEmployeeAttandanceReport)
router.route('/employee-attandance-report/delete/:id').delete(authVerification, reportController.deleteEmployeeAttandanceReport)
router.route('/employee-attandance-report/create').post(authVerification, reportController.createEmployeeAttandanceReport)


//  wastage sale report 
router.route('/wastage-sale-report/create').post(authVerification, reportController.createWastageSaleReport)  // update cashbook
router.route('/wastage-sale-report/update').post(authVerification, reportController.updateWastageSaleReport)  // update cashbook
router.route('/wastage-sale-report/get/:id').get(authVerification, reportController.getWastageSaleReportById)
router.route('/wastage-sale-report/list').get(authVerification, reportController.getWastageSaleReportList)
router.route('/wastage-sale-report/delete/:id').delete(authVerification, reportController.deleteWastageSaleReport)

// denierwise wasatge report
router.route('/denierwise-wastage-report/create').post(authVerification, reportController.createDenierwiseWastageReport)
router.route('/denierwise-wastage-report/list').get(authVerification, reportController.getDenierwiseWastageReportList)
router.route('/denierwise-wastage-report/get/:id').get(authVerification, reportController.getDenierwiseWastageReportById)
router.route('/denierwise-wastage-report/update/:id').patch(authVerification, reportController.updateDenierwiseWastageReport)
router.route('/denierwise-wastage-report/delete/:id').delete(authVerification, reportController.deleteDenierwiseWastageReport)

// wastage report tasks 
router.route('/wastage-report-task/create').post(authVerification, reportController.createWastageReportTask)
router.route('/wastage-report-task/list').get(authVerification, reportController.getWastageReportTasks)
router.route('/wastage-report-task/get/:id').get(authVerification, reportController.getWastageReportTaskById)
router.route('/wastage-report-task/update/:id').patch(authVerification, reportController.updateWastageReportTask)
router.route('/wastage-report-task/delete/:id').delete(authVerification, reportController.deleteWastageReportTask)

// daily tfo report
router.route('/daily-tfo-report/create').post(authVerification, reportController.createDailyTfoReport)
router.route('/daily-tfo-report/get/:id').get(authVerification, reportController.getDailyTfoReportById)
router.route('/daily-tfo-report/list').get(authVerification, getYearCycle, reportController.getDailyTfoReportList)
router.route('/daily-tfo-report/update/:id').patch(authVerification, reportController.updateDailyTfoReport)
router.route('/daily-tfo-report/delete/:id').delete(authVerification, reportController.deleteDailyTfoReport)

// winding report
router.route('/winding-drops-report/create').post(authVerification, reportController.createWindingReport)
router.route('/winding-drops-report/get/:id').get(authVerification, reportController.getWindingReportById)
router.route('/winding-drops-report/list').get(authVerification, getYearCycle,reportController.getWindingReportList)
router.route('/winding-drops-report/update/:id').patch(authVerification, reportController.updateWindingReport)
router.route('/winding-drops-report/delete/:id').delete(authVerification, reportController.deleteWindingReport)

// roll stock report
router.route('/roll-stock-report/create').post(authVerification, reportController.createRollStockReport)
router.route('/roll-stock-report/list').get(authVerification, getYearCycle,reportController.getRollStockReportList)

// assign roll reports
router.route('/assign-roll-reports/create').post(authVerification, reportController.createAssignRollReports)
router.route('/assign-roll-reports/get/:id').get(authVerification, reportController.getAssignRollReportsById)
router.route('/assign-roll-reports/list').get(authVerification,getYearCycle,reportController.getAssignRollReportsList)
router.route('/assign-roll-reports/update/:id').patch(authVerification, reportController.updateAssignRollReports)
router.route('/assign-roll-reports/delete/:id').delete(authVerification, reportController.deleteAssignRollReports)

//  check taka report
router.route('/check-taka-report/create').post(authVerification, reportController.createCheckTakaReport)
router.route('/check-taka-report/get/:id').get(authVerification, reportController.getCheckTakaReportById)
router.route('/check-taka-report/list').get(authVerification, reportController.getCheckTakaReportList)
router.route('/check-taka-report/update/:id').patch(authVerification, reportController.updateCheckTakaReport)
router.route('/check-taka-report/delete/:id').delete(authVerification, reportController.deleteCheckTakaReport)


// Beam card apis
// create non-pasarela beam from task 
router.route('/stock/create').post(authVerification, reportController.createBeamStock)
// make non-pasarela(primary to pasarela and attach secondary beam if needed)
router.route('/stock/pasarela/create').post(authVerification, reportController.createPasarelaBeamStock);


router.route('/stock/last-beam').get(authVerification, reportController.getLastBeam)

// + icon on beam card
router.route('/load/create').post(authVerification, reportController.loadBeam);
router.route('/load/update/:id').post(authVerification, reportController.updateLoadBeam);
router.route('/nbn/load/create').post(authVerification, reportController.loadNbnBeam);
router.route('/load/get/:id').get(authVerification, reportController.loadBeamById);



// beam card apis 
 
// give list of pasarela beam in beam card (dropdown for + icon in beam card)
router.route('/stock/pasarela/list').get(authVerification, reportController.getpasarelaBeamList);


// give list of non pasarela beam list for beam stock report
router.route('/stock/non-pasarela/list').get(authVerification, reportController.getNonpasarelaBeamList);

// beam card machine drop down
router.route('/loaded-machine/list').get(authVerification, reportController.getLoadedMachineList);

// finish loaded beam 
router.route('/finish-loaded-beam').post(authVerification, reportController.finishLoadedBeam);

// reload beam in machine
router.route('/reload-beam').post(authVerification, reportController.reloadBeam);

// move cut to running
router.route('/cut-to-non-pasarela-beam').post(authVerification, reportController.cutToNonpasarelaBeam);

// move primary to running
router.route('/primary-to-runing').post(authVerification, reportController.primaryAdvanceToRunning);

// give list of non-pasarela secondary beam
router.route('/stock/non-pasarela/secondary-beam/list').get(authVerification, reportController.getSecondaryBeamList);

router.route('/running/:machine_no').get(authVerification, reportController.getRunningList);

router.route('/card/list').get(authVerification, reportController.beamCardList)

router.route('/delete/:id').delete(authVerification, reportController.deleteBeamCardNonPasarelaBeam)

router.route('/beam-stock-report').get(authVerification, reportController.getBeamStockReport)

router.route('/beam-today-report/list').get(authVerification, reportController.getBeamTodayReportList)

module.exports = router
// bill and report remain to add in permission module 