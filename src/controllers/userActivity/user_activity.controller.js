const Joi = require('joi');
const catchAsync = require("../../utils/catchAsync")
const models = require('../../models')
const { ApiResponse } = require("../../utils/apiResponse")
const { user_role, user_role_id } = require("../../constants/user_role")
const pagination = require("../../utils/pagination")
const { Op } = require("sequelize")
const { userActivityService } = require("../../services")
const ApiError = require("../../utils/apiError");
const { createDateRange } = require('../../utils/fromAndToParser');


const getCopmanyAcitivty = catchAsync(async (req, res) => {
    let {page, pageSize, search, sortOn, sortOrder, fromDate , toDate, action } = req.query
    const company_id = req.query.company_id
    if(!sortOn) sortOn = "id"
    if(!sortOrder) sortOrder = "DESC"
   const sort = [[sortOn, sortOrder]]
    let condition = {
        company_id 
    }
    
    if(action){
        condition.action = action
    }

    if(fromDate && toDate){
        condition.createdAt = createDateRange(fromDate, toDate)
    }


    let userCondition = {}
    if(search){
        condition[Op.or] = 
              [
                {action : {[Op.like] : `%${search}%`}},
                {activity : {[Op.like] : `%${search}%`}},
             ]

        userCondition[Op.or] = [
            {first_name : {[Op.like] : `%${search}%`}},
            {last_name : {[Op.like] : `%${search}%`}},
            {email : {[Op.like] : `%${search}%`}},
            {mobile : {[Op.like] : `%${search}%`}},
            {username : {[Op.like] : `%${search}%`}}
        ]
        
    }

    const userActivity = await userActivityService.findAllUserActivity(condition, userCondition ,{page, pageSize}, sort)
    res.status(200).json(new ApiResponse(200, userActivity, "success"))
})

module.exports = {
    getCopmanyAcitivty
}