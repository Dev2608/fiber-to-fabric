const express = require("express");
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const { vehicleController, accountController } = require("../../controllers");
const router = express.Router()

router.route('/get/:id').get(authVerification,vehicleController.getVehicleById)
router.route('/list').get(authVerification ,vehicleController.getVehicles)

router.route('/delivery/list').get(authVerification,vehicleController.getDeliveryList)
router.route('/delivery/update').patch(authVerification,vehicleController.updateDelivery)
router.route('/delivery/challan/list').get(authVerification,vehicleController.vehicleDeliveryChallanList)

module.exports = router