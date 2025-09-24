const express = require("express");
const { authVerification, getYearCycle } = require("../../middleware/admin.middleware");
const { patch } = require("../auth.route");
const { orderMaterController } = require("../../controllers");
const router = express.Router()


router.route('/yarn-order/create').post(authVerification, orderMaterController.createYarnOrder)
router.route('/yarn-order/update/:id').patch(authVerification, orderMaterController.updateYarnOrder)
router.route('/yarn-order/list').get(authVerification,getYearCycle, orderMaterController.getYarnOrderList)
router.route('/yarn-order/get/:id').get(authVerification, orderMaterController.getYarnOrderById)
router.route('/yarn-order/delete/:id').delete(authVerification, orderMaterController.deleteYarnOrder)

router.route('/yarn-order/advances/create/:id').post(authVerification , orderMaterController.createYarnOrderAdvance)
router.route('/yarn-order/advances/list/:id').get(authVerification, orderMaterController.getYarnOrderAdvancesList)



// size beam order
router.route('/size-beam-order/create').post(authVerification, orderMaterController.createSizeBeamOrder)
router.route('/size-beam-order/update/:id').patch(authVerification, orderMaterController.updateSizeBeamOrder)
router.route('/size-beam-order/list').get(authVerification,getYearCycle,orderMaterController.getSizeBeamOrderList)
router.route('/size-beam-order/get/:id').get(authVerification, orderMaterController.getSizeBeamOrderById)
router.route('/size-beam-order/delete/:id').delete(authVerification, orderMaterController.deleteSizeBeamOrder)
router.route('/size-beam-order/last-order-no').get(authVerification, orderMaterController.getLastSizeBeamOrderNo)

// recive size beam order
router.route('/recive-size-beam/create').post(authVerification, orderMaterController.createReciveSizeBeamOrder)
router.route('/recive-size-beam/update/:id').patch(authVerification, orderMaterController.updateReciveSizeBeamOrder)
router.route('/recive-size-beam/list').get(authVerification,getYearCycle,orderMaterController.getReciveSizeBeamOrderList)
router.route('/recive-size-beam/get/:id').get(authVerification, orderMaterController.getReciveSizeBeamOrderById)
router.route('/recive-size-beam/delete/:id').delete(authVerification, orderMaterController.deleteReciveSizeBeamOrder)
router.route('/recive-size-beam/last-beam-no').get(authVerification, orderMaterController.getLastReciveSizeBeamOrderNo)

router.route('/recive-size-beam/return/create').post(authVerification, orderMaterController.createReciveSizeBeamOrderReturn)

router.route('/recive-size-beam/bill/create').post(authVerification, orderMaterController.createReciveSizeBeamBill)
router.route('/recive-size-beam/bill/list').get(authVerification,getYearCycle,orderMaterController.getReciveSizeBeamBillList)
router.route('/recive-size-beam/bill/get/:id').get(authVerification, orderMaterController.getReciveSizeBeamBillById)
router.route('/recive-size-beam/bill/delete/:id').delete(authVerification, orderMaterController.deleteReciveSizeBeamBill)

// gray order 
router.route('/gray-order/create').post(authVerification, orderMaterController.createGrayOrder)
router.route('/gray-order/update/:id').patch(authVerification, orderMaterController.updateGrayOrder)
router.route('/gray-order/list').get(authVerification,getYearCycle, orderMaterController.getGrayOrderList)
router.route('/gray-order/get/:id').get(authVerification, orderMaterController.getGrayOrderById)
router.route('/gray-order/delete/:id').delete(authVerification, orderMaterController.deleteGrayOrder)

router.route('/gray-order/quality/meters/:quality_id').get(authVerification, orderMaterController.getGrayOrderQualityMeters)

router.route('/schedule-delivery/create').post(authVerification, orderMaterController.createScheduleDelivery)
router.route('/schedule-delivery/update/:id').patch(authVerification, orderMaterController.updateScheduleDelivery)
router.route('/schedule-delivery/list').get(authVerification,getYearCycle, orderMaterController.getScheduleDeliveryList)
router.route('/schedule-delivery/get').get(authVerification, orderMaterController.getOneScheduleDelivery)
router.route('/schedule-delivery/delete/:id').delete(authVerification, orderMaterController.deleteScheduleDelivery)
router.route('/schedule-delivery/order').get(authVerification, orderMaterController.getOrderScheduleDelivery)

module.exports = router