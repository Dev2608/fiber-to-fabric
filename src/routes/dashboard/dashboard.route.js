const express = require("express");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const router = express.Router()
const { dashboardController } = require('../../controllers')

router.route('/production/month-chart').get(authVerification, dashboardController.getMonthProductionMeters)
router.route('/production/day-chart').get(authVerification, dashboardController.getDayProductionMeters)

router.route('/sales-stock/report').get(authVerification, getYearCycle ,dashboardController.getSalesStockReport)

router.route('/company/meters').get(authVerification, dashboardController.getCompanyMeters)
router.route('/company/users').get(authVerification, dashboardController.getCompanyUsers)
router.route('/company/banks').get(authVerification, dashboardController.getCompanyBanks)

router.route('/payable-outstanding').get(authVerification, dashboardController.getPayableOutstanding)
router.route('/receivable-outstanding').get(authVerification, dashboardController.getReceivableOutstanding)

router.route('/order-master/analytics').get(authVerification, dashboardController.getOrderMasterAnalytics)
router.route('/beam-card/report').get(authVerification, dashboardController.getBeamCardReport)
router.route('/challan-info').get(authVerification, dashboardController.challanReport)
router.route('/bill-info').get(authVerification, dashboardController.billReport)
router.route('/return-info').get(authVerification, dashboardController.returnReport)
router.route('/production-taka-info').get(authVerification, dashboardController.productionTakaReport)
router.route('/card-count').get(authVerification, dashboardController.dashboardCardReportCount)

module.exports = router;

/// bill query to fetch fill from supplier 

// SELECT * FROM beam_sale_bill sb
// JOIN beam_sale bs ON bs.id=sb.beam_sale_id
// JOIN supplier s ON s.user_id=bs.supplier_id
// JOIN supplier_type st ON s.user_id=st.user_id
// WHERE st.type="job";


// SELECT * FROM job_rework_bill jrb
// JOIN job_rework_challan jrc ON jrc.id=jrb.job_rework_challan_id
// JOIN supplier s ON s.user_id=jrc.supplier_id
// JOIN supplier_type st ON s.user_id=st.user_id
// WHERE st.type="job";


// SELECT * FROM receive_size_beam_bill rsb
// JOIN supplier s ON s.user_id=rsb.supplier_id
// JOIN supplier_type st ON s.user_id=st.user_id
// WHERE st.type="job";

// SELECT * FROM job_taka_bills jtb
// JOIN job_taka_challan jtc ON jtc.id=jtb.taka_challan_id
// JOIN supplier s ON s.user_id=jtc.supplier_id
// JOIN supplier_type st ON s.user_id=st.user_id
// WHERE st.type="job";

// SELECT * FROM purchase_taka_bills jtb
// JOIN purchase_taka_challan jtc ON jtc.id=jtb.taka_challan_id
// JOIN supplier s ON s.user_id=jtc.supplier_id
// JOIN supplier_type st ON s.user_id=st.user_id
// WHERE st.type="job";


// SELECT * 
// FROM yarn_bill_detail ybd
// JOIN yarn_bills yb ON yb.id = ybd.bill_id
// JOIN supplier s ON s.user_id = yb.supplier_company_id
// JOIN supplier_type st ON s.user_id = st.user_id
// WHERE st.type = 'job';


// SELECT * FROM beam_sale_bill sb
// JOIN beam_sale bs ON bs.id=sb.beam_sale_id
// WHERE bs.supplier_id="job";


// SELECT * FROM job_rework_bill jrb
// JOIN job_rework_challan jrc ON jrc.id=jrb.job_rework_challan_id
// WHERE jrc.supplier_id="job";


// SELECT * FROM receive_size_beam_bill rsb
// WHERE rsb.supplier_id="job";

// SELECT * FROM job_taka_bills jtb
// JOIN job_taka_challan jtc ON jtc.id=jtb.taka_challan_id
// WHERE jtc.supplier_id="job";

// SELECT * FROM purchase_taka_bills jtb
// JOIN purchase_taka_challan jtc ON jtc.id=jtb.taka_challan_id
// WHERE jtc.supplier_id="job";


// SELECT * 
// FROM yarn_bill_detail ybd
// JOIN yarn_bills yb ON yb.id = ybd.bill_id
// WHERE yb.supplier_company_id = 'job';
