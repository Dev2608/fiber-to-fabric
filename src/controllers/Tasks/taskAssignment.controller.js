const Joi = require('joi');
const catchAsync = require("../../utils/catchAsync")
const models = require('../../models')
const { ApiResponse } = require("../../utils/apiResponse")
const { user_role, user_role_id } = require("../../constants/user_role")
const pagination = require("../../utils/pagination")
const { Op, literal } = require("sequelize")
const { yarnStockCompanyService, companyService, taskAssignmentService, supervisorService, userService } = require("../../services")
const ApiError = require("../../utils/apiError");
const { query } = require('express');
const { createDateRange } = require('../../utils/fromAndToParser');
const permissionController  = require('../permission.controller');


const createTaskAssignment = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const taskAssignmentSchema = Joi.object({
        user_id: Joi.number().integer().min(1).required(),
        is_every_day_task: Joi.boolean().required(),
        company_id: Joi.number().integer().required(),
        task_days : Joi.array().items(Joi.number().min(0).max(6)).optional(),
        everyday: Joi.boolean(),
        assign_time : Joi.string().required(),
        task_detail: Joi.string().required(),
      });

      const permission = await permissionController.checkPermissionGranted({
        sub_module: 'task-assignment',
        opration: "create",
        user_id: req.user.id,
        company_id: req.query.company_id
      })

      if (!permission) {
        throw new ApiError(403, "You don't have permission to create task assignment");
      }

      let {value, error} = taskAssignmentSchema.validate(req.body)

      if(error){
        throw new ApiError(400, error)
      }

      if(value.user_id == req.user.id){
        throw new ApiError(400, "Can't assign task to self")
      }

      if(value.user_id == 1){
        throw new ApiError(400, "Can't assign task to admin")
      }


      if(value.everyday){
        value.is_every_day_task = true
        value.monday = true
        value.tuesday = true
        value.wednesday = true
        value.thursday = true
        value.friday = true
        value.saturday = true
        value.sunday = true
      }

      value = {
        ...value,
        sunday: value.task_days.includes(0),
        monday: value.task_days.includes(1),
        tuesday: value.task_days.includes(2),
        wednesday: value.task_days.includes(3),
        thursday: value.task_days.includes(4),
        friday: value.task_days.includes(5),
        saturday: value.task_days.includes(6)
    };


      const user = await userService.findOneUser({where : {id : value.user_id, role_id : user_role_id["supervisor"]}})
      
      if(!user){
        throw new ApiError(400, "Supervisor not found")
      }

      let company = await companyService.findOneCompany({where : {id : value.company_id}})

      if(!company){
        throw new ApiError(400, "Company not found")
      }
      const {task_days , ...rest} = value
      const task = await taskAssignmentService.createTaskAssignment({...rest, assign_by : req.user.id}, t)
      
    const today = new Date().toLocaleString('en-us', { weekday: 'long' }).toLowerCase();
    if(value.everyday || value[today]){
      await models.task_assignments_log.create({ task_id : task.id , status : 'pending'})
    }
      
      await t.commit();
      res.locals.message = "Task updated successfully"
      return res.status(200).json(new ApiResponse(200, { task }, "Task created successfully"))

})

const getTaskAssignments = catchAsync(async (req, res) => {
    const company_id = req.params.company_id
    let { page , pageSize , search ,supervisor_id , date, sortOn, sortOrder } = req.query

    let condition =  req.condition

    if(supervisor_id){
       condition.user_id = supervisor_id
    }


    if(sortOn && sortOrder){
        sortOn = sortOn
        sortOrder = sortOrder
    }else{
        sortOn = "id"
        sortOrder = "DESC"
    }
    let order = [[sortOn, sortOrder]]
    let targetDate = new Date()
    if(date){
        targetDate = date
    }

    const startDate = new Date(targetDate)
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(targetDate)
    endDate.setHours(23, 59, 59, 999);

    // condition.createdAt = createDateRange(startDate, endDate)

   const query = {
    where : condition,
    include : [
        {
            model : models.task_assignments_log,
            required : true,
            order : [['createdAt', 'DESC']],
            limit : 1
        }
    ],
    distinct : true
   }    
    const rows =  await taskAssignmentService.findAllTaskAssignment(pagination({...query, order}, {page, pageSize}))
    const count = await taskAssignmentService.countTaskAssignment(query)

    return res.status(200).json(new ApiResponse(200, { taskList : {rows, count} }, "Task found successfully"))
})

const getTaskAssignmentById = catchAsync(async (req, res) => {
    const task = await taskAssignmentService.findOneTaskAssignment({where : {id : req.params.id}})
    return res.status(200).json(new ApiResponse(200, { task }, "Task found successfully"))
})

const updateTaskAssignment = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const taskAssignmentSchema = Joi.object({
        task_detail: Joi.string().optional(),
        task_days : Joi.array().items(Joi.number().min(0).max(6)).optional(),
        everyday: Joi.boolean().optional(),
        assign_time : Joi.string().optional(),
        status : Joi.string().optional().valid("pending", "completed", "canceled"),
        log_id : Joi.number().integer().optional().allow(null),
      });

      let {value, error} = taskAssignmentSchema.validate(req.body)

      if(error){
        throw new ApiError(400, error)
      }

      if(value.everyday){
        value.is_every_day_task = true
        value.monday = true
        value.tuesday = true
        value.wednesday = true
        value.thursday = true
        value.friday = true
        value.saturday = true
        value.sunday = true
      }

      if(value.task_days){
        value = {
          ...value,
          sunday: value.task_days.includes(0),
          monday: value.task_days.includes(1),
          tuesday: value.task_days.includes(2),
          wednesday: value.task_days.includes(3),
          thursday: value.task_days.includes(4),
          friday: value.task_days.includes(5),
          saturday: value.task_days.includes(6)
        };  
      }
      

      const task = await taskAssignmentService.updateTaskAssignment({...value, assign_by : req.user.id}, {where : {id : req.params.id}}, t)
      const today = new Date().toLocaleString('en-us', { weekday: 'long' }).toLowerCase();
      if(value.everyday || value[today]){
        await models.task_assignments_log.create({ task_id : req.params.id , status : 'pending'})
      }

      if(value.status && value.log_id){
        await models.task_assignments_log.update({status : value.status}, {where : {task_id : req.params.id , id : value.log_id}})
      }
      
      await t.commit()
      res.locals.message = "Task updated successfully"
      return res.status(200).json(new ApiResponse(200, { task }, "Task updated successfully"))
})

const deleteTaskAssignment = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const task_id = req.params.id

    const task = await taskAssignmentService.deleteTaskAssignment({where : {id : task_id}}, t)

    await t.commit()
    return  res.status(200).json(new ApiResponse(200, { task }, "Task deleted successfully"))

})

const updateTaskAssignmentStatus = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const task_id = req.params.id
    const {status} = req.body
    const currentDate = new Date().toISOString().split('T')[0];
    const task = await models.task_assignments_log.update({status}, {where : literal(`DATE(createdAt) = '${currentDate}' AND task_id = ${task_id}`)},t) 
    await t.commit()
    res.locals.message = "Task status updated to " + status + " successfully"
    return  res.status(200).json(new ApiResponse(200, { task }, "Task status updated successfully"))
})

module.exports = {
    createTaskAssignment,
    getTaskAssignments,
    getTaskAssignmentById,
    updateTaskAssignment,
    deleteTaskAssignment,
    updateTaskAssignmentStatus
}