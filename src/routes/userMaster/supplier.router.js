const express = require("express");
const { adminVerification, checkPermission, authVerification } = require("../../middleware/admin.middleware");
const { supplierController } = require("../../controllers");
const router = express.Router()

router.route('/get/:id').get(authVerification,supplierController.getSupplierControllerById)
router.route('/list').get(authVerification ,supplierController.getSuppliers)
router.route(`/broker`).get(authVerification, supplierController.getSupplierBroker)

module.exports = router