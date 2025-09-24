const express = require("express");
const router = express.Router()
const {userController} = require("../controllers");
const { adminVerification, checkPermission } = require("../middleware/admin.middleware");

router.post('/add/:role_id', adminVerification ,userController.createRoleBaseUsers)
router.post('/update/:role_id/:id',adminVerification, userController.updateRoleBaseUsers)
router.get('/list',adminVerification, userController.getAllUsersList)
router.get('/',adminVerification, userController.getUsers)

// collection user and account user api 
router.route('/collection_user/get/:id').get(adminVerification ,userController.getCollectionUserById)
router.route('/collection_user/list').get(adminVerification ,userController.getCollectionUsers)

// accountant_user
router.route('/accountant/get/:id').get(adminVerification ,userController.getAccountantUserById)
router.route('/accountant/list').get(adminVerification ,userController.getAccountantUsers)


router.route('/extra_users/list').get(adminVerification ,userController.getExtraUsers)
router.route('/extra_users/get/:id').get(adminVerification ,userController.getExtraUserById)


module.exports = router